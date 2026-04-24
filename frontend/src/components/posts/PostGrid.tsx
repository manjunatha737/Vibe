import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Post } from '../../types';

interface PostGridProps {
  posts: Post[];
}

export const PostGrid: React.FC<PostGridProps> = ({ posts }) => {
  const navigate = useNavigate();

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center">
          <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M9 9.75h.008v.008H9V9.75zm6.75 0h.008v.008h-.008V9.75z" />
          </svg>
        </div>
        <p className="text-gray-500 text-sm">No posts yet</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-0.5">
      {posts.map((post) => (
        <button
          key={post.id}
          className="aspect-square bg-gray-800 overflow-hidden relative group"
          onClick={() => navigate(`/post/${post.id}`)}
        >
          {post.mediaUrl ? (
            post.mediaType === 'video' ? (
              <video
                src={post.mediaUrl}
                className="w-full h-full object-cover"
                muted
                playsInline
              />
            ) : (
              <img
                src={post.mediaUrl}
                alt={post.caption || 'post'}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            )
          ) : (
            <div
              className="w-full h-full flex items-center justify-center p-2"
              style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
            >
              <p className="text-white text-xs font-medium text-center line-clamp-4">
                {post.caption}
              </p>
            </div>
          )}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <span className="text-white text-sm font-semibold flex items-center gap-1">
              ❤️ {post._count.reactions}
            </span>
            <span className="text-white text-sm font-semibold flex items-center gap-1">
              💬 {post._count.comments}
            </span>
          </div>
          {post.mediaType === 'video' && (
            <div className="absolute top-2 right-2">
              <svg className="w-4 h-4 text-white drop-shadow" fill="currentColor" viewBox="0 0 24 24">
                <path d="M15 10l4.553-2.276A1 1 0 0121 8.723v6.554a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
              </svg>
            </div>
          )}
        </button>
      ))}
    </div>
  );
};
