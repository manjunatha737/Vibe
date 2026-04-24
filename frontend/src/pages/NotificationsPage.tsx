import React, { useState, useEffect } from 'react';
import { Notification } from '../types';
import { notificationsApi } from '../api/notifications';
import { NotificationItem } from '../components/notifications/NotificationItem';
import { TopBar } from '../components/layout/TopBar';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    notificationsApi.getNotifications()
      .then(({ notifications: notifs }) => {
        setNotifications(notifs);
        notificationsApi.markRead().catch(() => {});
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <TopBar title="Notifications" showBack />
      {isLoading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center text-2xl">🔔</div>
          <p className="text-gray-500 text-sm">No notifications yet</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-800/50">
          {notifications.map((n) => (
            <NotificationItem key={n.id} notification={n} />
          ))}
        </div>
      )}
    </div>
  );
};
