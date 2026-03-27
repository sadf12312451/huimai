import { api } from './client';
import type { Alert } from '@/types';

export const alertsApi = {
  getList: (params?: { status?: string; type?: string; level?: string; page?: number; pageSize?: number }) =>
    api.get<{ data: Alert[]; total: number }>('/alerts', params),
  getById: (id: string) => api.get<Alert>(`/alerts/${id}`),
  update: (id: string, data: Partial<Pick<Alert, 'status' | 'handledBy' | 'handleNote'>>) =>
    api.patch<Alert>(`/alerts/${id}`, data),
};
