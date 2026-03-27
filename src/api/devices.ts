import { api } from './client';
import type { Device } from '@/types';

export const devicesApi = {
  getList: (params?: { type?: string; status?: string; roomId?: string }) =>
    api.get<Device[]>('/devices', params),
  getById: (id: string) => api.get<Device>(`/devices/${id}`),
  update: (id: string, data: Partial<Pick<Device, 'status' | 'batteryLevel' | 'signalStrength'>>) =>
    api.patch<Device>(`/devices/${id}`, data),
};
