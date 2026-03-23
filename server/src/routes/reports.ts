import { Router } from 'express';
import prisma from '../prisma.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const tab = (req.query.tab as string) || 'alerts';
    let data: Record<string, unknown> = {};

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    if (tab === 'alerts') {
      const [byType, byLevel, byStatus, dailyTrend] = await Promise.all([
        prisma.alert.groupBy({ by: ['type'], _count: true }),
        prisma.alert.groupBy({ by: ['level'], _count: true }),
        prisma.alert.groupBy({ by: ['status'], _count: true }),
        prisma.$queryRaw<Array<{ date: Date; count: bigint }>>`
          SELECT DATE(created_at) AS date, COUNT(*)::bigint AS count
          FROM alerts
          WHERE created_at >= ${sevenDaysAgo}
          GROUP BY DATE(created_at)
          ORDER BY date ASC
        `,
      ]);
      data = {
        byType: byType.map((item: { type: string; _count: number }) => ({ type: item.type, count: item._count })),
        byLevel: byLevel.map((item: { level: string; _count: number }) => ({ level: item.level, count: item._count })),
        byStatus: byStatus.map((item: { status: string; _count: number }) => ({ status: item.status, count: item._count })),
        dailyTrend: dailyTrend.map((item: { date: Date; count: bigint }) => ({ date: item.date, count: Number(item.count) })),
      };
    } else if (tab === 'devices') {
      const onlineRateTrend = await prisma.$queryRaw<Array<{ date: Date; online_count: bigint; total_count: bigint }>>`
        SELECT DATE(updated_at) AS date,
               COUNT(*) FILTER (WHERE status = 'online')::bigint AS online_count,
               COUNT(*)::bigint AS total_count
        FROM devices
        WHERE updated_at >= ${sevenDaysAgo}
        GROUP BY DATE(updated_at)
        ORDER BY date ASC
      `;
      data = {
        onlineRateTrend: onlineRateTrend.map((item: { date: Date; online_count: bigint; total_count: bigint }) => ({
          date: item.date,
          onlineCount: Number(item.online_count),
          totalCount: Number(item.total_count),
          rate: Number(item.total_count) > 0 ? Number(item.online_count) / Number(item.total_count) : 0,
        })),
      };
    } else if (tab === 'elderly') {
      const [riskDistribution, ageDistribution] = await Promise.all([
        prisma.elderly.groupBy({ by: ['riskLevel'], _count: true }),
        prisma.elderly.groupBy({ by: ['age'], _count: true }),
      ]);
      const riskTrend = await prisma.$queryRaw<Array<{ date: Date; risk_level: string; count: bigint }>>`
        SELECT DATE(updated_at) AS date, risk_level, COUNT(*)::bigint AS count
        FROM elderly
        WHERE updated_at >= ${thirtyDaysAgo}
        GROUP BY DATE(updated_at), risk_level
        ORDER BY date ASC
      `;
      data = {
        riskDistribution: riskDistribution.map((item: { riskLevel: string; _count: number }) => ({ riskLevel: item.riskLevel, count: item._count })),
        ageDistribution: ageDistribution.map((item: { age: number; _count: number }) => ({ age: item.age, count: item._count })),
        riskTrend: riskTrend.map((item: { date: Date; risk_level: string; count: bigint }) => ({ date: item.date, riskLevel: item.risk_level, count: Number(item.count) })),
      };
    } else if (tab === 'falls') {
      const [byHour, weeklyTrend] = await Promise.all([
        prisma.$queryRaw<Array<{ hour: number; count: bigint }>>`
          SELECT EXTRACT(HOUR FROM created_at)::int AS hour, COUNT(*)::bigint AS count
          FROM fall_events
          WHERE created_at >= ${thirtyDaysAgo}
          GROUP BY EXTRACT(HOUR FROM created_at)
          ORDER BY hour ASC
        `,
        prisma.$queryRaw<Array<{ week: Date; count: bigint }>>`
          SELECT DATE_TRUNC('week', created_at) AS week, COUNT(*)::bigint AS count
          FROM fall_events
          WHERE created_at >= ${thirtyDaysAgo}
          GROUP BY DATE_TRUNC('week', created_at)
          ORDER BY week ASC
        `,
      ]);
      data = {
        byHour: byHour.map((item: { hour: number; count: bigint }) => ({ hour: item.hour, count: Number(item.count) })),
        weeklyTrend: weeklyTrend.map((item: { week: Date; count: bigint }) => ({ week: item.week, count: Number(item.count) })),
      };
    }

    const [totalAlerts, handledAlerts, falseAlarmFalls, totalFalls, avgResponse] = await Promise.all([
      prisma.alert.count(),
      prisma.alert.count({ where: { status: 'resolved' } }),
      prisma.fallEvent.count({ where: { isFalseAlarm: true } }),
      prisma.fallEvent.count(),
      prisma.$queryRaw<Array<{ avg_ms: number | null }>>`
        SELECT AVG(EXTRACT(EPOCH FROM (handled_at - created_at)) * 1000)::float AS avg_ms
        FROM alerts
        WHERE handled_at IS NOT NULL AND created_at >= ${thirtyDaysAgo}
      `,
    ]);

    const responseStats = {
      avgResponseTime: avgResponse[0]?.avg_ms ? Math.round(avgResponse[0].avg_ms) : 0,
      resolutionRate: totalAlerts > 0 ? handledAlerts / totalAlerts : 0,
      falseAlarmRate: totalFalls > 0 ? falseAlarmFalls / totalFalls : 0,
    };

    res.json({ tab, data, responseStats });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch report statistics' });
  }
});

export default router;
