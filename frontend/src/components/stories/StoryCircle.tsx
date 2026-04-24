import React from 'react';
import { Avatar } from '../ui/Avatar';
import { StoryGroup } from '../../types';
import { useUIStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';

interface StoryCircleProps {
  group: StoryGroup;
  index: number;
  isOwn?: boolean;
  onAddStory?: () => void;
}

export const StoryCircle: React.FC<StoryCircleProps> = ({ group, index, isOwn, onAddStory }) => {
  const { setStoryViewerOpen } = useUIStore();

  const handleClick = () => {
    if (isOwn && group.stories.length === 0) {
      onAddStory?.();
    } else {
      setStoryViewerOpen(true, index);
    }
  };

  return (
    <button
      onClick={handleClick}
      className="flex flex-col items-center gap-1.5 flex-shrink-0"
    >
      <div className="relative">
        {group.stories.length > 0 ? (
          <div
            className="rounded-full p-[2px]"
            style={{
              background: group.hasUnviewed
                ? 'linear-gradient(45deg, #7C3AED, #EC4899, #F59E0B)'
                : '#374151',
            }}
          >
            <div className="rounded-full bg-gray-950 p-[2px]">
              <Avatar src={group.user.avatar} name={group.user.name} size="lg" />
            </div>
          </div>
        ) : (
          <Avatar src={group.user.avatar} name={group.user.name} size="lg" />
        )}
        {isOwn && (
          <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full flex items-center justify-center border-2 border-gray-950"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}>
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </div>
        )}
      </div>
      <span className="text-xs text-gray-400 w-16 truncate text-center">
        {isOwn ? 'Your story' : group.user.name.split(' ')[0]}
      </span>
    </button>
  );
};
