import { Router } from 'express';
import { register, login, refresh, logout } from '../controllers/auth.controller';
import {
  getProfile, updateProfile, followUser, unfollowUser,
  getFollowers, getFollowing, searchUsers, getSuggestedUsers,
} from '../controllers/user.controller';
import {
  createPost, getFeed, getExplore, getPost,
  reactToPost, deletePost, getUserPosts,
} from '../controllers/post.controller';
import {
  createStory, getStories, viewStory, deleteStory,
} from '../controllers/story.controller';
import {
  addComment, getComments, deleteComment,
} from '../controllers/comment.controller';
import {
  getConversations, getMessages, sendMessage, createConversation,
} from '../controllers/message.controller';
import {
  getNotifications, markNotificationsRead,
} from '../controllers/notification.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

// Auth
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/refresh', refresh);
router.post('/auth/logout', authenticate, logout);

// Users
router.get('/users/search', authenticate, searchUsers);
router.get('/users/suggested', authenticate, getSuggestedUsers);
router.get('/users/:username', optionalAuth, getProfile);
router.put('/users/me', authenticate, upload.single('avatar'), updateProfile);
router.post('/users/:username/follow', authenticate, followUser);
router.delete('/users/:username/follow', authenticate, unfollowUser);
router.get('/users/:username/followers', authenticate, getFollowers);
router.get('/users/:username/following', authenticate, getFollowing);

// Posts
router.post('/posts', authenticate, upload.single('media'), createPost);
router.get('/posts/feed', authenticate, getFeed);
router.get('/posts/explore', optionalAuth, getExplore);
router.get('/posts/user/:username', optionalAuth, getUserPosts);
router.get('/posts/:id', optionalAuth, getPost);
router.delete('/posts/:id', authenticate, deletePost);
router.post('/posts/:id/react', authenticate, reactToPost);

// Comments
router.post('/posts/:postId/comments', authenticate, addComment);
router.get('/posts/:postId/comments', optionalAuth, getComments);
router.delete('/comments/:id', authenticate, deleteComment);

// Stories
router.post('/stories', authenticate, upload.single('media'), createStory);
router.get('/stories', authenticate, getStories);
router.post('/stories/:id/view', authenticate, viewStory);
router.delete('/stories/:id', authenticate, deleteStory);

// Messages
router.post('/conversations', authenticate, createConversation);
router.get('/conversations', authenticate, getConversations);
router.get('/conversations/:id/messages', authenticate, getMessages);
router.post('/conversations/:id/messages', authenticate, upload.single('media'), sendMessage);

// Notifications
router.get('/notifications', authenticate, getNotifications);
router.put('/notifications/read', authenticate, markNotificationsRead);

export default router;
