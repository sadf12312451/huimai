import { Router } from 'express';
import prisma from '../prisma.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import { validateBody, updateSettingSchema } from '../validations/index.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const settings = await prisma.systemSetting.findMany({
      orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
    });
    const grouped: Record<string, typeof settings> = {};
    for (const s of settings) {
      if (!grouped[s.category]) grouped[s.category] = [];
      grouped[s.category].push(s);
    }
    res.json(grouped);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

router.get('/:key', async (req, res) => {
  try {
    const setting = await prisma.systemSetting.findUnique({
      where: { key: req.params.key as string },
    });
    if (!setting) {
      res.status(404).json({ error: 'Setting not found' });
      return;
    }
    res.json(setting);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch setting' });
  }
});

router.put('/:key', authMiddleware, roleMiddleware('admin'), validateBody(updateSettingSchema), async (req, res) => {
  try {
    const setting = await prisma.systemSetting.update({
      where: { key: req.params.key as string },
      data: { value: (req.body as { value: string }).value },
    });
    res.json(setting);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update setting' });
  }
});

router.post('/init', authMiddleware, roleMiddleware('admin'), async (_req, res) => {
  try {
    const defaults = [
      { id: crypto.randomUUID(), key: 'alert_auto_escalate_minutes', value: '30', category: 'alert', label: '预警自动升级时间(分钟)', valueType: 'number', sortOrder: 1 },
      { id: crypto.randomUUID(), key: 'alert_false_alarm_threshold', value: '0.3', category: 'alert', label: '误报置信度阈值', valueType: 'number', sortOrder: 2 },
      { id: crypto.randomUUID(), key: 'night_monitor_start', value: '22:00', category: 'monitor', label: '夜间监测开始时间', valueType: 'string', sortOrder: 1 },
      { id: crypto.randomUUID(), key: 'night_monitor_end', value: '06:00', category: 'monitor', label: '夜间监测结束时间', valueType: 'string', sortOrder: 2 },
      { id: crypto.randomUUID(), key: 'vital_sample_interval', value: '5', category: 'monitor', label: '体征采样间隔(秒)', valueType: 'number', sortOrder: 3 },
      { id: crypto.randomUUID(), key: 'device_offline_threshold_minutes', value: '120', category: 'device', label: '设备离线阈值(分钟)', valueType: 'number', sortOrder: 1 },
      { id: crypto.randomUUID(), key: 'battery_low_threshold', value: '20', category: 'device', label: '低电量阈值(%)', valueType: 'number', sortOrder: 2 },
      { id: crypto.randomUUID(), key: 'data_retention_days', value: '90', category: 'system', label: '数据保留天数', valueType: 'number', sortOrder: 1 },
      { id: crypto.randomUUID(), key: 'max_login_attempts', value: '5', category: 'system', label: '最大登录尝试次数', valueType: 'number', sortOrder: 2 },
      { id: crypto.randomUUID(), key: 'session_timeout_minutes', value: '30', category: 'system', label: '会话超时时间(分钟)', valueType: 'number', sortOrder: 3 },
    ];

    for (const d of defaults) {
      await prisma.systemSetting.upsert({
        where: { key: d.key },
        update: {},
        create: d,
      });
    }

    res.json({ success: true, count: defaults.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to init settings' });
  }
});

export default router;
