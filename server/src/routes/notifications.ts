import { Router } from 'express';
import prisma from '../prisma.js';
import { authMiddleware } from '../middleware/auth.js';
import { broadcastNotification } from '../services/websocket.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { type, isRead, isStarred, timeFilter, page, pageSize } = req.query;
    const where: Record<string, unknown> = {};
    if (type) where.type = String(type);
    if (isRead !== undefined) where.isRead = isRead === 'true';
    if (isStarred !== undefined) where.isStarred = isStarred === 'true';

    if (timeFilter) {
      const now = new Date();
      let since: Date;
      switch (String(timeFilter)) {
        case 'today':
          since = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case '3d':
          since = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
          break;
        case '7d':
          since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30d':
          since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        default:
          since = new Date(0);
      }
      where.createdAt = { gte: since };
    }

    const p = Number(page) || 1;
    const ps = Number(pageSize) || 20;
    const skip = (p - 1) * ps;

    const [items, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: ps,
      }),
      prisma.notification.count({ where }),
    ]);

    res.json({ items, total, page: p, pageSize: ps });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const body = req.body as { isRead?: boolean; isStarred?: boolean };
    const data: Record<string, unknown> = {};
    if (body.isRead !== undefined) {
      data.isRead = body.isRead;
      if (body.isRead === true) {
        data.readAt = new Date();
      }
    }
    if (body.isStarred !== undefined) data.isStarred = body.isStarred;

    const notification = await prisma.notification.update({
      where: { id: req.params.id as string },
      data,
    });
    res.json(notification);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

router.patch('/', authMiddleware, async (req, res) => {
  try {
    const body = req.body as { action?: string };

    if (body.action === 'markAllRead') {
      await prisma.notification.updateMany({
        where: { isRead: false },
        data: { isRead: true, readAt: new Date() },
      });
      res.json({ success: true });
      return;
    }

    res.status(400).json({ error: 'Unknown action' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to perform batch operation' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const data = { ...(req.body as any) };
    data.id = crypto.randomUUID();
    const notification = await prisma.notification.create({ data });
    broadcastNotification(notification as any);
    res.status(201).json(notification);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create notification' });
  }
});

export default router;
