import cron from 'node-cron';
import prisma from '../prisma.js';
import { cache, CacheKeys } from './redis.js';
import { broadcastAlert } from './websocket.js';
import logger from './logger.js';

export function startCronJobs() {
  cron.schedule('* * * * *', async () => {
    try {
      await cache.del(CacheKeys.vitalRealtime);
      await cache.del(CacheKeys.dashboardMetrics);
    } catch (err) {
      logger.error('Cache cleanup cron error', { error: err });
    }
  });

  cron.schedule('*/5 * * * *', async () => {
    try {
      await cache.delPattern(`${CacheKeys.alertsList}:*`);
      await cache.delPattern(`${CacheKeys.alertsDetail}:*`);
      await cache.del(CacheKeys.dashboardRiskDist);
      await cache.del(CacheKeys.dashboardDeviceStats);
    } catch (err) {
      logger.error('Alerts cache cleanup cron error', { error: err });
    }
  });

  cron.schedule('0 * * * *', async () => {
    try {
      const rules = await prisma.alertRule.findMany({ where: { enabled: true } });
      for (const rule of rules) {
        const since = new Date(Date.now() - (rule.duration || 60) * 1000);
        const abnormalVitals = await prisma.vitalSignRaw.findMany({
          where: {
            time: { gte: since },
            [rule.conditionField]: rule.operator === 'gt'
              ? { gt: rule.threshold }
              : rule.operator === 'lt'
              ? { lt: rule.threshold }
              : { equals: rule.threshold },
          },
          include: { elderly: true },
          take: 1,
        });

        if (abnormalVitals.length > 0) {
          const vital = abnormalVitals[0];
          const existing = await prisma.alert.findFirst({
            where: {
              type: rule.type,
              elderlyId: vital.elderlyId,
              status: 'pending',
              createdAt: { gte: since },
            },
          });
          if (!existing) {
            const alert = await prisma.alert.create({
              data: {
                id: crypto.randomUUID(),
                type: rule.type,
                level: rule.level,
                roomId: vital.elderly.roomId,
                elderlyId: vital.elderlyId,
                message: `${vital.elderly.name} 触发规则: ${rule.name}`,
                confidence: 0.9,
              },
              include: { room: true, elderly: true },
            });
            broadcastAlert(alert);
            logger.info(`Alert rule triggered: ${rule.name}`, { alertId: alert.id });
          }
        }
      }
    } catch (err) {
      logger.error('Alert rule check cron error', { error: err });
    }
  });

  cron.schedule('0 8 * * *', async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const overdueTasks = await prisma.careTask.findMany({
        where: {
          status: { in: ['pending', 'in_progress'] },
          deadline: { lt: today },
        },
        include: { elderly: true, assignee: true },
      });
      for (const task of overdueTasks) {
        await prisma.careTask.update({
          where: { id: task.id },
          data: { priority: 'high' },
        });
      }
      if (overdueTasks.length > 0) {
        logger.info(`Overdue tasks escalated: ${overdueTasks.length}`);
      }
    } catch (err) {
      logger.error('Overdue task check cron error', { error: err });
    }
  });

  cron.schedule('0 0 * * *', async () => {
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const deleted = await prisma.auditLog.deleteMany({
        where: { createdAt: { lt: thirtyDaysAgo } },
      });
      if (deleted.count > 0) {
        logger.info(`Cleaned up ${deleted.count} old audit logs`);
      }
    } catch (err) {
      logger.error('Audit log cleanup cron error', { error: err });
    }
  });

  cron.schedule('0 6 * * *', async () => {
    try {
      const offlineThreshold = new Date(Date.now() - 2 * 60 * 60 * 1000);
      const offlineDevices = await prisma.device.findMany({
        where: {
          status: 'online',
          lastOnlineAt: { lt: offlineThreshold },
        },
      });
      for (const device of offlineDevices) {
        await prisma.device.update({
          where: { id: device.id },
          data: { status: 'offline' },
        });
      }
      if (offlineDevices.length > 0) {
        logger.info(`Marked ${offlineDevices.length} devices as offline`);
      }
    } catch (err) {
      logger.error('Device offline check cron error', { error: err });
    }
  });

  logger.info('All cron jobs started');
}
