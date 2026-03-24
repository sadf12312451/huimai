import { Router } from 'express';
import prisma from '../prisma.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import { validateBody, createAlertRuleSchema, updateAlertRuleSchema } from '../validations/index.js';

const router = Router();

router.get('/', authMiddleware, async (_req, res) => {
  try {
    const rules = await prisma.alertRule.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(rules);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alert rules' });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const rule = await prisma.alertRule.findUnique({ where: { id: req.params.id as string } });
    if (!rule) {
      res.status(404).json({ error: 'Alert rule not found' });
      return;
    }
    res.json(rule);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alert rule' });
  }
});

router.post('/', authMiddleware, roleMiddleware('admin', 'director'), validateBody(createAlertRuleSchema), async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    body.id = crypto.randomUUID();
    body.notifyRoles = JSON.stringify((body.notifyRoles as string[]) || []);
    const rule = await prisma.alertRule.create({ data: body as Parameters<typeof prisma.alertRule.create>[0]['data'] });
    res.status(201).json(rule);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create alert rule' });
  }
});

router.patch('/:id', authMiddleware, roleMiddleware('admin', 'director'), validateBody(updateAlertRuleSchema), async (req, res) => {
  try {
    const body = { ...(req.body as Record<string, unknown>) };
    if (body.notifyRoles) {
      body.notifyRoles = JSON.stringify(body.notifyRoles);
    }
    const rule = await prisma.alertRule.update({
      where: { id: req.params.id as string },
      data: body as Parameters<typeof prisma.alertRule.update>[0]['data'],
    });
    res.json(rule);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update alert rule' });
  }
});

router.delete('/:id', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    await prisma.alertRule.delete({ where: { id: req.params.id as string } });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete alert rule' });
  }
});

export default router;
