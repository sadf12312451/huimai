import { Router } from 'express';
import prisma from '../prisma.js';
import { cache, CacheKeys, CacheTTL } from '../services/redis.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateBody, handleAlertSchema } from '../validations/index.js';
import { broadcastAlert } from '../services/websocket.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 20;
    const { status, type, level } = req.query;

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (level) where.level = level;

    const cacheKey = `${CacheKeys.alertsList}:${status || ''}:${type || ''}:${level || ''}:${page}:${pageSize}`;
    const cached = await cache.get(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const [total, list] = await Promise.all([
      prisma.alert.count({ where }),
      prisma.alert.findMany({
        where,
        include: {
          room: { select: { roomNumber: true } },
          elderly: { select: { name: true } },
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const result = { total, page, pageSize, list };
    await cache.set(cacheKey, result, CacheTTL.alertsList);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `${CacheKeys.alertsDetail}:${id}`;
    const cached = await cache.get(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const alert = await prisma.alert.findUnique({
      where: { id: id as string },
      include: {
        room: true,
        elderly: true,
        handler: { select: { id: true, name: true, role: true } },
      },
    });

    if (!alert) {
      res.status(404).json({ error: 'Alert not found' });
      return;
    }

    await cache.set(cacheKey, alert, CacheTTL.alertsDetail);
    res.json(alert);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alert' });
  }
});

router.patch('/:id', authMiddleware, validateBody(handleAlertSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body as { status?: string; handleNote?: string };
    const { status, handleNote } = body;

    const existing = await prisma.alert.findUnique({ where: { id: id as string } });
    if (!existing) {
      res.status(404).json({ error: 'Alert not found' });
      return;
    }

    const data: Record<string, unknown> = {};
    if (status !== undefined) data.status = status;
    if (handleNote !== undefined) data.handleNote = handleNote;
    data.handledBy = req.user!.userId;

    if ((status === 'processing' || status === 'resolved') && !existing.handledAt) {
      data.handledAt = new Date();
    }

    const alert = await prisma.alert.update({
      where: { id: id as string },
      data,
      include: {
        room: true,
        elderly: true,
        handler: { select: { id: true, name: true, role: true } },
      },
    });

    await cache.delPattern(`${CacheKeys.alertsList}:*`);
    await cache.del(`${CacheKeys.alertsDetail}:${id}`);

    broadcastAlert(alert as any);

    res.json(alert);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update alert' });
  }
});

export default router;
