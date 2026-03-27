import { api } from './client';

export const reportsApi = {
  getStats: (tab: string = 'alerts') => api.get('/reports', { tab }),
};
