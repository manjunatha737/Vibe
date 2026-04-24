import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export const createStory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const authorId = req.user!.userId;
    const { textContent, bgColor } = req.body;
    const mediaFile = req.file;

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    let mediaUrl = '';
    let mediaType = 'text';

    if (mediaFile) {
      mediaUrl = `/uploads/${mediaFile.filename}`;
      mediaType = mediaFile.mimetype.startsWith('video') ? 'video' : 'image';
    } else if (textContent) {
      mediaType = 'text';
    } else {
      res.status(400).json({ success: false, message: 'Media or text content required' });
      return;
    }

    const story = await prisma.story.create({
      data: {
        mediaUrl,
        mediaType,
        textContent: textContent || null,
        bgColor: bgColor || null,
        expiresAt,
        authorId,
      },
      include: {
        author: {
          select: { id: true, name: true, username: true, avatar: true, isVerified: true },
        },
        _count: { select: { views: true } },
      },
    });

    res.status(201).json({ success: true, data: story });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getStories = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;

    const following = await prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });
    const followingIds = following.map(f => f.followingId);
    followingIds.push(userId);

    const now = new Date();

    const stories = await prisma.story.findMany({
      where: {
        authorId: { in: followingIds },
        expiresAt: { gt: now },
      },
      include: {
        author: {
          select: { id: true, name: true, username: true, avatar: true, isVerified: true },
        },
        views: { where: { userId }, select: { id: true } },
        _count: { select: { views: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Group by author
    const grouped: Record<string, any> = {};
    for (const story of stories) {
      const aid = story.authorId;
      if (!grouped[aid]) {
        grouped[aid] = {
          user: story.author,
          stories: [],
          hasUnviewed: false,
        };
      }
      const viewed = story.views.length > 0;
      grouped[aid].stories.push({ ...story, views: undefined, viewed });
      if (!viewed) grouped[aid].hasUnviewed = true;
    }

    const result = Object.values(grouped).sort((a: any, b: any) =>
      (b.hasUnviewed ? 1 : 0) - (a.hasUnviewed ? 1 : 0)
    );

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const viewStory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { id: storyId } = req.params;

    await prisma.storyView.upsert({
      where: { storyId_userId: { storyId, userId } },
      create: { storyId, userId },
      update: {},
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteStory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const story = await prisma.story.findUnique({ where: { id } });
    if (!story) {
      res.status(404).json({ success: false, message: 'Story not found' });
      return;
    }
    if (story.authorId !== userId) {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    await prisma.story.delete({ where: { id } });
    res.json({ success: true, message: 'Story deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
