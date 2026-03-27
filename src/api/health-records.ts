import { api } from './client';
import type { HealthRecord } from '@/types';

export const healthRecordsApi = {
  getList: (params?: { elderlyId?: string; type?: string }) =>
    api.get<HealthRecord[]>('/health-records', params),
  getById: (id: string) => api.get<HealthRecord>(`/health-records/${id}`),
};
