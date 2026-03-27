import { api } from './client';
import type { Elderly, VitalSigns } from '@/types';

export const elderlyApi = {
  getList: (params?: { page?: number; pageSize?: number; status?: string; riskLevel?: string; search?: string }) =>
    api.get<{ data: Elderly[]; total: number }>('/elderly', params),
  getById: (id: string) => api.get<Elderly>(`/elderly/${id}`),
  create: (data: Partial<Elderly>) => api.post<Elderly>('/elderly', data),
  update: (id: string, data: Partial<Elderly>) => api.patch<Elderly>(`/elderly/${id}`, data),
  getVitals: (id: string) => api.get<VitalSigns>(`/elderly/${id}/vitals`),
};
