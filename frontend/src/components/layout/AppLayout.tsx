import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { ToastContainer } from '../ui/Toast';
import { StoryViewer } from '../stories/StoryViewer';
import { CreatePost } from '../posts/CreatePost';
import { useUIStore } from '../../store/uiStore';

export const AppLayout: React.FC = () => {
  const { isCreatePostOpen, setCreatePostOpen } = useUIStore();

  return (
    <div className="min-h-screen bg-gray-950 pb-20">
      <main className="max-w-lg mx-auto">
        <Outlet />
      </main>
      <BottomNav />
      <ToastContainer />
      <StoryViewer />
      {isCreatePostOpen && (
        <CreatePost onClose={() => setCreatePostOpen(false)} />
      )}
    </div>
  );
};
