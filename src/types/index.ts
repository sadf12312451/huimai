// 系统核心类型定义

// 风险等级
export type RiskLevel = 'normal' | 'low' | 'medium' | 'high' | 'critical';

// 告警状态
export type AlertStatus = 'pending' | 'processing' | 'resolved';

// 告警类型
export type AlertType = 
  | 'fall' 
  | 'heart_rate_high' 
  | 'heart_rate_low' 
  | 'breath_abnormal' 
  | 'breath_pause' 
  | 'static_long' 
  | 'device_offline'
  | 'heartbeat_abnormal'
  | 'leave_bed'
  | 'sos';

// 设备类型
export type DeviceType = 'radar' | 'bracelet' | 'camera';

// 设备状态
export type DeviceStatus = 'online' | 'offline' | 'low_battery' | 'error';

// 老人信息
export interface Elderly {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female';
  roomId: string;
  roomNumber: string;
  careLevel: 1 | 2 | 3 | 4 | 5;
  riskLevel: RiskLevel;
  medicalHistory: string[];
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
  currentStatus: 'normal' | 'sleeping' | 'active' | 'abnormal' | 'offline';
  lastUpdateTime: string;
  isNightMonitor: boolean;
  isAlone: boolean;
  avatar?: string;
}

// 生命体征数据
export interface VitalSigns {
  heartRate: number;
  heartRateStatus: 'normal' | 'high' | 'low';
  breathRate: number;
  breathStatus: 'normal' | 'abnormal' | 'pause';
  heartbeatRhythm: 'normal' | 'abnormal';
  bodyMovement: number;
  timestamp: string;
}

// 房间信息
export interface Room {
  id: string;
  buildingId: string;
  floorId: string;
  roomNumber: string;
  type: 'single' | 'double' | 'multi';
  capacity: number;
  occupiedCount: number;
  detectedCount: number;
  status: RiskLevel | 'offline' | 'empty';
  elderlyIds: string[];
  devices: {
    radar?: Device;
    camera?: Device;
    bracelets: Device[];
  };
  hasFall: boolean;
  hasAbnormalVital: boolean;
  hasOfflineDevice: boolean;
  lastAlertTime?: string;
}

// 设备信息
export interface Device {
  id: string;
  type: DeviceType;
  name: string;
  status: DeviceStatus;
  batteryLevel?: number;
  signalStrength?: number;
  roomId?: string;
  elderlyId?: string;
  lastOnlineTime: string;
  firmwareVersion: string;
}

// 告警事件
export interface Alert {
  id: string;
  type: AlertType;
  level: RiskLevel;
  status: AlertStatus;
  roomId: string;
  roomNumber: string;
  elderlyId: string;
  elderlyName: string;
  message: string;
  timestamp: string;
  handledBy?: string;
  handledTime?: string;
  handleNote?: string;
  videoUrl?: string;
  confidence?: number;
}

// 跌倒事件
export interface FallEvent {
  id: string;
  alertId: string;
  roomId: string;
  roomNumber: string;
  elderlyId: string;
  elderlyName: string;
  timestamp: string;
  confidence: number;
  status: AlertStatus;
  duration?: number;
  isFalseAlarm: boolean;
}

// 疾病风险
export interface DiseaseRisk {
  type: 'heart_attack' | 'stroke' | 'respiratory_failure' | 'fall_complication';
  name: string;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  trend: 'up' | 'down' | 'stable';
}

// 护理任务
export interface CareTask {
  id: string;
  type: 'routine' | 'alert' | 'medication' | 'check';
  title: string;
  description: string;
  assignedTo: string;
  elderlyId?: string;
  elderlyName?: string;
  roomNumber?: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  deadline?: string;
  completedAt?: string;
}

// 楼栋信息
export interface Building {
  id: string;
  name: string;
  floors: Floor[];
}

// 楼层信息
export interface Floor {
  id: string;
  name: string;
  buildingId: string;
  roomCount: number;
  alertCount: number;
  elderlyCount: number;
}

// 顶部指标
export interface DashboardMetrics {
  totalElderly: number;
  onlineMonitoring: number;
  onlineRadar: number;
  totalRadar: number;
  onlineBracelet: number;
  totalBracelet: number;
  currentAlerts: number;
  todayFallAlerts: number;
  todayHighRiskAlerts: number;
  todayResolvedEvents: number;
  nightMonitorCount: number;
  emptyRooms: number;
  occupiedRooms: number;
}

// 风险分布
export interface RiskDistribution {
  normal: number;
  low: number;
  medium: number;
  high: number;
  critical: number;
  aloneMonitor: number;
}

// 设备统计
export interface DeviceStats {
  radarOnlineRate: number;
  braceletOnlineRate: number;
  cameraOnlineRate: number;
  lowBatteryCount: number;
  offlineRooms: number;
  dataDelayCount: number;
}

// 时间序列数据
export interface TimeSeriesData {
  timestamp: string;
  value: number;
  label?: string;
}

// 行为识别结果
export interface BehaviorRecognition {
  type: 'fall' | 'static' | 'wander' | 'leave_bed' | 'normal';
  confidence: number;
  timestamp: string;
  duration?: number;
}

// 视频记录
export interface VideoRecord {
  id: string;
  roomId: string;
  roomNumber: string;
  startTime: string;
  endTime?: string;
  type: 'live' | 'record';
  url: string;
  alertId?: string;
}

// 用户角色
export type UserRole = 'admin' | 'director' | 'caregiver' | 'maintenance' | 'family';

// 用户信息
export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar?: string;
  phone: string;
  permissions: string[];
}

// 健康档案
export interface HealthRecord {
  id: string;
  elderlyId: string;
  date: string;
  type: 'daily' | 'weekly' | 'monthly';
  vitalSigns: {
    avgHeartRate: number;
    maxHeartRate: number;
    minHeartRate: number;
    avgBreathRate: number;
    abnormalEvents: number;
  };
  alerts: Alert[];
  summary: string;
  createdBy: string;
}
