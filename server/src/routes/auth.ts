import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../prisma.js';
import { generateAccessToken, generateRefreshToken, verifyToken, authMiddleware } from '../middleware/auth.js';
import logger from '../services/logger.js';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body as { phone: string; password: string };
    if (!phone || !password) {
      res.status(400).json({ error: '手机号和密码不能为空' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { phone },
      include: { permissions: true },
    });

    if (!user) {
      res.status(401).json({ error: '用户不存在' });
      return;
    }

    if (user.status !== 'active') {
      res.status(403).json({ error: '账号已被禁用' });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: '密码错误' });
      return;
    }

    const payload = { userId: user.id, role: user.role, name: user.name };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    logger.info(`User logged in: ${user.name} (${user.role})`);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        permissions: user.permissions.map((p: { permissionCode: string }) => p.permissionCode),
      },
    });
  } catch (error) {
    logger.error('Login error', { error });
    res.status(500).json({ error: '登录失败' });
  }
});

router.post('/refresh', (req, res) => {
  const refreshToken = (req as any).cookies?.refreshToken;
  if (!refreshToken) {
    res.status(401).json({ error: '无刷新令牌' });
    return;
  }

  try {
    const decoded = verifyToken(refreshToken);
    const payload = { userId: decoded.userId, role: decoded.role, name: decoded.name };
    const accessToken = generateAccessToken(payload);
    res.json({ accessToken });
  } catch {
    res.status(401).json({ error: '刷新令牌无效' });
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie('refreshToken');
  res.json({ success: true });
});

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      include: { permissions: true },
    });
    if (!user) {
      res.status(404).json({ error: '用户不存在' });
      return;
    }
    res.json({
      id: user.id,
      name: user.name,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      permissions: user.permissions.map((p: { permissionCode: string }) => p.permissionCode),
    });
  } catch (error) {
    res.status(500).json({ error: '获取用户信息失败' });
  }
});

router.put('/password', authMiddleware, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body as { oldPassword: string; newPassword: string };
    if (!oldPassword || !newPassword) {
      res.status(400).json({ error: '旧密码和新密码不能为空' });
      return;
    }
    if (newPassword.length < 6) {
      res.status(400).json({ error: '新密码至少6位' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) {
      res.status(404).json({ error: '用户不存在' });
      return;
    }

    const valid = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: '旧密码错误' });
      return;
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hash },
    });

    logger.info(`Password changed for user: ${user.name}`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '修改密码失败' });
  }
});

export default router;
