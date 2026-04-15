/**
 * 身份绑定服务（Identity Binding Service）
 *
 * 解决的核心问题：
 *   雷达节点输出"位置 X 检测到老人，心率 72"，但雷达本身不知道是哪位老人。
 *   每位老人佩戴 BLE 信标手环（命名 "HM-{elderly_id}"），由 ESP32 网关
 *   在每次上报时附带"附近所有 BLE 信标的 RSSI 快照"。
 *
 * 4 级决策策略：
 *   ① 静态绑定为主    设备表 device_id → elderly_id；如自家手环 RSSI 在场（>-70），高置信度（0.95）
 *   ② RSSI 弱校验    自家手环 RSSI 偏弱但可见（-85 ~ -70），降置信度（0.75）
 *   ③ 动态最强信号兜底  自家手环不在场 → 找最强 RSSI 的合法手环（ble_dynamic, 0.6+）
 *   ④ 数据丢弃      谁都不在 → 拒绝写入，避免污染老人档案
 *
 * RSSI 阈值需现场标定（不同房间反射差异大），通过环境变量覆盖。
 *
 * AI辅助生成：DeepSeek-V3.2, 2026-04-15, 算法骨架由 AI 提供，团队完成阈值标定与边界处理
 */

import prisma from '../prisma.js';
import logger from './logger.js';

const RSSI_CLOSE = Number(process.env.BIND_RSSI_CLOSE || -70);
const RSSI_PRESENT = Number(process.env.BIND_RSSI_PRESENT || -85);
const HANDBAND_PREFIX = process.env.BIND_HANDBAND_PREFIX || 'HM-';

export type BindSource =
  | 'static'
  | 'static_weak'
  | 'ble_dynamic'
  | 'shared_strongest'
  | 'reject';

export interface IngestPayload {
  device_id: string;
  ts: number;
  vitals?: {
    heart_rate?: number;
    breath_rate?: number;
    body_movement?: number;
  };
  ble_scan?: Record<string, number>;
  device_meta?: Record<string, unknown>;
}

export interface BindResult {
  elderly_id: string | null;
  confidence: number;
  source: BindSource;
  reason?: string;
  expectedHandband?: string;
}

/**
 * 解析最强 RSSI 信标
 */
function findStrongestRssi(scan: Record<string, number>): { name: string; rssi: number } | null {
  let bestName = '';
  let bestRssi = -200;
  for (const [name, rssi] of Object.entries(scan)) {
    if (!name.startsWith(HANDBAND_PREFIX)) continue;
    if (rssi > bestRssi) {
      bestName = name;
      bestRssi = rssi;
    }
  }
  return bestName ? { name: bestName, rssi: bestRssi } : null;
}

/**
 * 已知手环白名单校验
 */
async function isLegitHandband(handbandName: string): Promise<string | null> {
  const elderlyId = handbandName.replace(HANDBAND_PREFIX, '');
  const found = await prisma.elderly.findUnique({
    where: { id: elderlyId },
    select: { id: true },
  });
  return found ? found.id : null;
}

/**
 * 主入口：根据上报载荷决策最终的 elderly_id 与置信度
 */
export async function resolveElderlyId(payload: IngestPayload): Promise<BindResult> {
  const scan = payload.ble_scan ?? {};

  const device = await prisma.device.findUnique({
    where: { id: payload.device_id },
    include: { elderly: { select: { id: true } } },
  });

  if (!device) {
    return {
      elderly_id: null,
      confidence: 0,
      source: 'reject',
      reason: 'unknown_device',
    };
  }

  // ─── ① / ② 静态绑定为主 ─────────────────────────────────────
  if (device.elderlyId) {
    const expected = `${HANDBAND_PREFIX}${device.elderlyId}`;
    const expectedRssi = scan[expected];

    if (expectedRssi !== undefined && expectedRssi >= RSSI_CLOSE) {
      return {
        elderly_id: device.elderlyId,
        confidence: 0.95,
        source: 'static',
        expectedHandband: expected,
      };
    }

    if (expectedRssi !== undefined && expectedRssi >= RSSI_PRESENT) {
      return {
        elderly_id: device.elderlyId,
        confidence: 0.75,
        source: 'static_weak',
        reason: 'weak_rssi',
        expectedHandband: expected,
      };
    }

    // ─── ③ 静态期望不在场 → 最强信号兜底 ───────────────────────
    const strongest = findStrongestRssi(scan);
    if (strongest && strongest.rssi >= RSSI_PRESENT) {
      const altElderlyId = await isLegitHandband(strongest.name);
      if (altElderlyId && altElderlyId !== device.elderlyId) {
        const confidence = Math.min(0.85, (strongest.rssi + 100) / 50);
        return {
          elderly_id: altElderlyId,
          confidence,
          source: 'ble_dynamic',
          reason: `expected_${device.elderlyId}_but_${altElderlyId}_present`,
          expectedHandband: expected,
        };
      }
    }

    // ─── ④ 谁都不在 → 拒绝 ────────────────────────────────────
    return {
      elderly_id: null,
      confidence: 0,
      source: 'reject',
      reason: 'no_handband_nearby',
      expectedHandband: expected,
    };
  }

  // 设备未绑定老人（共享设备：卫生间跌倒雷达 / 公共区轨迹雷达）
  // 走最强 RSSI 兜底
  const strongest = findStrongestRssi(scan);
  if (!strongest || strongest.rssi < RSSI_PRESENT) {
    return {
      elderly_id: null,
      confidence: 0,
      source: 'reject',
      reason: 'shared_device_no_signal',
    };
  }

  const elderlyId = await isLegitHandband(strongest.name);
  if (!elderlyId) {
    return {
      elderly_id: null,
      confidence: 0,
      source: 'reject',
      reason: 'shared_device_unknown_handband',
    };
  }

  const confidence = Math.min(0.9, (strongest.rssi + 100) / 50);
  return {
    elderly_id: elderlyId,
    confidence,
    source: 'shared_strongest',
  };
}

/**
 * 批量解析（用于多目标雷达单次上报多个目标的场景）
 *
 * 简化版：调用方已对 ble_scan 做过区域分割，这里逐个调用单目标解析。
 * 公共区多目标融合（匈牙利算法最近邻匹配）见 services/multi-target-binding.ts（TODO）。
 */
export async function resolveBatch(payloads: IngestPayload[]): Promise<BindResult[]> {
  return Promise.all(payloads.map((p) => resolveElderlyId(p)));
}

/**
 * 调试日志（可选，绑定决策过程留痕）
 */
export function logBindResult(payload: IngestPayload, result: BindResult): void {
  if (result.source === 'reject') {
    logger.warn('Identity binding rejected', {
      device_id: payload.device_id,
      reason: result.reason,
      ble_keys: Object.keys(payload.ble_scan ?? {}),
    });
  } else if (result.confidence < 0.8) {
    logger.info('Identity binding low confidence', {
      device_id: payload.device_id,
      elderly_id: result.elderly_id,
      source: result.source,
      confidence: result.confidence,
      reason: result.reason,
    });
  }
}
