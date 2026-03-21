import { Router } from 'express';
import prisma from '../prisma.js';
import { cache, CacheKeys, CacheTTL } from '../services/redis.js';
import { authMiddleware } from '../middleware/auth.js';
import { broadcastVitalUpdate } from '../services/websocket.js';
import {
  resolveElderlyId,
  logBindResult,
  type IngestPayload,
} from '../services/identity-binding.js';
import logger from '../services/logger.js';

const router = Router();

router.get('/realtime', async (_req, res) => {
  try {
    const cached = await cache.get<any>(CacheKeys.vitalRealtime);
    if (cached) {
      res.json(cached);
      return;
    }

    const elderlyList = await prisma.elderly.findMany({ select: { id: true } });
    const results: any[] = [];

    for (const e of elderlyList) {
      const latest = await prisma.vitalSignRaw.findFirst({
        where: { elderlyId: e.id },
        orderBy: { time: 'desc' },
        include: { elderly: true },
      });
      if (latest) {
        results.push(latest);
      }
    }

    await cache.set(CacheKeys.vitalRealtime, results, CacheTTL.vitalRealtime);
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch realtime vitals' });
  }
});

router.get('/:elderlyId/trend', async (req, res) => {
  try {
    const { elderlyId } = req.params;
    const range = (req.query.range as string) || '1h';

    const now = new Date();
    let since: Date;
    switch (range) {
      case '1h': since = new Date(now.getTime() - 60 * 60 * 1000); break;
      case '6h': since = new Date(now.getTime() - 6 * 60 * 60 * 1000); break;
      case '24h': since = new Date(now.getTime() - 24 * 60 * 60 * 1000); break;
      case '7d': since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); break;
      case '30d': since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); break;
      default: since = new Date(now.getTime() - 60 * 60 * 1000);
    }

    let data;
    if (range === '7d' || range === '30d') {
      data = await prisma.$queryRaw<Array<any>>`
        SELECT * FROM vital_sign_hourly
        WHERE elderly_id = ${elderlyId} AND time >= ${since}
        ORDER BY time ASC
      `;
    } else {
      data = await prisma.vitalSignRaw.findMany({
        where: { elderlyId, time: { gte: since } },
        orderBy: { time: 'asc' },
      });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch vital trend' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const body = req.body as any;
    if (!body.elderlyId || !body.heartRate || !body.breathRate) {
      res.status(400).json({ error: 'elderlyId, heartRate and breathRate are required' });
      return;
    }

    const entry = await prisma.vitalSignRaw.create({
      data: {
        time: body.time ? new Date(body.time) : new Date(),
        elderlyId: body.elderlyId,
        heartRate: body.heartRate,
        heartRateStatus: body.heartRateStatus || 'normal',
        breathRate: body.breathRate,
        breathStatus: body.breathStatus || 'normal',
        heartbeatRhythm: body.heartbeatRhythm || 'normal',
        bodyMovement: body.bodyMovement || 0,
      },
      include: { elderly: true },
    });

    const cached = await cache.get<any[]>(CacheKeys.vitalRealtime);
    if (cached) {
      const idx = cached.findIndex((item: any) => item.elderlyId === body.elderlyId);
      if (idx >= 0) {
        cached[idx] = entry;
      } else {
        cached.push(entry);
      }
      await cache.set(CacheKeys.vitalRealtime, cached, CacheTTL.vitalRealtime);
    }

    broadcastVitalUpdate(body.elderlyId, entry as any);

    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create vital sign entry' });
  }
});

/**
 * 边缘网关数据接入端点
 *
 * 由 ESP32-S3 边缘网关调用，上报：
 *   - 雷达采集的体征数据 (vitals)
 *   - 该节点附近所有 BLE 信标的 RSSI 快照 (ble_scan)
 *   - 设备元数据：电量、信号强度等 (device_meta)
 *
 * 后端流程：
 *   1. 通过 identity-binding 服务解析最终归属的 elderly_id
 *   2. 若拒绝（elderly_id=null），返回 202 Accepted 但不写库（避免污染档案）
 *   3. 否则写入 vital_sign_raw 时序表，附带 confidence 与 binding_source 元数据
 *   4. 推送至 WebSocket，让前端实时刷新
 *
 * 此端点不需要 JWT 认证（设备侧用 device_id + 后续可加 api_key），
 * 但通过 device_id 匹配 devices 表来防止伪造。
 */
router.post('/ingest', async (req, res) => {
  try {
    const payload = req.body as IngestPayload;

    if (!payload?.device_id || !payload?.vitals) {
      res.status(400).json({ error: 'device_id and vitals are required' });
      return;
    }

    // 1. 身份绑定决策
    const binding = await resolveElderlyId(payload);
    logBindResult(payload, binding);

    if (!binding.elderly_id) {
      res.status(202).json({
        accepted: false,
        binding,
        message: 'Data rejected by identity binding policy',
      });
      return;
    }

    // 2. 写入 TimescaleDB 时序表
    const hr = Math.round(payload.vitals.heart_rate ?? 0);
    const br = Math.round(payload.vitals.breath_rate ?? 0);
    const bm = Math.round(payload.vitals.body_movement ?? 0);

    const entry = await prisma.vitalSignRaw.create({
      data: {
        time: payload.ts ? new Date(payload.ts) : new Date(),
        elderlyId: binding.elderly_id,
        heartRate: hr,
        heartRateStatus: hr < 50 || hr > 110 ? 'abnormal' : 'normal',
        breathRate: br,
        breathStatus: br < 10 || br > 28 ? 'abnormal' : 'normal',
        heartbeatRhythm: 'normal',
        bodyMovement: bm,
      },
      include: { elderly: true },
    });

    // 3. 失效缓存 + 推送 WebSocket
    await cache.del(CacheKeys.vitalRealtime);
    broadcastVitalUpdate(binding.elderly_id, {
      ...(entry as unknown as Record<string, unknown>),
      bindingSource: binding.source,
      confidence: binding.confidence,
    });

    res.status(201).json({
      accepted: true,
      entry,
      binding,
    });
  } catch (error) {
    logger.error('Vitals ingest error', {
      error: error instanceof Error ? error.message : String(error),
    });
    res.status(500).json({ error: 'Failed to ingest vital data' });
  }
});

export default router;
