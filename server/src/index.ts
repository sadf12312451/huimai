import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer } from 'http';
import rateLimit from 'express-rate-limit';
import logger from './services/logger.js';
import { initWebSocket } from './services/websocket.js';
import { startCronJobs } from './services/cron.js';
import { startDataSource } from './services/data-source.js';
import { auditMiddleware } from './middleware/audit.js';

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(','),
  credentials: true,
}));
app.use(express.json());

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: '请求过于频繁，请稍后再试' },
}));

app.use(auditMiddleware());

app.use((req, _res, next) => {
  logger.info(`${req.method} ${req.url}`, {
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  });
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const uploadsDir = path.resolve(process.cwd(), 'uploads');
app.use('/uploads', express.static(uploadsDir));

const dashboardRoutes = (await import('./routes/dashboard.js')).default;
const elderlyRoutes = (await import('./routes/elderly.js')).default;
const roomRoutes = (await import('./routes/rooms.js')).default;
const alertRoutes = (await import('./routes/alerts.js')).default;
const deviceRoutes = (await import('./routes/devices.js')).default;
const taskRoutes = (await import('./routes/tasks.js')).default;
const vitalRoutes = (await import('./routes/vitals.js')).default;
const fallEventRoutes = (await import('./routes/fall-events.js')).default;
const healthRecordRoutes = (await import('./routes/health-records.js')).default;
const notificationRoutes = (await import('./routes/notifications.js')).default;
const reportRoutes = (await import('./routes/reports.js')).default;
const userRoutes = (await import('./routes/users.js')).default;
const authRoutes = (await import('./routes/auth.js')).default;
const uploadRoutes = (await import('./routes/upload.js')).default;
const settingsRoutes = (await import('./routes/settings.js')).default;
const auditLogRoutes = (await import('./routes/audit-logs.js')).default;
const alertRuleRoutes = (await import('./routes/alert-rules.js')).default;
const shiftRoutes = (await import('./routes/shifts.js')).default;

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/elderly', elderlyRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/vitals', vitalRoutes);
app.use('/api/fall-events', fallEventRoutes);
app.use('/api/health-records', healthRecordRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/audit-logs', auditLogRoutes);
app.use('/api/alert-rules', alertRuleRoutes);
app.use('/api/shifts', shiftRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({ error: '服务器内部错误' });
});

initWebSocket(httpServer);
startCronJobs();

httpServer.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`WebSocket server initialized`);
  logger.info(`Cron jobs started`);

  // 根据 DATA_SOURCE 环境变量启动对应数据源管道
  // hardware: 等待 ESP32 网关 POST /api/vitals/ingest
  // mock:     启动 Mock 数据生成器（开发/演示默认）
  // replay:   回放 vital_sign_raw 中过去 24h 真实数据
  void startDataSource().catch((err) => {
    logger.error('Failed to start data source', {
      error: err instanceof Error ? err.message : String(err),
    });
  });
});
