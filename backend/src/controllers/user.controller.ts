import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { emitToUser } from '../utils/socket';

const prisma = new PrismaClient();

const userSelect = {
  id: true, name: true, username: true, avatar: true,
  bio: true, website: true, isVerified: true, isPrivate: true, createdAt: true,
};

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { username } = req.params;
    const viewerId = req.user?.userId;

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        ...userSelect,
        _count: { select: { posts: true, followers: true, following: true } },
        followers: viewerId
          ? { where: { followerId: viewerId }, select: { id: true } }
          : false,
      },
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const isFollowing = viewerId
      ? (user.followers as any[]).length > 0
      : false;

    res.json({
      success: true,
      data: { ...user, followers: undefined, isFollowing },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { name, bio, website } = req.body;
    const avatarFile = req.file;

    const data: any = {};
    if (name) data.name = name;
    if (bio !== undefined) data.bio = bio;
    if (website !== undefined) data.website = website;
    if (avatarFile) data.avatar = `/uploads/${avatarFile.filename}`;

    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: userSelect,
    });

    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const followUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const followerId = req.user!.userId;
    const { username } = req.params;

    const target = await prisma.user.findUnique({ where: { username } });
    if (!target) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    if (target.id === followerId) {
      res.status(400).json({ success: false, message: 'Cannot follow yourself' });
      return;
    }

    await prisma.follow.upsert({
      where: { followerId_followingId: { followerId, followingId: target.id } },
      create: { followerId, followingId: target.id },
      update: {},
    });

    await prisma.notification.create({
      data: {
        type: 'follow',
        receiverId: target.id,
        triggeredById: followerId,
      },
    });

    emitToUser(target.id, 'notification:new', { type: 'follow', userId: followerId });

    res.json({ success: true, message: 'Followed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const unfollowUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const followerId = req.user!.userId;
    const { username } = req.params;

    const target = await prisma.user.findUnique({ where: { username } });
    if (!target) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    await prisma.follow.deleteMany({
      where: { followerId, followingId: target.id },
    });

    res.json({ success: true, message: 'Unfollowed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getFollowers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { username } = req.params;
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const followers = await prisma.follow.findMany({
      where: { followingId: user.id },
      include: { follower: { select: userSelect } },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: followers.map(f => f.follower) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getFollowing = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { username } = req.params;
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const following = await prisma.follow.findMany({
      where: { followerId: user.id },
      include: { following: { select: userSelect } },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: following.map(f => f.following) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const searchUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { q } = req.query;
    if (!q || typeof q !== 'string') {
      res.json({ success: true, data: [] });
      return;
    }

    const users = await prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: q.toLowerCase() } },
          { name: { contains: q } },
        ],
      },
      select: userSelect,
      take: 20,
    });

    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getSuggestedUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;

    const following = await prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });
    const followingIds = following.map(f => f.followingId);
    followingIds.push(userId);

    const users = await prisma.user.findMany({
      where: { id: { notIn: followingIds } },
      select: {
        ...userSelect,
        _count: { select: { followers: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
