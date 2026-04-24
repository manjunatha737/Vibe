import apiClient from './client';
import { User } from '../types';

export const usersApi = {
  getProfile: async (username: string): Promise<User> => {
    const res = await apiClient.get(`/users/${username}`);
    return res.data.data;
  },

  updateProfile: async (data: FormData): Promise<User> => {
    const res = await apiClient.put('/users/me', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  followUser: async (username: string): Promise<void> => {
    await apiClient.post(`/users/${username}/follow`);
  },

  unfollowUser: async (username: string): Promise<void> => {
    await apiClient.delete(`/users/${username}/follow`);
  },

  getFollowers: async (username: string): Promise<User[]> => {
    const res = await apiClient.get(`/users/${username}/followers`);
    return res.data.data;
  },

  getFollowing: async (username: string): Promise<User[]> => {
    const res = await apiClient.get(`/users/${username}/following`);
    return res.data.data;
  },

  searchUsers: async (q: string): Promise<User[]> => {
    const res = await apiClient.get('/users/search', { params: { q } });
    return res.data.data;
  },

  getSuggestedUsers: async (): Promise<User[]> => {
    const res = await apiClient.get('/users/suggested');
    return res.data.data;
  },
};
