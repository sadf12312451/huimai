import { Router } from 'express';
import prisma from '../prisma.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import { validateBody, createDeviceSchema, updateDeviceSchema } from '../validations/index.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { type, status, roomId } = req.query;
    const where: Record<string, unknown> = {};
    if (type) where.type = String(type);
    if (status) where.status = String(status);
    if (roomId) where.roomId = String(roomId);

    const devices = await prisma.device.findMany({
      where,
      include: { room: true, elderly: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(devices);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch devices' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const device = await prisma.device.findUnique({
      where: { id: req.params.id as string },
      include: { room: true, elderly: true },
    });
    if (!device) {
      res.status(404).json({ error: 'Device not found' });
      return;
    }
    res.json(device);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch device' });
  }
});

router.post('/', authMiddleware, roleMiddleware('admin', 'director', 'maintenance'), validateBody(createDeviceSchema), async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    if (!body.id) body.id = crypto.randomUUID();
    body.lastOnlineAt = new Date();
    const device = await prisma.device.create({
      data: body as Parameters<typeof prisma.device.create>[0]['data'],
      include: { room: true, elderly: true },
    });
    res.status(201).json(device);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create device' });
  }
});

router.patch('/:id', authMiddleware, validateBody(updateDeviceSchema), async (req, res) => {
  try {
    const { status, batteryLevel, signalStrength, roomId, elderlyId, name } = req.body as Record<string, unknown>;
    const data: Record<string, unknown> = {};
    if (status !== undefined) data.status = status;
    if (batteryLevel !== undefined) data.batteryLevel = batteryLevel;
    if (signalStrength !== undefined) data.signalStrength = signalStrength;
    if (roomId !== undefined) data.roomId = roomId;
    if (elderlyId !== undefined) data.elderlyId = elderlyId;
    if (name !== undefined) data.name = name;

    const device = await prisma.device.update({
      where: { id: req.params.id as string },
      data,
      include: { room: true, elderly: true },
    });
    res.json(device);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update device' });
  }
});

router.delete('/:id', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    await prisma.device.delete({ where: { id: req.params.id as string } });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete device' });
  }
});

export default router;
