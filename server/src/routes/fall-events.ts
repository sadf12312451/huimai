import { Router } from 'express';
import prisma from '../prisma.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { status, elderlyId } = req.query;
    const where: Record<string, unknown> = {};
    if (status) where.status = String(status);
    if (elderlyId) where.elderlyId = String(elderlyId);

    const events = await prisma.fallEvent.findMany({
      where,
      include: { room: true, elderly: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch fall events' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const event = await prisma.fallEvent.findUnique({
      where: { id: req.params.id as string },
      include: { room: true, elderly: true },
    });
    if (!event) {
      res.status(404).json({ error: 'Fall event not found' });
      return;
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch fall event' });
  }
});

router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const body = req.body as { status?: string; isFalseAlarm?: boolean };
    const data: Record<string, unknown> = {};
    if (body.status !== undefined) data.status = body.status;
    if (body.isFalseAlarm !== undefined) data.isFalseAlarm = body.isFalseAlarm;

    const event = await prisma.fallEvent.update({
      where: { id: req.params.id as string },
      data,
      include: { room: true, elderly: true },
    });
    res.json(event);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update fall event' });
  }
});

export default router;
