import { api } from './client';
import type { Room, Building } from '@/types';

export const roomsApi = {
  getList: (params?: { buildingId?: string; floorId?: string; status?: string; search?: string }) =>
    api.get<Room[]>('/rooms', params),
  getById: (id: string) => api.get<Room>(`/rooms/${id}`),
  getBuildings: () => api.get<Building[]>('/rooms/buildings'),
};
