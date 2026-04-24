import { create } from 'zustand';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface UIState {
  theme: 'dark' | 'light';
  toasts: Toast[];
  isCreatePostOpen: boolean;
  isCreateStoryOpen: boolean;
  isStoryViewerOpen: boolean;
  storyViewerIndex: number;
  
  toggleTheme: () => void;
  addToast: (message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
  setCreatePostOpen: (open: boolean) => void;
  setCreateStoryOpen: (open: boolean) => void;
  setStoryViewerOpen: (open: boolean, index?: number) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  theme: 'dark',
  toasts: [],
  isCreatePostOpen: false,
  isCreateStoryOpen: false,
  isStoryViewerOpen: false,
  storyViewerIndex: 0,

  toggleTheme: () => {
    const newTheme = get().theme === 'dark' ? 'light' : 'dark';
    set({ theme: newTheme });
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  },

  addToast: (message, type = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },

  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  setCreatePostOpen: (open) => set({ isCreatePostOpen: open }),
  setCreateStoryOpen: (open) => set({ isCreateStoryOpen: open }),
  setStoryViewerOpen: (open, index = 0) => set({ isStoryViewerOpen: open, storyViewerIndex: index }),
}));
