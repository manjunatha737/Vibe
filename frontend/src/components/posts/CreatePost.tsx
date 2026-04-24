import React, { useState, useRef } from 'react';
import { postsApi } from '../../api/posts';
import { useUIStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface CreatePostProps {
  onClose: () => void;
  onCreated?: () => void;
}

export const CreatePost: React.FC<CreatePostProps> = ({ onClose, onCreated }) => {
  const { user } = useAuthStore();
  const { addToast, setCreateStoryOpen } = useUIStore();
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!caption.trim() && !mediaFile) return;
    setIsSubmitting(true);
    try {
      const fd = new FormData();
      if (caption.trim()) fd.append('caption', caption.trim());
      if (location.trim()) fd.append('location', location.trim());
      if (mediaFile) fd.append('media', mediaFile);

      await postsApi.createPost(fd);
      addToast('Post shared!', 'success');
      onCreated?.();
      onClose();
    } catch {
      addToast('Failed to share post', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Create Post">
      <div className="p-4 space-y-4">
        <div className="flex gap-3">
          <Avatar src={user?.avatar} name={user?.name || 'U'} size="md" />
          <div className="flex-1">
            <p className="font-semibold text-sm text-white">{user?.username}</p>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="What's on your mind?"
              className="mt-1 w-full bg-transparent text-gray-200 placeholder-gray-500 resize-none outline-none text-sm leading-relaxed"
              rows={4}
              maxLength={2000}
              autoFocus
            />
          </div>
        </div>

        {preview && (
          <div className="relative rounded-2xl overflow-hidden bg-gray-800">
            {mediaFile?.type.startsWith('video') ? (
              <video src={preview} controls className="w-full max-h-64 object-cover" />
            ) : (
              <img src={preview} alt="preview" className="w-full max-h-64 object-cover" />
            )}
            <button
              onClick={() => { setMediaFile(null); setPreview(null); }}
              className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 hover:bg-black/80"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="📍 Add location"
          className="w-full bg-gray-800 text-sm text-gray-300 placeholder-gray-500 rounded-xl px-3 py-2 outline-none focus:ring-1 focus:ring-purple-500"
        />

        <div className="flex items-center gap-3 pt-1 border-t border-gray-800">
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 text-gray-400 hover:text-purple-400 transition-colors text-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M9 9.75h.008v.008H9V9.75zm6.75 0h.008v.008h-.008V9.75z" />
            </svg>
            Photo/Video
          </button>
          <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleFile} />

          <button
            onClick={() => { onClose(); setCreateStoryOpen(true); }}
            className="flex items-center gap-2 text-gray-400 hover:text-purple-400 transition-colors text-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Story
          </button>

          <Button
            size="sm"
            onClick={handleSubmit}
            isLoading={isSubmitting}
            disabled={!caption.trim() && !mediaFile}
            className="ml-auto"
          >
            Post
          </Button>
        </div>
      </div>
    </Modal>
  );
};
