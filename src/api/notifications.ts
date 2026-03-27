import { api } from './client';

export interface NotificationMessage {
  id: string;
  type: 'alert' | 'health' | 'task' | 'device' | 'system';
  subtype: string;
  title: string;
  summary: string;
  content: string;
  timestamp: string;
  read: boolean;
  starred: boolean;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  source: string;
  relatedId?: string;
  relatedType?: 'elderly' | 'room' | 'device' | 'alert' | 'task';
  relatedName?: string;
  timeline?: { time: string; event: string }[];
}

export const notificationsApi = {
  getList: (params?: { type?: string; isRead?: boolean; isStarred?: boolean; timeFilter?: string; page?: number; pageSize?: number }) =>
    api.get<{ data: NotificationMessage[]; total: number }>('/notifications', params),
  update: (id: string, data: { isRead?: boolean; isStarred?: boolean }) =>
    api.patch<NotificationMessage>(`/notifications/${id}`, data),
  markAllRead: () => api.patch('/notifications', { action: 'markAllRead' }),
};
