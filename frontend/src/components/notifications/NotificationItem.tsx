import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Notification } from '../../types';
import { Avatar } from '../ui/Avatar';
import { formatDistanceToNow } from 'date-fns';

interface NotificationItemProps {
  notification: Notification;
}

const typeText: Record<string, string> = {
  like: 'reacted to your post',
  comment: 'commented on your post',
  follow: 'started following you',
  mention: 'mentioned you',
  reply: 'replied to your comment',
  tip: 'sent you a tip',
};

const typeEmoji: Record<string, string> = {
  like: '❤️',
  comment: '💬',
  follow: '👤',
  mention: '@',
  reply: '↩️',
  tip: '💸',
};

export const NotificationItem: React.FC<NotificationItemProps> = ({ notification }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (notification.post) {
      navigate(`/post/${notification.post.id}`);
    } else if (notification.type === 'follow') {
      navigate(`/@${notification.triggeredBy.username}`);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-900/50 transition-colors text-left ${
        !notification.isRead ? 'bg-purple-500/5' : ''
      }`}
    >
      <div className="relative shrink-0">
        <Avatar
          src={notification.triggeredBy.avatar}
          name={notification.triggeredBy.name}
          size="md"
          onClick={() => navigate(`/@${notification.triggeredBy.username}`)}
        />
        <span className="absolute -bottom-1 -right-1 text-sm leading-none">
          {typeEmoji[notification.type]}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-200 leading-snug">
          <span className="font-semibold text-white">{notification.triggeredBy.username}</span>
          {' '}
          {typeText[notification.type]}
        </p>
        <p className="text-xs text-gray-500 mt-0.5">
          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
        </p>
      </div>

      {notification.post?.mediaUrl && (
        <img
          src={notification.post.mediaUrl}
          alt="post"
          className="w-10 h-10 rounded-lg object-cover shrink-0"
        />
      )}

      {!notification.isRead && (
        <div className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
      )}
    </button>
  );
};
