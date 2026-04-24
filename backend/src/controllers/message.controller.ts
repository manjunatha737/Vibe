import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { emitToConversation } from '../utils/socket';

const prisma = new PrismaClient();

export const createConversation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { participantId, name, isGroup } = req.body;

    if (!participantId && !isGroup) {
      res.status(400).json({ success: false, message: 'Participant required' });
      return;
    }

    // Check if direct conversation already exists
    if (!isGroup && participantId) {
      const existing = await prisma.conversation.findFirst({
        where: {
          isGroup: false,
          users: {
            every: { userId: { in: [userId, participantId] } },
          },
        },
        include: {
          users: {
            include: {
              user: { select: { id: true, username: true, name: true, avatar: true, isVerified: true } },
            },
          },
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      });

      if (existing) {
        res.json({ success: true, data: existing });
        return;
      }
    }

    const conversation = await prisma.conversation.create({
      data: {
        name: name || null,
        isGroup: isGroup || false,
        users: {
          create: [
            { userId },
            ...(participantId ? [{ userId: participantId }] : []),
          ],
        },
      },
      include: {
        users: {
          include: {
            user: { select: { id: true, username: true, name: true, avatar: true, isVerified: true } },
          },
        },
      },
    });

    res.status(201).json({ success: true, data: conversation });
  } catch (err) {
    console.error('createConversation error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getConversations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;

    const conversations = await prisma.conversation.findMany({
      where: {
        users: { some: { userId } },
      },
      include: {
        users: {
          include: {
            user: { select: { id: true, username: true, name: true, avatar: true, isVerified: true } },
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            sender: { select: { id: true, username: true, name: true } },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const result = conversations.map((conv) => ({
      ...conv,
      lastMessage: conv.messages[0] || null,
      messages: undefined,
    }));

    res.json({ success: true, data: result });
  } catch (err) {
    console.error('getConversations error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getMessages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { id: conversationId } = req.params;
    const { cursor, limit = '30' } = req.query;
    const take = Math.min(parseInt(limit as string), 100);

    // Verify user is in conversation
    const membership = await prisma.conversationUser.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });

    if (!membership) {
      res.status(403).json({ success: false, message: 'Not a member of this conversation' });
      return;
    }

    const messages = await prisma.message.findMany({
      where: {
        conversationId,
        ...(cursor ? { createdAt: { lt: new Date(cursor as string) } } : {}),
      },
      include: {
        sender: { select: { id: true, username: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
      take,
    });

    const nextCursor = messages.length === take
      ? messages[messages.length - 1].createdAt.toISOString()
      : null;

    res.json({ success: true, data: { messages: messages.reverse(), nextCursor } });
  } catch (err) {
    console.error('getMessages error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const senderId = req.user!.userId;
    const { id: conversationId } = req.params;
    const { content } = req.body;
    const mediaFile = req.file;

    if (!content && !mediaFile) {
      res.status(400).json({ success: false, message: 'Message content or media required' });
      return;
    }

    // Verify user is in conversation
    const membership = await prisma.conversationUser.findUnique({
      where: { conversationId_userId: { conversationId, userId: senderId } },
    });

    if (!membership) {
      res.status(403).json({ success: false, message: 'Not a member of this conversation' });
      return;
    }

    const message = await prisma.message.create({
      data: {
        content: content || '',
        conversationId,
        senderId,
        mediaUrl: mediaFile ? `/uploads/${mediaFile.filename}` : null,
        mediaType: mediaFile ? (mediaFile.mimetype.startsWith('video') ? 'video' : 'image') : null,
      },
      include: {
        sender: { select: { id: true, username: true, name: true, avatar: true } },
      },
    });

    // Update conversation updatedAt
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    // Emit to all conversation members
    emitToConversation(conversationId, 'message:new', message);

    res.status(201).json({ success: true, data: message });
  } catch (err) {
    console.error('sendMessage error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
