import apiClient from './client';
import { Notification } from '../types';

export const notificationsApi = {
  getNotifications: async (cursor?: string): Promise<{
    notifications: Notification[];
    nextCursor: string | null;
    unreadCount: number;
  }> => {
    const res = await apiClient.get('/notifications', { params: { cursor } });
    return res.data.data;
  },

  markRead: async (ids?: string[]): Promise<void> => {
    await apiClient.put('/notifications/read', { ids });
  },
};
