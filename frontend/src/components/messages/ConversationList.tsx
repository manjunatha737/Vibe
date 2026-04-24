import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Conversation } from '../../types';
import { Avatar } from '../ui/Avatar';
import { useAuthStore } from '../../store/authStore';
import { formatDistanceToNow } from 'date-fns';

interface ConversationListProps {
  conversations: Conversation[];
}

export const ConversationList: React.FC<ConversationListProps> = ({ conversations }) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center">
          <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <p className="text-gray-500 text-sm">No messages yet</p>
        <p className="text-gray-600 text-xs">Start a conversation from someone's profile</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-800/50">
      {conversations.map((conv) => {
        const other = conv.users.find((cu) => cu.user.id !== user?.id)?.user;
        const displayName = conv.isGroup ? conv.name : other?.name;
        const displayAvatar = conv.isGroup ? undefined : other?.avatar;
        const lastMsg = conv.lastMessage;

        return (
          <button
            key={conv.id}
            onClick={() => navigate(`/messages/${conv.id}`)}
            className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-900/50 transition-colors text-left"
          >
            <Avatar
              src={displayAvatar}
              name={displayName || 'Unknown'}
              size="md"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-sm text-white truncate">{displayName}</p>
                {lastMsg && (
                  <span className="text-xs text-gray-500 shrink-0">
                    {formatDistanceToNow(new Date(lastMsg.createdAt), { addSuffix: false })}
                  </span>
                )}
              </div>
              {lastMsg && (
                <p className="text-xs text-gray-500 truncate mt-0.5">
                  {lastMsg.sender.id === user?.id ? 'You: ' : ''}
                  {lastMsg.mediaUrl ? '📷 Media' : lastMsg.content}
                </p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};
