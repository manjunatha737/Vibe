import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Post, User } from '../types';
import { postsApi } from '../api/posts';
import { usersApi } from '../api/users';
import { PostGrid } from '../components/posts/PostGrid';
import { Avatar } from '../components/ui/Avatar';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';

export const ExplorePage: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [suggested, setSuggested] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [searchMode, setSearchMode] = useState(false);

  const fetchExplore = useCallback(async (cursor?: string) => {
    if (!cursor) setIsLoading(true);
    else setIsFetchingMore(true);
    try {
      const data = await postsApi.getExplore(cursor);
      setPosts((prev) => cursor ? [...prev, ...data.posts] : data.posts);
      setNextCursor(data.nextCursor);
    } finally {
      setIsLoading(false);
      setIsFetchingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchExplore();
    usersApi.getSuggestedUsers().then(setSuggested).catch(() => {});
  }, [fetchExplore]);

  useEffect(() => {
    if (!query.trim()) { setSearchMode(false); setUsers([]); return; }
    setSearchMode(true);
    const t = setTimeout(() => {
      usersApi.searchUsers(query.trim()).then(setUsers).catch(() => {});
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  const { sentinelRef } = useInfiniteScroll({
    onLoadMore: () => { if (nextCursor) fetchExplore(nextCursor); },
    hasMore: !!nextCursor,
    isLoading: isFetchingMore,
  });

  return (
    <div>
      {/* Search bar */}
      <div className="sticky top-0 z-30 bg-gray-950/95 backdrop-blur-md px-4 py-3 border-b border-gray-800/50">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search people..."
            className="w-full bg-gray-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:ring-1 focus:ring-purple-500"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {searchMode ? (
        <div className="divide-y divide-gray-800/50">
          {users.length === 0 && (
            <p className="text-center text-gray-500 text-sm py-10">No users found for "{query}"</p>
          )}
          {users.map((u) => (
            <button
              key={u.id}
              onClick={() => navigate(`/@${u.username}`)}
              className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-900/50 transition-colors text-left"
            >
              <Avatar src={u.avatar} name={u.name} size="md" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <p className="font-semibold text-sm text-white">{u.name}</p>
                  {u.isVerified && (
                    <svg className="w-3.5 h-3.5 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  )}
                </div>
                <p className="text-xs text-gray-500">@{u.username}</p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <>
          {/* Suggested users */}
          {suggested.length > 0 && (
            <div className="px-4 py-4">
              <h3 className="text-sm font-semibold text-gray-400 mb-3">Suggested for you</h3>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {suggested.slice(0, 8).map((u) => (
                  <button
                    key={u.id}
                    onClick={() => navigate(`/@${u.username}`)}
                    className="flex flex-col items-center gap-1.5 flex-shrink-0"
                  >
                    <Avatar src={u.avatar} name={u.name} size="lg" />
                    <p className="text-xs text-gray-300 w-16 truncate text-center">{u.name.split(' ')[0]}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-gray-800/50" />

          {isLoading ? (
            <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
          ) : (
            <>
              <PostGrid posts={posts} />
              <div ref={sentinelRef} className="h-4" />
              {isFetchingMore && <div className="flex justify-center py-4"><LoadingSpinner /></div>}
            </>
          )}
        </>
      )}
    </div>
  );
};
