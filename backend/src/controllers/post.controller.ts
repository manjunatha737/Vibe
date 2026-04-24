import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { emitToUser } from '../utils/socket';

const prisma = new PrismaClient();

const postInclude = (viewerId?: string) => ({
  author: {
    select: {
      id: true, name: true, username: true, avatar: true, isVerified: true,
    },
  },
  reactions: viewerId
    ? { where: { userId: viewerId }, select: { emoji: true } }
    : false,
  _count: { select: { comments: true, reactions: true } },
});

export const createPost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const authorId = req.user!.userId;
    const { caption, location } = req.body;
    const mediaFile = req.file;

    const post = await prisma.post.create({
      data: {
        caption: caption || null,
        location: location || null,
        mediaUrl: mediaFile ? `/uploads/${mediaFile.filename}` : null,
        mediaType: mediaFile
          ? (mediaFile.mimetype.startsWith('video') ? 'video' : 'image')
          : null,
        authorId,
      },
      include: postInclude(authorId) as any,
    });

    res.status(201).json({ success: true, data: post });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getFeed = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { cursor, limit = '20' } = req.query;
    const take = Math.min(parseInt(limit as string), 50);

    const following = await prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });
    const followingIds = following.map(f => f.followingId);
    followingIds.push(userId);

    const posts = await prisma.post.findMany({
      where: {
        authorId: { in: followingIds },
        isArchived: false,
        ...(cursor ? { createdAt: { lt: new Date(cursor as string) } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take,
      include: postInclude(userId) as any,
    });

    const nextCursor = posts.length === take
      ? posts[posts.length - 1].createdAt.toISOString()
      : null;

    res.json({ success: true, data: { posts, nextCursor } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getExplore = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const viewerId = req.user?.userId;
    const { cursor, limit = '20' } = req.query;
    const take = Math.min(parseInt(limit as string), 50);

    let excludeIds: string[] = [];
    if (viewerId) {
      const following = await prisma.follow.findMany({
        where: { followerId: viewerId },
        select: { followingId: true },
      });
      excludeIds = following.map(f => f.followingId);
      excludeIds.push(viewerId);
    }

    const posts = await prisma.post.findMany({
      where: {
        isArchived: false,
        authorId: excludeIds.length ? { notIn: excludeIds } : undefined,
        ...(cursor ? { createdAt: { lt: new Date(cursor as string) } } : {}),
      },
      orderBy: [{ reactions: { _count: 'desc' } }, { createdAt: 'desc' }],
      take,
      include: postInclude(viewerId) as any,
    });

    const nextCursor = posts.length === take
      ? posts[posts.length - 1].createdAt.toISOString()
      : null;

    res.json({ success: true, data: { posts, nextCursor } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getPost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const viewerId = req.user?.userId;

    const post = await prisma.post.findUnique({
      where: { id },
      include: postInclude(viewerId) as any,
    });

    if (!post || post.isArchived) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    res.json({ success: true, data: post });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getUserPosts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { username } = req.params;
    const viewerId = req.user?.userId;

    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const posts = await prisma.post.findMany({
      where: { authorId: user.id, isArchived: false },
      orderBy: { createdAt: 'desc' },
      include: postInclude(viewerId) as any,
    });

    res.json({ success: true, data: posts });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const reactToPost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { id: postId } = req.params;
    const { emoji } = req.body;

    const validEmojis = ['❤️', '😂', '😮', '😢', '😡', '👏'];
    if (!emoji || !validEmojis.includes(emoji)) {
      res.status(400).json({ success: false, message: 'Invalid emoji' });
      return;
    }

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const existing = await prisma.reaction.findUnique({
      where: { postId_userId: { postId, userId } },
    });

    if (existing) {
      if (existing.emoji === emoji) {
        // Toggle off
        await prisma.reaction.delete({ where: { id: existing.id } });
        res.json({ success: true, data: { reacted: false } });
        return;
      }
      // Update emoji
      await prisma.reaction.update({ where: { id: existing.id }, data: { emoji } });
    } else {
      await prisma.reaction.create({ data: { postId, userId, emoji } });

      // Notify post author
      if (post.authorId !== userId) {
        await prisma.notification.create({
          data: {
            type: 'like',
            receiverId: post.authorId,
            triggeredById: userId,
            postId,
          },
        });
        emitToUser(post.authorId, 'notification:new', { type: 'like', postId });
      }
    }

    const count = await prisma.reaction.count({ where: { postId } });
    res.json({ success: true, data: { reacted: true, emoji, count } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deletePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }
    if (post.authorId !== userId) {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    await prisma.post.delete({ where: { id } });
    res.json({ success: true, message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
