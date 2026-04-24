import React, { useEffect, useState } from 'react';
import { StoryGroup } from '../../types';
import { storiesApi } from '../../api/stories';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { StoryCircle } from './StoryCircle';

export const StoriesBar: React.FC = () => {
  const { user } = useAuthStore();
  const { setCreateStoryOpen } = useUIStore();
  const [groups, setGroups] = useState<StoryGroup[]>([]);

  useEffect(() => {
    storiesApi.getStories().then(setGroups).catch(() => {});
  }, []);

  const ownGroup = groups.find((g) => g.user.id === user?.id) || {
    user: user as any,
    stories: [],
    hasUnviewed: false,
  };

  const otherGroups = groups.filter((g) => g.user.id !== user?.id);
  const allGroups = user ? [ownGroup, ...otherGroups] : otherGroups;

  return (
    <div className="flex gap-4 px-4 py-3 overflow-x-auto">
      {user && (
        <StoryCircle
          key="own"
          group={ownGroup}
          index={0}
          isOwn
          onAddStory={() => setCreateStoryOpen(true)}
        />
      )}
      {otherGroups.map((group, i) => (
        <StoryCircle
          key={group.user.id}
          group={group}
          index={user ? i + 1 : i}
        />
      ))}
    </div>
  );
};
