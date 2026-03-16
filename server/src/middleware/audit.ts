import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma.js';

export function auditMiddleware(_modules: string[] = []) {
  return (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();

    const originalEnd = res.end;
    res.end = function (chunk?: unknown, encoding?: unknown, cb?: unknown) {
      const method = req.method;
      const path = req.path;
      const isWrite = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);

      if (isWrite && res.statusCode < 400) {
        const action = `${method}:${path}`;
        const mod = path.split('/')[2] || 'unknown';
        const paramsId = typeof req.params.id === 'string' ? req.params.id : null;
        const userAgent = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null;
        const remoteAddr = typeof req.ip === 'string' ? req.ip : (req.socket?.remoteAddress || null);

        prisma.auditLog.create({
          data: {
            id: crypto.randomUUID(),
            userId: req.user?.userId || null,
            userName: req.user?.name || null,
            userRole: req.user?.role || null,
            action,
            module: mod,
            targetId: paramsId,
            targetType: paramsId ? mod : null,
            detail: method === 'DELETE' ? '删除操作' : JSON.stringify(req.body).substring(0, 500),
            ip: remoteAddr,
            userAgent,
          },
        }).catch(() => {});
      }

      if (typeof encoding === 'function') {
        return originalEnd.call(this, chunk as Buffer, encoding as (() => void) | undefined);
      }
      return originalEnd.call(this, chunk as Buffer, encoding as BufferEncoding | undefined, cb as (() => void) | undefined);
    };

    next();
  };
}
