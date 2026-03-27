import { api } from './client';
import type { VitalSigns, TimeSeriesData } from '@/types';

export const vitalsApi = {
  getRealtime: () => api.get<Record<string, VitalSigns>>('/vitals/realtime'),
  getTrend: (elderlyId: string, range: string = '24h') =>
    api.get<TimeSeriesData[]>(`/vitals/${elderlyId}/trend`, { range }),
  create: (data: { elderlyId: string } & VitalSigns) => api.post('/vitals', data),
};
