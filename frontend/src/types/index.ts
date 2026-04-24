export interface User {
  id: string;
  username: string;
  name: string;
  email?: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  website?: string;
  isVerified: boolean;
  isPrivate: boolean;
  createdAt: string;
  _count?: {
    posts: number;
    followers: number;
    following: number;
  };
  isFollowing?: boolean;
  isOwn?: boolean;
}

export interface Post {
  id: string;
  caption?: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  location?: string;
  createdAt: string;
  updatedAt: string;
  author: Pick<User, 'id' | 'username' | 'name' | 'avatar' | 'isVerified'>;
  reactions?: { emoji: string }[];
  _count: {
    comments: number;
    reactions: number;
  };
}

export interface Story {
  id: string;
  mediaUrl: string;
  mediaType: 'image' | 'video' | 'text';
  textContent?: string;
  bgColor?: string;
  duration: number;
  expiresAt: string;
  createdAt: string;
  author: Pick<User, 'id' | 'username' | 'name' | 'avatar' | 'isVerified'>;
  viewed?: boolean;
  _count?: { views: number };
}

export interface StoryGroup {
  user: Pick<User, 'id' | 'username' | 'name' | 'avatar' | 'isVerified'>;
  stories: Story[];
  hasUnviewed: boolean;
}

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: Pick<User, 'id' | 'username' | 'name' | 'avatar' | 'isVerified'>;
  parentId?: string;
  replies?: Comment[];
  _count?: { replies: number };
}

export interface Reaction {
  id: string;
  emoji: string;
  user: Pick<User, 'id' | 'username' | 'name' | 'avatar'>;
}

export interface Message {
  id: string;
  content: string;
  mediaUrl?: string;
  mediaType?: string;
  isRead: boolean;
  createdAt: string;
  conversationId: string;
  sender: Pick<User, 'id' | 'username' | 'name' | 'avatar'>;
}

export interface ConversationUser {
  id: string;
  conversationId: string;
  userId: string;
  joinedAt: string;
  lastReadAt?: string;
  user: Pick<User, 'id' | 'username' | 'name' | 'avatar' | 'isVerified'>;
}

export interface Conversation {
  id: string;
  name?: string;
  isGroup: boolean;
  createdAt: string;
  updatedAt: string;
  users: ConversationUser[];
  lastMessage?: Message;
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'mention' | 'reply' | 'tip';
  isRead: boolean;
  createdAt: string;
  receiverId: string;
  triggeredBy: Pick<User, 'id' | 'username' | 'name' | 'avatar' | 'isVerified'>;
  post?: Pick<Post, 'id' | 'mediaUrl' | 'caption'>;
  comment?: Pick<Comment, 'id' | 'content'>;
}

export interface PaginatedResponse<T> {
  items: T[];
  nextCursor: string | null;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthData extends AuthTokens {
  user: User;
}
