import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useUIStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';
import { storiesApi } from '../../api/stories';
import { StoryGroup, Story } from '../../types';
import { Avatar } from '../ui/Avatar';
import { formatDistanceToNow } from 'date-fns';

export const StoryViewer: React.FC = () => {
  const { isStoryViewerOpen, storyViewerIndex, setStoryViewerOpen } = useUIStore();
  const { user } = useAuthStore();
  const [groups, setGroups] = useState<StoryGroup[]>([]);
  const [groupIdx, setGroupIdx] = useState(0);
  const [storyIdx, setStoryIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const DURATION = 5000;

  useEffect(() => {
    if (isStoryViewerOpen) {
      storiesApi.getStories().then((res) => {
        setGroups(res);
        setGroupIdx(storyViewerIndex);
        setStoryIdx(0);
        setProgress(0);
      });
    }
  }, [isStoryViewerOpen, storyViewerIndex]);

  const currentGroup = groups[groupIdx];
  const currentStory: Story | undefined = currentGroup?.stories[storyIdx];

  const goNext = useCallback(() => {
    if (!currentGroup) return;
    if (storyIdx < currentGroup.stories.length - 1) {
      setStoryIdx((i) => i + 1);
      setProgress(0);
    } else if (groupIdx < groups.length - 1) {
      setGroupIdx((i) => i + 1);
      setStoryIdx(0);
      setProgress(0);
    } else {
      setStoryViewerOpen(false);
    }
  }, [currentGroup, storyIdx, groupIdx, groups.length, setStoryViewerOpen]);

  const goPrev = useCallback(() => {
    if (storyIdx > 0) {
      setStoryIdx((i) => i - 1);
      setProgress(0);
    } else if (groupIdx > 0) {
      setGroupIdx((i) => i - 1);
      setStoryIdx(0);
      setProgress(0);
    }
  }, [storyIdx, groupIdx]);

  useEffect(() => {
    if (!isStoryViewerOpen || !currentStory) return;
    storiesApi.viewStory(currentStory.id).catch(() => {});

    const interval = 50;
    timerRef.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(timerRef.current!);
          goNext();
          return 0;
        }
        return p + (interval / DURATION) * 100;
      });
    }, interval);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [currentStory?.id, isStoryViewerOpen, goNext]);

  if (!isStoryViewerOpen || !currentGroup || !currentStory) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
      <div className="relative w-full max-w-sm h-full">
        {/* Progress bars */}
        <div className="absolute top-0 left-0 right-0 z-10 flex gap-1 p-3 pt-4">
          {currentGroup.stories.map((_, i) => (
            <div key={i} className="flex-1 h-0.5 rounded-full bg-white/30 overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-none"
                style={{
                  width: i < storyIdx ? '100%' : i === storyIdx ? `${progress}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute top-8 left-0 right-0 z-10 flex items-center gap-3 px-4">
          <Avatar
            src={currentGroup.user.avatar}
            name={currentGroup.user.name}
            size="sm"
          />
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold leading-tight">{currentGroup.user.name}</p>
            <p className="text-white/60 text-xs">
              {formatDistanceToNow(new Date(currentStory.createdAt), { addSuffix: true })}
            </p>
          </div>
          <button
            onClick={() => setStoryViewerOpen(false)}
            className="text-white/80 hover:text-white p-1"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Story content */}
        <div className="w-full h-full">
          {currentStory.mediaType === 'image' && (
            <img
              src={currentStory.mediaUrl}
              alt="story"
              className="w-full h-full object-cover"
            />
          )}
          {currentStory.mediaType === 'video' && (
            <video
              src={currentStory.mediaUrl}
              className="w-full h-full object-cover"
              autoPlay
              muted
              playsInline
            />
          )}
          {currentStory.mediaType === 'text' && (
            <div
              className="w-full h-full flex items-center justify-center p-8"
              style={{ background: currentStory.bgColor || 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
            >
              <p className="text-white text-2xl font-bold text-center leading-snug">
                {currentStory.textContent}
              </p>
            </div>
          )}
        </div>

        {/* Tap zones */}
        <div className="absolute inset-0 flex">
          <div className="flex-1" onClick={goPrev} />
          <div className="flex-1" onClick={goNext} />
        </div>
      </div>
    </div>
  );
};
