import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Post } from '../types';
import { usersApi } from '../api/users';
import { postsApi } from '../api/posts';
import { messagesApi } from '../api/messages';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { PostGrid } from '../components/posts/PostGrid';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { authApi } from '../api/auth';

export const ProfilePage: React.FC = () => {
  const params = useParams<{ username?: string }>();
  const navigate = useNavigate();
  const { user: me, logout, updateUser } = useAuthStore();
  const { addToast } = useUIStore();

  const username = params.username?.replace('@', '') || me?.username || '';
  const isOwn = !params.username || params.username.replace('@', '') === me?.username;

  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [tab, setTab] = useState<'posts'>('posts');

  useEffect(() => {
    if (!username) return;
    setIsLoading(true);
    Promise.all([
      usersApi.getProfile(username),
      postsApi.getUserPosts(username),
    ]).then(([u, p]) => {
      setProfile(u);
      setPosts(p);
    }).catch(() => navigate(-1))
      .finally(() => setIsLoading(false));
  }, [username, navigate]);

  const handleFollow = async () => {
    if (!profile) return;
    setIsFollowLoading(true);
    try {
      if (profile.isFollowing) {
        await usersApi.unfollowUser(profile.username);
        setProfile((p) => p ? {
          ...p,
          isFollowing: false,
          _count: { ...p._count!, followers: (p._count?.followers || 1) - 1 },
        } : p);
      } else {
        await usersApi.followUser(profile.username);
        setProfile((p) => p ? {
          ...p,
          isFollowing: true,
          _count: { ...p._count!, followers: (p._count?.followers || 0) + 1 },
        } : p);
      }
    } catch {
      addToast('Action failed', 'error');
    } finally {
      setIsFollowLoading(false);
    }
  };

  const handleMessage = async () => {
    if (!profile) return;
    try {
      const conv = await messagesApi.createConversation(profile.id);
      navigate(`/messages/${conv.id}`);
    } catch {
      addToast('Could not open chat', 'error');
    }
  };

  const handleLogout = async () => {
    try { await authApi.logout(); } catch {}
    logout();
    navigate('/login', { replace: true });
  };

  if (isLoading) {
    return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  }

  if (!profile) return null;

  return (
    <div>
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-gray-950/95 backdrop-blur-md border-b border-gray-800/50">
        <div className="flex items-center gap-3 px-4 py-3">
          {params.username && (
            <button onClick={() => navigate(-1)} className="text-gray-400 p-1 rounded-full hover:bg-gray-800">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          <h1 className="text-lg font-semibold flex-1">{profile.username}</h1>
          {isOwn && (
            <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 text-sm transition-colors">
              Log out
            </button>
          )}
        </div>
      </header>

      {/* Profile header */}
      <div className="px-4 pt-5 pb-4">
        <div className="flex items-start gap-4">
          <Avatar src={profile.avatar} name={profile.name} size="xl" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <h2 className="font-bold text-lg text-white">{profile.name}</h2>
              {profile.isVerified && (
                <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              )}
            </div>

            {/* Stats */}
            <div className="flex gap-4 mt-2">
              {[
                { label: 'Posts', value: profile._count?.posts || 0 },
                { label: 'Followers', value: profile._count?.followers || 0 },
                { label: 'Following', value: profile._count?.following || 0 },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col items-center">
                  <span className="font-bold text-white text-base">{value.toLocaleString()}</span>
                  <span className="text-gray-500 text-xs">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <p className="text-sm text-gray-300 mt-3 leading-relaxed">{profile.bio}</p>
        )}
        {profile.website && (
          <a
            href={profile.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-purple-400 mt-1 block hover:underline"
          >
            {profile.website.replace(/^https?:\/\//, '')}
          </a>
        )}

        {/* Action buttons */}
        <div className="flex gap-2 mt-4">
          {isOwn ? (
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => navigate('/profile/edit')}
            >
              Edit Profile
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                variant={profile.isFollowing ? 'secondary' : 'primary'}
                className="flex-1"
                onClick={handleFollow}
                isLoading={isFollowLoading}
              >
                {profile.isFollowing ? 'Following' : 'Follow'}
              </Button>
              <Button size="sm" variant="secondary" className="flex-1" onClick={handleMessage}>
                Message
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="border-t border-gray-800/50" />

      {/* Posts grid */}
      <PostGrid posts={posts} />
    </div>
  );
};
