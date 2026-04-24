import React, { useState, useRef } from 'react';
import { storiesApi } from '../../api/stories';
import { useUIStore } from '../../store/uiStore';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

const BG_GRADIENTS = [
  'linear-gradient(135deg, #7C3AED, #EC4899)',
  'linear-gradient(135deg, #F59E0B, #EF4444)',
  'linear-gradient(135deg, #10B981, #3B82F6)',
  'linear-gradient(135deg, #6366F1, #8B5CF6)',
  'linear-gradient(135deg, #EC4899, #F59E0B)',
  'linear-gradient(135deg, #14B8A6, #6366F1)',
];

interface StoryCreatorProps {
  onClose: () => void;
  onCreated?: () => void;
}

export const StoryCreator: React.FC<StoryCreatorProps> = ({ onClose, onCreated }) => {
  const { addToast } = useUIStore();
  const [mode, setMode] = useState<'text' | 'media'>('text');
  const [text, setText] = useState('');
  const [bgColor, setBgColor] = useState(BG_GRADIENTS[0]);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaFile(file);
    setPreview(URL.createObjectURL(file));
    setMode('media');
  };

  const handleSubmit = async () => {
    if (mode === 'text' && !text.trim()) return;
    if (mode === 'media' && !mediaFile) return;

    setIsSubmitting(true);
    try {
      const fd = new FormData();
      if (mode === 'media' && mediaFile) {
        fd.append('media', mediaFile);
      } else {
        fd.append('textContent', text.trim());
        fd.append('bgColor', bgColor);
      }

      await storiesApi.createStory(fd);
      addToast('Story shared!', 'success');
      onCreated?.();
      onClose();
    } catch {
      addToast('Failed to share story', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Add to Story">
      <div className="p-5 space-y-5">
        <div className="flex gap-2">
          <button
            onClick={() => setMode('text')}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
              mode === 'text' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-gray-800 text-gray-400'
            }`}
          >
            Text
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
              mode === 'media' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-gray-800 text-gray-400'
            }`}
          >
            Photo / Video
          </button>
          <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleFile} />
        </div>

        {mode === 'text' && (
          <>
            <div
              className="rounded-2xl p-6 flex items-center justify-center min-h-48"
              style={{ background: bgColor }}
            >
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="What's on your mind?"
                className="bg-transparent text-white text-xl font-bold text-center w-full resize-none outline-none placeholder-white/60"
                rows={4}
                maxLength={200}
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {BG_GRADIENTS.map((bg, i) => (
                <button
                  key={i}
                  onClick={() => setBgColor(bg)}
                  className={`w-9 h-9 rounded-full flex-shrink-0 border-2 transition-transform ${
                    bgColor === bg ? 'border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ background: bg }}
                />
              ))}
            </div>
          </>
        )}

        {mode === 'media' && preview && (
          <div className="rounded-2xl overflow-hidden aspect-[9/16] max-h-80 bg-gray-800 flex items-center justify-center">
            {mediaFile?.type.startsWith('video') ? (
              <video src={preview} className="w-full h-full object-cover" controls />
            ) : (
              <img src={preview} alt="preview" className="w-full h-full object-cover" />
            )}
          </div>
        )}

        <Button
          fullWidth
          onClick={handleSubmit}
          isLoading={isSubmitting}
          disabled={mode === 'text' ? !text.trim() : !mediaFile}
        >
          Share Story
        </Button>
      </div>
    </Modal>
  );
};
