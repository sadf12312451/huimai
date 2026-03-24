import { Router } from 'express';
import prisma from '../prisma.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', authMiddleware, roleMiddleware('admin', 'director'), async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 20;
    const { module, action, userId, startDate, endDate } = req.query;

    const where: Record<string, unknown> = {};
    if (module) where.module = String(module);
    if (action) where.action = { contains: String(action) };
    if (userId) where.userId = String(userId);
    if (startDate || endDate) {
      const createdAt: Record<string, Date> = {};
      if (startDate) createdAt.gte = new Date(String(startDate));
      if (endDate) createdAt.lte = new Date(String(endDate));
      where.createdAt = createdAt;
    }

    const [total, list] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    res.json({ total, page, pageSize, list });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

router.get('/stats', authMiddleware, roleMiddleware('admin'), async (_req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [todayCount, weekCount, byModule, byAction] = await Promise.all([
      prisma.auditLog.count({ where: { createdAt: { gte: today } } }),
      prisma.auditLog.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      prisma.auditLog.groupBy({ by: ['module'], _count: true, orderBy: { _count: { module: 'desc' } } }),
      prisma.auditLog.groupBy({ by: ['action'], _count: true, orderBy: { _count: { action: 'desc' } }, take: 10 }),
    ]);

    res.json({
      todayCount,
      weekCount,
      byModule: byModule.map((m: any) => ({ module: m.module, count: m._count })),
      byAction: byAction.map((a: any) => ({ action: a.action, count: a._count })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch audit stats' });
  }
});

export default router;
