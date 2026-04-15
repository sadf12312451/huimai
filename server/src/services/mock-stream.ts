/**
 * Mock 数据流生成器
 *
 * 用途：在没有真实硬件接入的开发/演示环境下，持续为系统中已注册的老人生成
 * 看起来真实的体征数据（心率/呼吸/体动），通过完整的数据落库 + Redis Pub/Sub
 * + WebSocket 推送链路，让大屏前端"看起来正在工作"。
 *
 * 数据特征：
 *   - 每 3 秒为每位老人生成一条 vital_sign_raw
 *   - 心率、呼吸数值带正弦节律 + 高斯噪声，避免纯随机抖动
 *   - 个体差异：每位老人有自己的基线 (baseline)，模拟真实生理差异
 *   - 异常事件：低概率注入心率/呼吸/跌倒异常事件（用于演示告警闭环）
 *
 * 启动方式：
 *   - 由 services/data-source.ts 在 DATA_SOURCE=mock 时自动启动
 *   - 也可被路由层手动 start/stop（管理后台调试用）
 *
 * AI辅助生成：DeepSeek-V3.2, 2026-04-22, 已由团队重构与扩展
 */

import prisma from '../prisma.js';
import logger from './logger.js';
import { broadcastVitalUpdate, broadcastAlert } from './websocket.js';
import { cache, CacheKeys, CacheTTL } from './redis.js';
import crypto from 'crypto';

interface ElderlyBaseline {
  id: string;
  name: string;
  roomId: string;
  hrBase: number;
  brBase: number;
  hrAmp: number;
  brAmp: number;
  hrPhase: number;
  brPhase: number;
}

const baselines = new Map<string, ElderlyBaseline>();
let mockInterval: NodeJS.Timeout | null = null;
let abnormalCheckInterval: NodeJS.Timeout | null = null;

/**
 * 高斯噪声（Box-Muller 变换）
 */
function gaussian(mean = 0, stddev = 1): number {
  const u1 = 1 - Math.random();
  const u2 = 1 - Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return z * stddev + mean;
}

/**
 * 为每位老人初始化基线
 *
 * 基线设计原则：
 *   - 心率基线：65-85 bpm（按年龄略有调整）
 *   - 呼吸基线：14-18 /min
 *   - 振幅：心率 ±5 bpm、呼吸 ±2 /min
 *   - 相位：每人随机起始，避免所有老人波形同步
 */
async function initBaselines(): Promise<void> {
  const elderlyList = await prisma.elderly.findMany({
    select: { id: true, name: true, roomId: true, age: true },
  });

  baselines.clear();
  for (const e of elderlyList) {
    const ageOffset = e.age >= 80 ? -3 : e.age >= 70 ? 0 : 3;
    baselines.set(e.id, {
      id: e.id,
      name: e.name,
      roomId: e.roomId,
      hrBase: 72 + ageOffset + Math.floor(Math.random() * 8) - 4,
      brBase: 16 + Math.floor(Math.random() * 4) - 2,
      hrAmp: 4 + Math.random() * 3,
      brAmp: 1.5 + Math.random() * 1,
      hrPhase: Math.random() * Math.PI * 2,
      brPhase: Math.random() * Math.PI * 2,
    });
  }

  logger.info(`Mock stream baselines initialized for ${baselines.size} elderly`);
}

/**
 * 生成一条体征数据
 */
function generateVital(baseline: ElderlyBaseline) {
  const t = Date.now() / 1000;
  const hr = Math.round(
    baseline.hrBase +
      Math.sin(t * 0.05 + baseline.hrPhase) * baseline.hrAmp +
      gaussian(0, 1.2),
  );
  const br = Math.round(
    baseline.brBase +
      Math.sin(t * 0.03 + baseline.brPhase) * baseline.brAmp +
      gaussian(0, 0.4),
  );
  const bodyMovement = Math.max(0, Math.round(Math.abs(gaussian(0, 1.5))));

  return {
    heartRate: Math.max(40, Math.min(160, hr)),
    heartRateStatus: hr < 50 || hr > 110 ? 'abnormal' : 'normal',
    breathRate: Math.max(8, Math.min(40, br)),
    breathStatus: br < 10 || br > 28 ? 'abnormal' : 'normal',
    heartbeatRhythm: Math.random() < 0.02 ? 'irregular' : 'normal',
    bodyMovement,
  };
}

/**
 * 主循环：每 3 秒为每位老人生成一条数据，写库 + 推送
 */
async function tick(): Promise<void> {
  if (baselines.size === 0) {
    await initBaselines();
    if (baselines.size === 0) return;
  }

  const now = new Date();

  for (const baseline of baselines.values()) {
    try {
      const vitals = generateVital(baseline);

      // 写入 TimescaleDB 时序超级表
      const entry = await prisma.vitalSignRaw.create({
        data: {
          time: now,
          elderlyId: baseline.id,
          ...vitals,
        },
        include: { elderly: true },
      });

      // 失效相关 Redis 缓存
      await cache.del(CacheKeys.vitalRealtime);

      // 通过 WebSocket 推送给前端
      broadcastVitalUpdate(baseline.id, entry as unknown as Record<string, unknown>);
    } catch (err) {
      logger.error('Mock stream tick error', {
        elderlyId: baseline.id,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
}

/**
 * 异常事件注入：每分钟有 2% 概率为某位老人触发跌倒/异常体征事件
 *
 * 用于演示告警闭环（pending → processing → resolved）的全流程
 */
async function abnormalCheck(): Promise<void> {
  if (Math.random() > 0.02 || baselines.size === 0) return;

  const ids = Array.from(baselines.keys());
  const elderlyId = ids[Math.floor(Math.random() * ids.length)];
  const baseline = baselines.get(elderlyId);
  if (!baseline) return;

  const eventTypes = ['fall', 'heart_rate_high', 'heart_rate_low', 'breath_abnormal'] as const;
  const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
  const level = type === 'fall' ? 'critical' : 'high';

  try {
    const alert = await prisma.alert.create({
      data: {
        id: crypto.randomUUID(),
        type,
        level,
        roomId: baseline.roomId,
        elderlyId: baseline.id,
        message: `[Mock 演示] ${baseline.name} 触发 ${type} 事件`,
        confidence: 0.85 + Math.random() * 0.13,
      },
      include: { room: true, elderly: true },
    });

    if (type === 'fall') {
      await prisma.fallEvent.create({
        data: {
          id: crypto.randomUUID(),
          alertId: alert.id,
          roomId: baseline.roomId,
          elderlyId: baseline.id,
          confidence: alert.confidence ?? 0.9,
        },
      });
    }

    broadcastAlert(alert as unknown as Record<string, unknown>);
    logger.info(`Mock abnormal event injected: ${type} for ${baseline.name}`);
  } catch (err) {
    logger.error('Mock abnormal injection error', {
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

/**
 * 启动 Mock 流
 */
export async function startMockStream(): Promise<void> {
  if (mockInterval) {
    logger.warn('Mock stream already running, skip start');
    return;
  }

  await initBaselines();

  // 每 3 秒生成体征
  mockInterval = setInterval(() => {
    void tick();
  }, 3000);

  // 每 60 秒检查是否触发异常事件
  abnormalCheckInterval = setInterval(() => {
    void abnormalCheck();
  }, 60_000);

  logger.info('Mock stream started: 3s vitals + 60s abnormal check');
}

/**
 * 停止 Mock 流
 */
export function stopMockStream(): void {
  if (mockInterval) {
    clearInterval(mockInterval);
    mockInterval = null;
  }
  if (abnormalCheckInterval) {
    clearInterval(abnormalCheckInterval);
    abnormalCheckInterval = null;
  }
  baselines.clear();
  logger.info('Mock stream stopped');
}

/**
 * 状态查询（管理后台用）
 */
export function getMockStreamStatus() {
  return {
    running: mockInterval !== null,
    elderlyCount: baselines.size,
    baselines: Array.from(baselines.values()).map((b) => ({
      id: b.id,
      name: b.name,
      hrBase: b.hrBase,
      brBase: b.brBase,
    })),
  };
}
