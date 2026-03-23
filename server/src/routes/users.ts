import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../prisma.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import { validateBody, createUserSchema, updateUserSchema } from '../validations/index.js';

const router = Router();

router.get('/', authMiddleware, roleMiddleware('admin', 'director'), async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: { permissions: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id as string },
      include: { permissions: true },
    });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

router.post('/', authMiddleware, roleMiddleware('admin'), validateBody(createUserSchema), async (req, res) => {
  try {
    const { permissions, password, ...userData } = req.body as any;
    if (!userData.id) userData.id = crypto.randomUUID();

    const existing = await prisma.user.findUnique({ where: { phone: userData.phone } });
    if (existing) {
      res.status(409).json({ error: '该手机号已注册' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        ...userData,
        passwordHash,
      },
      include: { permissions: true },
    });

    if (permissions && permissions.length > 0) {
      await prisma.userPermission.createMany({
        data: permissions.map((code: string) => ({
          id: crypto.randomUUID(),
          userId: user.id,
          permissionCode: code,
        })),
      });
    }

    const result = await prisma.user.findUnique({
      where: { id: user.id },
      include: { permissions: true },
    });
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create user' });
  }
});

router.patch('/:id', authMiddleware, roleMiddleware('admin'), validateBody(updateUserSchema), async (req, res) => {
  try {
    const { permissions, ...userData } = req.body as any;

    const user = await prisma.user.update({
      where: { id: req.params.id as string },
      data: userData,
      include: { permissions: true },
    });

    if (permissions !== undefined) {
      await prisma.userPermission.deleteMany({ where: { userId: user.id } });
      if (permissions.length > 0) {
        await prisma.userPermission.createMany({
          data: permissions.map((code: string) => ({
            id: crypto.randomUUID(),
            userId: user.id,
            permissionCode: code,
          })),
        });
      }
    }

    const result = await prisma.user.findUnique({
      where: { id: user.id },
      include: { permissions: true },
    });
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update user' });
  }
});

router.delete('/:id', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    if (req.user!.userId === (req.params.id as string)) {
      res.status(400).json({ error: '不能删除自己' });
      return;
    }
    await prisma.userPermission.deleteMany({ where: { userId: req.params.id as string } });
    await prisma.user.delete({ where: { id: req.params.id as string } });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete user' });
  }
});

export default router;
