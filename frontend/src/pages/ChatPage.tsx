import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Conversation } from '../types';
import { messagesApi } from '../api/messages';
import { ChatWindow } from '../components/messages/ChatWindow';
import { Avatar } from '../components/ui/Avatar';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { useAuthStore } from '../store/authStore';

export const ChatPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    messagesApi.getConversations()
      .then((convs) => {
        const conv = convs.find((c) => c.id === id);
        if (conv) setConversation(conv);
        else navigate('/messages', { replace: true });
      })
      .finally(() => setIsLoading(false));
  }, [id, navigate]);

  if (isLoading) {
    return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  }

  if (!conversation) return null;

  const otherUser = conversation.users.find((cu) => cu.user.id !== user?.id)?.user;
  const title = conversation.isGroup ? conversation.name : otherUser?.name;

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-gray-950/95 backdrop-blur-md border-b border-gray-800/50">
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            onClick={() => navigate('/messages')}
            className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-800 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          {otherUser && (
            <Avatar
              src={otherUser.avatar}
              name={otherUser.name}
              size="sm"
              onClick={() => navigate(`/@${otherUser.username}`)}
            />
          )}
          <div
            className="flex-1 cursor-pointer"
            onClick={() => otherUser && navigate(`/@${otherUser.username}`)}
          >
            <p className="font-semibold text-sm text-white">{title}</p>
            {otherUser && <p className="text-xs text-gray-500">@{otherUser.username}</p>}
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-hidden">
        <ChatWindow conversation={conversation} />
      </div>
    </div>
  );
};
