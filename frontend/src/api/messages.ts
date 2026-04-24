import apiClient from './client';
import { Conversation, Message } from '../types';

export const messagesApi = {
  createConversation: async (participantId: string): Promise<Conversation> => {
    const res = await apiClient.post('/conversations', { participantId });
    return res.data.data;
  },

  getConversations: async (): Promise<Conversation[]> => {
    const res = await apiClient.get('/conversations');
    return res.data.data;
  },

  getMessages: async (
    conversationId: string,
    cursor?: string
  ): Promise<{ messages: Message[]; nextCursor: string | null }> => {
    const res = await apiClient.get(`/conversations/${conversationId}/messages`, {
      params: { cursor },
    });
    return res.data.data;
  },

  sendMessage: async (conversationId: string, content: string, media?: File): Promise<Message> => {
    const formData = new FormData();
    if (content) formData.append('content', content);
    if (media) formData.append('media', media);

    const res = await apiClient.post(`/conversations/${conversationId}/messages`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },
};
