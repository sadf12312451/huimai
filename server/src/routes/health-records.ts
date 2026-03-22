import { Router } from 'express';
import prisma from '../prisma.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { elderlyId, type } = req.query;
    const where: Record<string, unknown> = {};
    if (elderlyId) where.elderlyId = String(elderlyId);
    if (type) where.type = String(type);

    const records = await prisma.healthRecord.findMany({
      where,
      include: { elderly: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch health records' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const record = await prisma.healthRecord.findUnique({
      where: { id: req.params.id as string },
      include: { elderly: true },
    });
    if (!record) {
      res.status(404).json({ error: 'Health record not found' });
      return;
    }
    res.json(record);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch health record' });
  }
});

router.post('/', authMiddleware, roleMiddleware('admin', 'director', 'caregiver'), async (req, res) => {
  try {
    const body = { ...(req.body as any) };
    body.id = crypto.randomUUID();
    body.createdBy = req.user!.userId;
    body.recordDate = body.recordDate ? new Date(body.recordDate) : new Date();
    const record = await prisma.healthRecord.create({
      data: body,
      include: { elderly: true },
    });
    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create health record' });
  }
});

export default router;
