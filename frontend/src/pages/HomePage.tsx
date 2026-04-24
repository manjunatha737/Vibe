import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Post } from '../types';
import { postsApi } from '../api/posts';
import { PostCard } from '../components/posts/PostCard';
import { StoriesBar } from '../components/stories/StoriesBar';
import { StoryCreator } from '../components/stories/StoryCreator';
import { TopBar } from '../components/layout/TopBar';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { useUIStore } from '../store/uiStore';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isCreateStoryOpen, setCreateStoryOpen } = useUIStore();
  const [posts, setPosts] = useState<Post[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const fetchFeed = useCallback(async (cursor?: string) => {
    if (!cursor) setIsLoading(true);
    else setIsFetchingMore(true);
    try {
      const data = await postsApi.getFeed(cursor);
      setPosts((prev) => cursor ? [...prev, ...data.posts] : data.posts);
      setNextCursor(data.nextCursor);
    } catch {
    } finally {
      setIsLoading(false);
      setIsFetchingMore(false);
    }
  }, []);

  useEffect(() => { fetchFeed(); }, [fetchFeed]);

  const loadMore = useCallback(() => {
    if (nextCursor && !isFetchingMore) fetchFeed(nextCursor);
  }, [nextCursor, isFetchingMore, fetchFeed]);

  const { sentinelRef } = useInfiniteScroll({
    onLoadMore: loadMore,
    hasMore: !!nextCursor,
    isLoading: isFetchingMore,
  });

  return (
    <div>
      <TopBar
        showLogo
        rightElement={
          <button
            onClick={() => navigate('/notifications')}
            className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-800 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </button>
        }
      />

      <StoriesBar />

      <div className="border-t border-gray-800/50" />

      {isLoading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-8 gap-4">
          <div
            className="w-20 h-20 rounded-3xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #7C3AED20, #EC489920)' }}
          >
            <svg className="w-10 h-10 text-purple-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white">Your feed is empty</h3>
          <p className="text-gray-500 text-sm text-center">Follow some people to see their posts here, or explore to discover content.</p>
          <button
            onClick={() => navigate('/explore')}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
          >
            Explore Now
          </button>
        </div>
      ) : (
        <>
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onDeleted={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
            />
          ))}
          <div ref={sentinelRef} className="h-4" />
          {isFetchingMore && (
            <div className="flex justify-center py-4"><LoadingSpinner /></div>
          )}
        </>
      )}

      {isCreateStoryOpen && (
        <StoryCreator
          onClose={() => setCreateStoryOpen(false)}
          onCreated={() => {}}
        />
      )}
    </div>
  );
};
