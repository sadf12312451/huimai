import { Router } from 'express';
import prisma from '../prisma.js';
import { cache } from '../services/redis.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import { validateBody, createElderlySchema, updateElderlySchema } from '../validations/index.js';
import logger from '../services/logger.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 20;
    const { status, riskLevel, search } = req.query;

    const where: Record<string, unknown> = {};
    if (status) where.currentStatus = status;
    if (riskLevel) where.riskLevel = riskLevel;
    if (search) where.name = { contains: search as string, mode: 'insensitive' };

    const [total, list] = await Promise.all([
      prisma.elderly.count({ where }),
      prisma.elderly.findMany({
        where,
        include: { room: { select: { roomNumber: true } } },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    res.json({ total, page, pageSize, list });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch elderly list' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const elderly = await prisma.elderly.findUnique({
      where: { id: id as string },
      include: {
        emergencyContacts: true,
        medicalHistories: true,
        room: true,
        devices: true,
      },
    });

    if (!elderly) {
      res.status(404).json({ error: 'Elderly not found' });
      return;
    }

    res.json(elderly);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch elderly' });
  }
});

router.post('/', authMiddleware, roleMiddleware('admin', 'director', 'caregiver'), validateBody(createElderlySchema), async (req, res) => {
  try {
    const data = { ...(req.body as Record<string, unknown>) };
    if (!data.id) data.id = crypto.randomUUID();
    const elderly = await prisma.elderly.create({ data: data as any });
    res.status(201).json(elderly);
  } catch (error: any) {
    logger.error('创建老人失败:', error);
    const msg = error?.code === 'P2003' ? '房间ID不存在，请选择有效房间' : error?.message || '创建老人失败';
    res.status(400).json({ error: msg });
  }
});

router.patch('/:id', authMiddleware, validateBody(updateElderlySchema), async (req, res) => {
  try {
    const { id } = req.params;
    const elderly = await prisma.elderly.update({
      where: { id: id as string },
      data: { ...(req.body as Record<string, unknown>) } as any,
    });
    res.json(elderly);
  } catch (error: any) {
    logger.error('更新老人失败:', error);
    const msg = error?.code === 'P2025' ? '老人记录不存在' : error?.code === 'P2003' ? '房间ID不存在' : error?.message || '更新老人失败';
    res.status(400).json({ error: msg });
  }
});

router.delete('/:id', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.elderly.delete({ where: { id: id as string } });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete elderly' });
  }
});

router.get('/:id/vitals', async (req, res) => {
  try {
    const { id } = req.params;

    const cacheKey = `elderly:${id}:vitals`;
    const cached = await cache.get(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const vitals = await prisma.vitalSignRaw.findMany({
      where: { elderlyId: id },
      orderBy: { time: 'desc' },
      take: 1,
    });

    const result = vitals.length > 0 ? vitals[0] : null;
    await cache.set(cacheKey, result, 10);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch vitals' });
  }
});

export default router;
