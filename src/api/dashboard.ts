import { api } from './client';
import type { DashboardMetrics, RiskDistribution, DeviceStats } from '@/types';

export const dashboardApi = {
  getMetrics: () => api.get<DashboardMetrics>('/dashboard/metrics'),
  getRiskDistribution: () => api.get<RiskDistribution>('/dashboard/risk-distribution'),
  getDeviceStats: () => api.get<DeviceStats>('/dashboard/device-stats'),
};
