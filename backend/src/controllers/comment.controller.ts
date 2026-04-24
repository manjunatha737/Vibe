import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { emitToUser } from '../utils/socket';

const prisma = new PrismaClient();

export const addComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const authorId = req.user!.userId;
    const { postId } = req.params;
    const { content, parentId } = req.body;

    if (!content || content.trim().length === 0) {
      res.status(400).json({ success: false, message: 'Comment content required' });
      return;
    }

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        postId,
        authorId,
        parentId: parentId || null,
      },
      include: {
        author: { select: { id: true, name: true, username: true, avatar: true, isVerified: true } },
        _count: { select: { replies: true } },
      },
    });

    // Notify post author
    if (post.authorId !== authorId) {
      await prisma.notification.create({
        data: {
          type: parentId ? 'reply' : 'comment',
          receiverId: post.authorId,
          triggeredById: authorId,
          postId,
          commentId: comment.id,
        },
      });
      emitToUser(post.authorId, 'notification:new', { type: 'comment', postId, commentId: comment.id });
    }

    res.status(201).json({ success: true, data: comment });
  } catch (err) {
    console.error('addComment error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getComments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { postId } = req.params;

    const comments = await prisma.comment.findMany({
      where: { postId, parentId: null },
      include: {
        author: { select: { id: true, name: true, username: true, avatar: true, isVerified: true } },
        replies: {
          include: {
            author: { select: { id: true, name: true, username: true, avatar: true, isVerified: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
        _count: { select: { replies: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    res.json({ success: true, data: comments });
  } catch (err) {
    console.error('getComments error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const comment = await prisma.comment.findUnique({ where: { id } });
    if (!comment) {
      res.status(404).json({ success: false, message: 'Comment not found' });
      return;
    }
    if (comment.authorId !== userId) {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    await prisma.comment.delete({ where: { id } });
    res.json({ success: true, message: 'Comment deleted' });
  } catch (err) {
    console.error('deleteComment error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const replyComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const authorId = req.user!.userId;
    const { postId } = req.params;
    const { content, parentId } = req.body;

    if (!content || !parentId) {
      res.status(400).json({ success: false, message: 'Content and parentId required' });
      return;
    }

    const comment = await prisma.comment.create({
      data: { content, postId, authorId, parentId },
      include: {
        author: { select: { id: true, name: true, username: true, avatar: true } },
      },
    });

    res.status(201).json({ success: true, data: comment });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
