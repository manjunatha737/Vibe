import apiClient from './client';
import { Post } from '../types';

export const postsApi = {
  createPost: async (data: FormData): Promise<Post> => {
    const res = await apiClient.post('/posts', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  getFeed: async (cursor?: string): Promise<{ posts: Post[]; nextCursor: string | null }> => {
    const res = await apiClient.get('/posts/feed', { params: { cursor } });
    return res.data.data;
  },

  getExplore: async (cursor?: string): Promise<{ posts: Post[]; nextCursor: string | null }> => {
    const res = await apiClient.get('/posts/explore', { params: { cursor } });
    return res.data.data;
  },

  getPost: async (id: string): Promise<Post> => {
    const res = await apiClient.get(`/posts/${id}`);
    return res.data.data;
  },

  getUserPosts: async (username: string): Promise<Post[]> => {
    const res = await apiClient.get(`/posts/user/${username}`);
    return res.data.data;
  },

  reactToPost: async (id: string, emoji: string): Promise<{ reacted: boolean; emoji: string; count: number }> => {
    const res = await apiClient.post(`/posts/${id}/react`, { emoji });
    return res.data.data;
  },

  deletePost: async (id: string): Promise<void> => {
    await apiClient.delete(`/posts/${id}`);
  },

  addComment: async (postId: string, content: string, parentId?: string): Promise<any> => {
    const res = await apiClient.post(`/posts/${postId}/comments`, { content, parentId });
    return res.data.data;
  },

  getComments: async (postId: string): Promise<any[]> => {
    const res = await apiClient.get(`/posts/${postId}/comments`);
    return res.data.data;
  },

  deleteComment: async (commentId: string): Promise<void> => {
    await apiClient.delete(`/comments/${commentId}`);
  },
};
