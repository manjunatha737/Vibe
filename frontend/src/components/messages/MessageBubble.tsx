import React from 'react';
import { Message } from '../../types';
import { formatDistanceToNow } from 'date-fns';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  showAvatar?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isOwn }) => {
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-1`}>
      <div className={`max-w-[75%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        {message.mediaUrl && (
          <div className={`rounded-2xl overflow-hidden ${isOwn ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}>
            {message.mediaType === 'video' ? (
              <video src={message.mediaUrl} controls className="max-w-full max-h-48 object-cover" />
            ) : (
              <img src={message.mediaUrl} alt="media" className="max-w-full max-h-48 object-cover" />
            )}
          </div>
        )}
        {message.content && (
          <div
            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
              isOwn
                ? 'text-white rounded-tr-sm'
                : 'bg-gray-800 text-gray-100 rounded-tl-sm'
            }`}
            style={isOwn ? { background: 'linear-gradient(135deg, #7C3AED, #EC4899)' } : undefined}
          >
            {message.content}
          </div>
        )}
        <span className="text-xs text-gray-600 px-1">
          {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
        </span>
      </div>
    </div>
  );
};
