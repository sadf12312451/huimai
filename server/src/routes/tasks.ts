import { Router } from 'express';
import prisma from '../prisma.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateBody, createTaskSchema, updateTaskSchema } from '../validations/index.js';
import { broadcastTaskUpdate } from '../services/websocket.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { status, type, priority, assignedTo } = req.query;
    const where: Record<string, unknown> = {};
    if (status) where.status = String(status);
    if (type) where.type = String(type);
    if (priority) where.priority = String(priority);
    if (assignedTo) where.assignedTo = String(assignedTo);

    const tasks = await prisma.careTask.findMany({
      where,
      include: {
        elderly: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const task = await prisma.careTask.findUnique({
      where: { id: req.params.id as string },
      include: {
        elderly: true,
        assignee: true,
      },
    });
    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

router.post('/', authMiddleware, validateBody(createTaskSchema), async (req, res) => {
  try {
    const body = req.body as any;
    const task = await prisma.careTask.create({
      data: {
        id: crypto.randomUUID(),
        type: body.type,
        title: body.title,
        description: body.description || '',
        assignedTo: body.assignedTo,
        elderlyId: body.elderlyId,
        roomNumber: body.roomNumber,
        priority: body.priority || 'medium',
        deadline: body.deadline ? new Date(body.deadline) : undefined,
      },
      include: {
        elderly: true,
        assignee: true,
      },
    });
    broadcastTaskUpdate(task as any);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

router.patch('/:id', authMiddleware, validateBody(updateTaskSchema), async (req, res) => {
  try {
    const body = req.body as any;
    const data: Record<string, unknown> = { ...body };
    if (body.status !== undefined) {
      data.status = body.status;
      if (body.status === 'completed') {
        data.completedAt = new Date();
      }
    }

    const task = await prisma.careTask.update({
      where: { id: req.params.id as string },
      data,
      include: {
        elderly: true,
        assignee: true,
      },
    });
    broadcastTaskUpdate(task as any);
    res.json(task);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update task' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await prisma.careTask.delete({ where: { id: req.params.id as string } });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete task' });
  }
});

export default router;
