import { Router } from 'express';
import prisma from '../prisma.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import { validateBody, createShiftSchema } from '../validations/index.js';

const router = Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const { userId, date, shiftType, month, startDate, endDate } = req.query;
    const where: Record<string, unknown> = {};
    if (userId) where.userId = String(userId);
    if (shiftType) where.shiftType = String(shiftType);

    if (month) {
      const [year, mon] = String(month).split('-').map(Number);
      const start = new Date(year, mon - 1, 1);
      const end = new Date(year, mon, 1);
      where.date = { gte: start, lt: end };
    } else if (startDate && endDate) {
      where.date = { gte: new Date(String(startDate)), lt: new Date(String(endDate)) };
    } else if (date) {
      const d = new Date(String(date));
      const nextDay = new Date(d.getTime() + 24 * 60 * 60 * 1000);
      where.date = { gte: d, lt: nextDay };
    }

    const shifts = await prisma.shiftRecord.findMany({
      where,
      include: { user: { select: { id: true, name: true, role: true, avatar: true } } },
      orderBy: { date: 'asc' },
    });
    res.json(shifts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch shifts' });
  }
});

router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const monthParam = String(req.query.month || '');
    const now = new Date();
    let year: number, mon: number;
    if (monthParam) {
      [year, mon] = monthParam.split('-').map(Number);
    } else {
      year = now.getFullYear();
      mon = now.getMonth() + 1;
    }
    const start = new Date(year, mon - 1, 1);
    const end = new Date(year, mon, 1);

    const shifts = await prisma.shiftRecord.findMany({
      where: { date: { gte: start, lt: end } },
      include: { user: { select: { id: true, name: true, role: true } } },
    });

    const userStats: Record<string, { name: string; role: string; morning: number; afternoon: number; night: number; total: number }> = {};
    for (const s of shifts) {
      const uid = s.userId;
      if (!userStats[uid]) {
        userStats[uid] = { name: (s.user as any)?.name || '', role: (s.user as any)?.role || '', morning: 0, afternoon: 0, night: 0, total: 0 };
      }
      if (s.shiftType === 'morning') userStats[uid].morning++;
      else if (s.shiftType === 'afternoon') userStats[uid].afternoon++;
      else if (s.shiftType === 'night') userStats[uid].night++;
      userStats[uid].total++;
    }

    const totalShifts = shifts.length;
    const totalNightShifts = shifts.filter(s => s.shiftType === 'night').length;
    const uniqueUsers = Object.keys(userStats).length;
    const avgShiftsPerUser = uniqueUsers > 0 ? (totalShifts / uniqueUsers).toFixed(1) : '0';

    res.json({
      month: `${year}-${String(mon).padStart(2, '0')}`,
      totalShifts,
      totalNightShifts,
      avgShiftsPerUser,
      uniqueUsers,
      userStats: Object.entries(userStats).map(([uid, stats]) => ({ userId: uid, ...stats })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch shift stats' });
  }
});

router.get('/conflicts', authMiddleware, async (req, res) => {
  try {
    const monthParam = String(req.query.month || '');
    const now = new Date();
    let year: number, mon: number;
    if (monthParam) {
      [year, mon] = monthParam.split('-').map(Number);
    } else {
      year = now.getFullYear();
      mon = now.getMonth() + 1;
    }
    const start = new Date(year, mon - 1, 1);
    const end = new Date(year, mon, 1);

    const shifts = await prisma.shiftRecord.findMany({
      where: { date: { gte: start, lt: end } },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { date: 'asc' },
    });

    const conflicts: Array<{ type: 'duplicate' | 'consecutive_night'; userId: string; userName: string; details: string; severity: 'error' | 'warning' }> = [];

    const byUserDate: Record<string, any[]> = {};
    for (const s of shifts) {
      const key = `${s.userId}_${s.date.toISOString().slice(0, 10)}`;
      if (!byUserDate[key]) byUserDate[key] = [];
      byUserDate[key].push(s);
    }

    for (const [key, items] of Object.entries(byUserDate)) {
      if (items.length > 1) {
        const [uid] = key.split('_');
        const userName = (items[0].user as any)?.name || '';
        conflicts.push({
          type: 'duplicate',
          userId: uid,
          userName,
          details: `${userName} 在 ${items[0].date.toISOString().slice(0, 10)} 被排了 ${items.length} 个班次`,
          severity: 'error',
        });
      }
    }

    const nightByUser: Record<string, string[]> = {};
    for (const s of shifts) {
      if (s.shiftType === 'night') {
        const uid = s.userId;
        if (!nightByUser[uid]) nightByUser[uid] = [];
        nightByUser[uid].push(s.date.toISOString().slice(0, 10));
      }
    }

    for (const [uid, dates] of Object.entries(nightByUser)) {
      dates.sort();
      let consecutive = 1;
      for (let i = 1; i < dates.length; i++) {
        const prev = new Date(dates[i - 1]);
        const curr = new Date(dates[i]);
        const diff = (curr.getTime() - prev.getTime()) / (24 * 60 * 60 * 1000);
        if (diff === 1) {
          consecutive++;
          if (consecutive >= 3) {
            const userName = (shifts.find(s => s.userId === uid)?.user as any)?.name || '';
            conflicts.push({
              type: 'consecutive_night',
              userId: uid,
              userName,
              details: `${userName} 连续 ${consecutive} 天夜班（${dates[i - consecutive + 1]} ~ ${dates[i]}）`,
              severity: 'warning',
            });
            break;
          }
        } else {
          consecutive = 1;
        }
      }
    }

    res.json(conflicts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch conflicts' });
  }
});

router.post('/', authMiddleware, roleMiddleware('admin', 'director'), validateBody(createShiftSchema), async (req, res) => {
  try {
    const body = req.body as any;
    body.id = crypto.randomUUID();
    body.date = new Date(body.date);
    body.startTime = new Date(body.startTime);
    body.endTime = new Date(body.endTime);
    const shift = await prisma.shiftRecord.create({
      data: body,
      include: { user: { select: { id: true, name: true, role: true } } },
    });
    res.status(201).json(shift);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create shift' });
  }
});

router.post('/batch', authMiddleware, roleMiddleware('admin', 'director'), async (req, res) => {
  try {
    const { startDate, endDate, shiftType, userIds, startTime, endTime, note } = req.body as any;
    if (!startDate || !endDate || !shiftType || !userIds || !userIds.length) {
      res.status(400).json({ error: 'startDate, endDate, shiftType and userIds are required' });
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const sTime = startTime ? new Date(startTime) : undefined;
    const eTime = endTime ? new Date(endTime) : undefined;

    const shiftTypeTimeMap: Record<string, { start: string; end: string }> = {
      morning: { start: '06:00', end: '14:00' },
      afternoon: { start: '14:00', end: '22:00' },
      night: { start: '22:00', end: '06:00' },
    };

    const defaultTimes = shiftTypeTimeMap[shiftType] || shiftTypeTimeMap.morning;

    const records: any[] = [];
    const current = new Date(start);
    while (current <= end) {
      for (const uid of userIds) {
        const dateStr = current.toISOString().slice(0, 10);
        records.push({
          id: crypto.randomUUID(),
          userId: uid,
          date: new Date(dateStr),
          shiftType,
          startTime: sTime || new Date(`${dateStr}T${defaultTimes.start}:00`),
          endTime: eTime || new Date(`${dateStr}T${defaultTimes.end}:00`),
          note: note || null,
        });
      }
      current.setDate(current.getDate() + 1);
    }

    const result = await prisma.shiftRecord.createMany({ data: records });
    res.status(201).json({ created: result.count, records });
  } catch (error) {
    res.status(400).json({ error: 'Failed to batch create shifts' });
  }
});

router.patch('/:id', authMiddleware, roleMiddleware('admin', 'director'), async (req, res) => {
  try {
    const data: Record<string, unknown> = { ...(req.body as any) };
    if (data.date) data.date = new Date(String(data.date));
    if (data.startTime) data.startTime = new Date(String(data.startTime));
    if (data.endTime) data.endTime = new Date(String(data.endTime));
    const shift = await prisma.shiftRecord.update({
      where: { id: req.params.id as string },
      data,
      include: { user: { select: { id: true, name: true, role: true } } },
    });
    res.json(shift);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update shift' });
  }
});

router.delete('/:id', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    await prisma.shiftRecord.delete({ where: { id: req.params.id as string } });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete shift' });
  }
});

export default router;
