import React, { useState } from 'react';
import { postsApi } from '../../api/posts';
import { useUIStore } from '../../store/uiStore';

const REACTIONS = ['❤️', '😂', '😮', '😢', '😡', '👏'];

interface ReactionBarProps {
  postId: string;
  currentReaction?: string;
  reactionCount: number;
  onReacted: (emoji: string | null, count: number) => void;
}

export const ReactionBar: React.FC<ReactionBarProps> = ({
  postId, currentReaction, reactionCount, onReacted,
}) => {
  const { addToast } = useUIStore();
  const [showPicker, setShowPicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleReact = async (emoji: string) => {
    if (isLoading) return;
    setIsLoading(true);
    setShowPicker(false);
    try {
      const result = await postsApi.reactToPost(postId, emoji);
      onReacted(result.reacted ? result.emoji : null, result.count);
    } catch {
      addToast('Failed to react', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex items-center gap-1">
      <button
        onClick={() => currentReaction ? handleReact(currentReaction) : setShowPicker((v) => !v)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-colors ${
          currentReaction
            ? 'bg-purple-500/20 text-purple-400'
            : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
        }`}
      >
        <span className="text-base">{currentReaction || '❤️'}</span>
        {reactionCount > 0 && <span className="font-medium">{reactionCount}</span>}
      </button>

      {!currentReaction && (
        <button
          onClick={() => setShowPicker((v) => !v)}
          className="text-gray-500 hover:text-gray-300 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      )}

      {showPicker && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setShowPicker(false)} />
          <div className="absolute bottom-10 left-0 z-20 flex gap-1 bg-gray-800 rounded-2xl p-2 shadow-2xl border border-gray-700 animate-fade-in">
            {REACTIONS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleReact(emoji)}
                className="text-2xl hover:scale-125 transition-transform p-1 rounded-xl hover:bg-gray-700"
              >
                {emoji}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
