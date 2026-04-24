import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export const addReaction = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { postId } = req.params;
    const { emoji } = req.body;

    const validEmojis = ['❤️', '😂', '😮', '😢', '😡', '👏'];
    if (!emoji || !validEmojis.includes(emoji)) {
      res.status(400).json({ success: false, message: 'Invalid emoji' });
      return;
    }

    const existing = await prisma.reaction.findUnique({
      where: { postId_userId: { postId, userId } },
    });

    if (existing) {
      if (existing.emoji === emoji) {
        await prisma.reaction.delete({ where: { id: existing.id } });
        res.json({ success: true, data: { reacted: false } });
        return;
      }
      await prisma.reaction.update({ where: { id: existing.id }, data: { emoji } });
    } else {
      await prisma.reaction.create({ data: { postId, userId, emoji } });
    }

    const count = await prisma.reaction.count({ where: { postId } });
    res.json({ success: true, data: { reacted: true, emoji, count } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getReactions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { postId } = req.params;

    const reactions = await prisma.reaction.findMany({
      where: { postId },
      include: {
        user: { select: { id: true, username: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const grouped = reactions.reduce((acc: Record<string, any[]>, r) => {
      if (!acc[r.emoji]) acc[r.emoji] = [];
      acc[r.emoji].push(r.user);
      return acc;
    }, {});

    res.json({ success: true, data: { reactions: grouped, total: reactions.length } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
