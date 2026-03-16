import { z } from 'zod';

export const loginSchema = z.object({
  phone: z.string().min(1, '手机号不能为空'),
  password: z.string().min(1, '密码不能为空'),
});

export const createElderlySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, '姓名不能为空'),
  age: z.number().int().min(1).max(150),
  gender: z.enum(['male', 'female']),
  roomId: z.string().min(1, '房间ID不能为空'),
  careLevel: z.number().int().min(1).max(5),
  riskLevel: z.enum(['normal', 'low', 'medium', 'high', 'critical']).default('normal'),
  isNightMonitor: z.boolean().default(false),
  isAlone: z.boolean().default(false),
  avatar: z.string().optional(),
});

export const updateElderlySchema = z.object({
  name: z.string().min(1).optional(),
  age: z.number().int().min(1).max(150).optional(),
  gender: z.enum(['male', 'female']).optional(),
  roomId: z.string().min(1).optional(),
  careLevel: z.number().int().min(1).max(5).optional(),
  riskLevel: z.enum(['normal', 'low', 'medium', 'high', 'critical']).optional(),
  currentStatus: z.string().optional(),
  isNightMonitor: z.boolean().optional(),
  isAlone: z.boolean().optional(),
  avatar: z.string().optional(),
});

export const createRoomSchema = z.object({
  id: z.string().optional(),
  buildingId: z.string().min(1),
  floorId: z.string().min(1),
  roomNumber: z.string().min(1),
  type: z.enum(['single', 'double', 'suite', 'icu']),
  capacity: z.number().int().min(1),
});

export const updateRoomSchema = z.object({
  roomNumber: z.string().optional(),
  type: z.enum(['single', 'double', 'suite', 'icu']).optional(),
  capacity: z.number().int().min(1).optional(),
  status: z.enum(['normal', 'maintenance', 'alert', 'offline']).optional(),
});

export const createDeviceSchema = z.object({
  id: z.string().optional(),
  type: z.enum(['radar', 'bracelet', 'camera', 'sensor']),
  name: z.string().min(1),
  roomId: z.string().optional(),
  elderlyId: z.string().optional(),
  firmwareVersion: z.string().default('1.0.0'),
});

export const updateDeviceSchema = z.object({
  name: z.string().optional(),
  status: z.enum(['online', 'offline', 'alert']).optional(),
  batteryLevel: z.number().int().min(0).max(100).optional(),
  signalStrength: z.number().int().min(0).max(100).optional(),
  roomId: z.string().nullable().optional(),
  elderlyId: z.string().nullable().optional(),
});

export const createTaskSchema = z.object({
  type: z.string().min(1),
  title: z.string().min(1),
  description: z.string().default(''),
  assignedTo: z.string().min(1),
  elderlyId: z.string().optional(),
  roomNumber: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  deadline: z.string().optional(),
});

export const updateTaskSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed', 'cancelled']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  assignedTo: z.string().optional(),
  description: z.string().optional(),
  deadline: z.string().optional(),
});

export const handleAlertSchema = z.object({
  status: z.enum(['processing', 'resolved', 'false_alarm']).optional(),
  handleNote: z.string().optional(),
});

export const createUserSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  role: z.enum(['admin', 'director', 'caregiver', 'maintenance', 'family']),
  phone: z.string().min(1),
  password: z.string().min(6, '密码至少6位'),
  avatar: z.string().optional(),
  permissions: z.array(z.string()).default([]),
});

export const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  role: z.enum(['admin', 'director', 'caregiver', 'maintenance', 'family']).optional(),
  phone: z.string().min(1).optional(),
  status: z.enum(['active', 'disabled']).optional(),
  avatar: z.string().optional(),
  permissions: z.array(z.string()).optional(),
});

export const createAlertRuleSchema = z.object({
  name: z.string().min(1),
  type: z.string().min(1),
  conditionField: z.string().min(1),
  operator: z.enum(['gt', 'lt', 'eq', 'gte', 'lte']),
  threshold: z.number(),
  duration: z.number().int().default(60),
  level: z.enum(['low', 'medium', 'high', 'critical']),
  notifyRoles: z.array(z.string()).default([]),
});

export const updateAlertRuleSchema = z.object({
  name: z.string().optional(),
  enabled: z.boolean().optional(),
  threshold: z.number().optional(),
  duration: z.number().int().optional(),
  level: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  notifyRoles: z.array(z.string()).optional(),
});

export const createShiftSchema = z.object({
  userId: z.string().min(1),
  date: z.string(),
  shiftType: z.enum(['morning', 'afternoon', 'night']),
  startTime: z.string(),
  endTime: z.string(),
  note: z.string().optional(),
});

export const updateSettingSchema = z.object({
  value: z.string(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export function validateBody<T>(schema: z.ZodType<T>) {
  return (req: { body: unknown }, res: { status: (code: number) => { json: (data: unknown) => void } }, next: () => void) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: '参数校验失败',
        details: result.error.issues.map(e => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
      return;
    }
    (req as any).body = result.data;
    next();
  };
}
