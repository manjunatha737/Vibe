import apiClient from './client';
import { AuthData } from '../types';

export const authApi = {
  register: async (data: {
    name: string;
    username: string;
    email?: string;
    phone?: string;
    password: string;
  }): Promise<AuthData> => {
    const res = await apiClient.post('/auth/register', data);
    return res.data.data;
  },

  login: async (identifier: string, password: string): Promise<AuthData> => {
    const res = await apiClient.post('/auth/login', { identifier, password });
    return res.data.data;
  },

  refresh: async (refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> => {
    const res = await apiClient.post('/auth/refresh', { refreshToken });
    return res.data.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },
};
