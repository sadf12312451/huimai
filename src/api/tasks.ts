import { api } from './client';
import type { CareTask } from '@/types';

export const tasksApi = {
  getList: (params?: { status?: string; type?: string; priority?: string; assignedTo?: string }) =>
    api.get<CareTask[]>('/tasks', params),
  getById: (id: string) => api.get<CareTask>(`/tasks/${id}`),
  create: (data: Partial<CareTask>) => api.post<CareTask>('/tasks', data),
  update: (id: string, data: Partial<Pick<CareTask, 'status' | 'completedAt'>>) =>
    api.patch<CareTask>(`/tasks/${id}`, data),
};
