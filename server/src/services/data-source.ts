/**
 * 数据源切换服务（Data Source Switcher）
 *
 * 设计目标：
 *   在统一接入接口下支持三种数据源模式，便于 ①开发测试 ②演示稳定性 ③性能压测
 *   ④硬件接入验证 等不同场景独立切换。
 *
 *   ┌─────────────────┐
 *   │ DATA_SOURCE 配置 │ (env var)
 *   └────────┬────────┘
 *            │
 *      ┌─────┴──────┐
 *      ▼            ▼
 *   ① hardware   ② mock      ③ replay
 *   真实硬件接入  Mock 数据生成  历史数据回放
 *
 * 切换方式：
 *   - 环境变量 DATA_SOURCE=hardware | mock | replay（默认 mock）
 *   - 启动时由 services/data-source.ts 决定加载哪条管道
 *   - 三种模式对外的 ingest 接口完全一致，前端无感知
 *
 * 这是 4C 大赛物联网类作品"实物系统功能演示视频"的合规支撑：
 *   - 真实硬件视频用 hardware 模式录制（合规凭证）
 *   - 答辩演示用 mock 模式（稳定性 + 数据量饱满）
 *   - 算法评估用 replay 模式（用历史真实数据回放）
 *
 * AI辅助生成：DeepSeek-V3.2, 2026-04-23, 已由团队完善
 */

import logger from './logger.js';
import { startMockStream, stopMockStream, getMockStreamStatus } from './mock-stream.js';

export type DataSourceMode = 'hardware' | 'mock' | 'replay';

let currentMode: DataSourceMode = 'mock';
let replayInterval: NodeJS.Timeout | null = null;

/**
 * 解析环境变量配置
 */
function resolveModeFromEnv(): DataSourceMode {
  const v = (process.env.DATA_SOURCE || 'mock').toLowerCase();
  if (v === 'hardware' || v === 'replay' || v === 'mock') return v;
  logger.warn(`Invalid DATA_SOURCE="${v}", fallback to "mock"`);
  return 'mock';
}

/**
 * 启动数据源
 */
export async function startDataSource(mode?: DataSourceMode): Promise<void> {
  currentMode = mode ?? resolveModeFromEnv();
  logger.info(`Starting data source in mode: ${currentMode}`);

  switch (currentMode) {
    case 'hardware':
      // 硬件模式：仅监听 POST /api/vitals/ingest 接收 ESP32 网关上报
      // 不主动产生数据，由路由层 + identity-binding 处理
      logger.info('Hardware mode: waiting for ingest from edge gateways');
      break;

    case 'mock':
      // Mock 模式：启动持续生成器
      await startMockStream();
      break;

    case 'replay':
      // Replay 模式：回放过去 24h 真实采集的数据（用于算法评估）
      await startReplayStream();
      break;
  }
}

/**
 * 切换数据源（运行时切换，管理后台调试用）
 */
export async function switchDataSource(target: DataSourceMode): Promise<void> {
  if (target === currentMode) {
    logger.info(`Already in mode "${target}", no-op`);
    return;
  }

  logger.info(`Switching data source: ${currentMode} → ${target}`);
  await stopDataSource();
  await startDataSource(target);
}

/**
 * 停止当前数据源
 */
export async function stopDataSource(): Promise<void> {
  switch (currentMode) {
    case 'mock':
      stopMockStream();
      break;
    case 'replay':
      stopReplayStream();
      break;
    case 'hardware':
      // 硬件模式不需要清理（只是接收上报）
      break;
  }
}

/**
 * 当前模式查询
 */
export function getCurrentMode(): DataSourceMode {
  return currentMode;
}

/**
 * 状态查询
 */
export function getDataSourceStatus() {
  const base = { mode: currentMode };
  if (currentMode === 'mock') {
    return { ...base, mock: getMockStreamStatus() };
  }
  if (currentMode === 'replay') {
    return { ...base, replay: { running: replayInterval !== null } };
  }
  return base;
}

// ─────────────────────────────────────────────────────────────
// Replay 模式实现
// ─────────────────────────────────────────────────────────────

/**
 * Replay 模式：从 vital_sign_raw 表读取过去 N 天的真实数据，按时间顺序回放
 *
 * 用途：
 *   - 算法评估：用真实数据反复测试改进的告警规则
 *   - 演示一致性：同一份数据可重复演示，方便讲解
 *   - 离线分析：在没有真硬件的环境下复现真实场景
 */
async function startReplayStream(): Promise<void> {
  if (replayInterval) {
    logger.warn('Replay stream already running, skip start');
    return;
  }

  const { default: prisma } = await import('../prisma.js');
  const { broadcastVitalUpdate } = await import('./websocket.js');
  const { cache, CacheKeys } = await import('./redis.js');

  // 取最近 24 小时数据
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const records = await prisma.vitalSignRaw.findMany({
    where: { time: { gte: since } },
    orderBy: { time: 'asc' },
    take: 5000,
  });

  if (records.length === 0) {
    logger.warn('No replay data found, fallback to mock mode');
    await startMockStream();
    currentMode = 'mock';
    return;
  }

  logger.info(`Replay stream loaded ${records.length} records, starting playback...`);

  let idx = 0;
  // 加速回放：1 秒 = 真实 60 秒
  replayInterval = setInterval(() => {
    if (idx >= records.length) {
      idx = 0; // 循环播放
    }
    const r = records[idx++];
    void cache.del(CacheKeys.vitalRealtime).catch(() => {});
    broadcastVitalUpdate(r.elderlyId, r as unknown as Record<string, unknown>);
  }, 1000);
}

function stopReplayStream(): void {
  if (replayInterval) {
    clearInterval(replayInterval);
    replayInterval = null;
    logger.info('Replay stream stopped');
  }
}
