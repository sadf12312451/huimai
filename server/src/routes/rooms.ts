import { Router } from 'express';
import prisma from '../prisma.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import { validateBody, createRoomSchema, updateRoomSchema } from '../validations/index.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { buildingId, floorId, status, search } = req.query;
    const where: Record<string, unknown> = {};
    if (buildingId) where.buildingId = buildingId;
    if (floorId) where.floorId = floorId;
    if (status) where.status = status;
    if (search) where.roomNumber = { contains: search as string, mode: 'insensitive' };

    const rooms = await prisma.room.findMany({
      where,
      include: {
        elderly: true,
        devices: true,
        floor: true,
        building: { select: { name: true } },
      },
      orderBy: { roomNumber: 'asc' },
    });

    res.json(rooms);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
});

router.get('/buildings', async (_req, res) => {
  try {
    const buildings = await prisma.building.findMany({
      include: {
        floors: {
          orderBy: { floorNumber: 'asc' },
          include: {
            rooms: {
              select: { id: true, roomNumber: true, status: true, occupiedCount: true },
              orderBy: { roomNumber: 'asc' },
            },
          },
        },
      },
      orderBy: { name: 'asc' },
    });
    res.json(buildings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch buildings' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        elderly: true,
        devices: true,
        floor: true,
        building: true,
        alerts: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { elderly: { select: { name: true } } },
        },
      },
    });
    if (!room) {
      res.status(404).json({ error: 'Room not found' });
      return;
    }
    res.json(room);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch room' });
  }
});

router.post('/', authMiddleware, roleMiddleware('admin', 'director'), validateBody(createRoomSchema), async (req, res) => {
  try {
    const data = { ...req.body } as Record<string, unknown>;
    if (!data.id) data.id = crypto.randomUUID();
    const room = await prisma.room.create({ data: data as any });
    res.status(201).json(room);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create room' });
  }
});

router.patch('/:id', authMiddleware, roleMiddleware('admin', 'director'), validateBody(updateRoomSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const room = await prisma.room.update({ where: { id: id as string }, data: { ...req.body } as any });
    res.json(room);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update room' });
  }
});

router.delete('/:id', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.room.delete({ where: { id: id as string } });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete room' });
  }
});

export default router;
