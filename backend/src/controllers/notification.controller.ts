import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export const getNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { cursor, limit = '20' } = req.query;
    const take = Math.min(parseInt(limit as string), 50);

    const notifications = await prisma.notification.findMany({
      where: {
        receiverId: userId,
        ...(cursor ? { createdAt: { lt: new Date(cursor as string) } } : {}),
      },
      include: {
        triggeredBy: { select: { id: true, username: true, name: true, avatar: true, isVerified: true } },
        post: { select: { id: true, mediaUrl: true, caption: true } },
        comment: { select: { id: true, content: true } },
      },
      orderBy: { createdAt: 'desc' },
      take,
    });

    const unreadCount = await prisma.notification.count({
      where: { receiverId: userId, isRead: false },
    });

    const nextCursor = notifications.length === take
      ? notifications[notifications.length - 1].createdAt.toISOString()
      : null;

    res.json({ success: true, data: { notifications, nextCursor, unreadCount } });
  } catch (err) {
    console.error('getNotifications error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const markNotificationsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { ids } = req.body; // array of notification IDs, or empty to mark all

    if (ids && Array.isArray(ids) && ids.length > 0) {
      await prisma.notification.updateMany({
        where: { id: { in: ids }, receiverId: userId },
        data: { isRead: true },
      });
    } else {
      await prisma.notification.updateMany({
        where: { receiverId: userId, isRead: false },
        data: { isRead: true },
      });
    }

    res.json({ success: true, message: 'Notifications marked as read' });
  } catch (err) {
    console.error('markNotificationsRead error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
