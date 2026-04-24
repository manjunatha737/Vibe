import apiClient from './client';
import { StoryGroup } from '../types';

export const storiesApi = {
  createStory: async (data: FormData): Promise<any> => {
    const res = await apiClient.post('/stories', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  getStories: async (): Promise<StoryGroup[]> => {
    const res = await apiClient.get('/stories');
    return res.data.data;
  },

  viewStory: async (storyId: string): Promise<void> => {
    await apiClient.post(`/stories/${storyId}/view`);
  },

  deleteStory: async (storyId: string): Promise<void> => {
    await apiClient.delete(`/stories/${storyId}`);
  },
};
