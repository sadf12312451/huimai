import { Router } from 'express';
import prisma from '../prisma.js';
import { cache, CacheKeys, CacheTTL } from '../services/redis.js';

const router = Router();

router.get('/metrics', async (_req, res) => {
  try {
    const cached = await cache.get(CacheKeys.dashboardMetrics);
    if (cached) {
      res.json(cached);
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalElderly,
      onlineMonitoring,
      radarDevices,
      braceletDevices,
      currentAlerts,
      todayFallAlerts,
      todayHighRiskAlerts,
      todayResolvedEvents,
      nightMonitorCount,
      emptyRooms,
      occupiedRooms,
    ] = await Promise.all([
      prisma.elderly.count(),
      prisma.elderly.count({ where: { currentStatus: { not: 'offline' } } }),
      prisma.device.findMany({ where: { type: 'radar' }, select: { status: true } }),
      prisma.device.findMany({ where: { type: 'bracelet' }, select: { status: true } }),
      prisma.alert.count({ where: { status: { not: 'resolved' } } }),
      prisma.alert.count({ where: { type: 'fall', createdAt: { gte: today } } }),
      prisma.alert.count({ where: { level: { in: ['high', 'critical'] }, createdAt: { gte: today } } }),
      prisma.alert.count({ where: { status: 'resolved', updatedAt: { gte: today } } }),
      prisma.elderly.count({ where: { isNightMonitor: true } }),
      prisma.room.count({ where: { occupiedCount: 0 } }),
      prisma.room.count({ where: { occupiedCount: { gt: 0 } } }),
    ]);

    const onlineRadar = radarDevices.filter((d: { status: string }) => d.status === 'online').length;
    const totalRadar = radarDevices.length;
    const onlineBracelet = braceletDevices.filter((d: { status: string }) => d.status === 'online').length;
    const totalBracelet = braceletDevices.length;

    const result = {
      totalElderly,
      onlineMonitoring,
      onlineRadar,
      totalRadar,
      onlineBracelet,
      totalBracelet,
      currentAlerts,
      todayFallAlerts,
      todayHighRiskAlerts,
      todayResolvedEvents,
      nightMonitorCount,
      emptyRooms,
      occupiedRooms,
    };

    await cache.set(CacheKeys.dashboardMetrics, result, CacheTTL.dashboardMetrics);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard metrics' });
  }
});

router.get('/risk-distribution', async (_req, res) => {
  try {
    const cached = await cache.get(CacheKeys.dashboardRiskDist);
    if (cached) {
      res.json(cached);
      return;
    }

    const groupResult = await prisma.elderly.groupBy({
      by: ['riskLevel'],
      _count: { riskLevel: true },
    });

    const result: Record<string, number> = {
      normal: 0,
      low: 0,
      medium: 0,
      high: 0,
      critical: 0,
      aloneMonitor: 0,
    };

    for (const row of groupResult) {
      const key = row.riskLevel as string;
      if (key in result) {
        result[key] = row._count.riskLevel;
      }
    }

    const aloneMonitor = await prisma.elderly.count({ where: { isAlone: true } });
    result.aloneMonitor = aloneMonitor;

    await cache.set(CacheKeys.dashboardRiskDist, result, CacheTTL.dashboardRiskDist);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch risk distribution' });
  }
});

router.get('/device-stats', async (_req, res) => {
  try {
    const cached = await cache.get(CacheKeys.dashboardDeviceStats);
    if (cached) {
      res.json(cached);
      return;
    }

    const [radarDevices, braceletDevices, cameraDevices] = await Promise.all([
      prisma.device.findMany({ where: { type: 'radar' }, select: { status: true } }),
      prisma.device.findMany({ where: { type: 'bracelet' }, select: { status: true, batteryLevel: true } }),
      prisma.device.findMany({ where: { type: 'camera' }, select: { status: true } }),
    ]);

    const radarOnlineRate = radarDevices.length > 0
      ? Math.round((radarDevices.filter((d: { status: string }) => d.status === 'online').length / radarDevices.length) * 100)
      : 0;

    const braceletOnlineRate = braceletDevices.length > 0
      ? Math.round((braceletDevices.filter((d: { status: string }) => d.status === 'online').length / braceletDevices.length) * 100)
      : 0;

    const cameraOnlineRate = cameraDevices.length > 0
      ? Math.round((cameraDevices.filter((d: { status: string }) => d.status === 'online').length / cameraDevices.length) * 100)
      : 0;

    const lowBatteryCount = await prisma.device.count({ where: { batteryLevel: { lt: 20 } } });

    const roomsWithDevices = await prisma.room.findMany({
      select: {
        id: true,
        devices: { select: { status: true } },
      },
    });

    const offlineRooms = roomsWithDevices.filter(
      (room: { devices: { status: string }[] }) => room.devices.length > 0 && room.devices.some((d: { status: string }) => d.status === 'offline'),
    ).length;

    const result = {
      radarOnlineRate,
      braceletOnlineRate,
      cameraOnlineRate,
      lowBatteryCount,
      offlineRooms,
      dataDelayCount: 0,
    };

    await cache.set(CacheKeys.dashboardDeviceStats, result, CacheTTL.dashboardDeviceStats);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch device stats' });
  }
});

export default router;
