import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Post } from '../../types';
import { Avatar } from '../ui/Avatar';
import { ReactionBar } from './ReactionBar';
import { formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '../../store/authStore';

interface PostCardProps {
  post: Post;
  onDeleted?: (id: string) => void;
}

export const PostCard: React.FC<PostCardProps> = ({ post, onDeleted }) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [reactionState, setReactionState] = useState({
    emoji: post.reactions?.[0]?.emoji || null,
    count: post._count.reactions,
  });
  const [showComments, setShowComments] = useState(false);
  const [captionExpanded, setCaptionExpanded] = useState(false);

  const isLong = (post.caption?.length || 0) > 100;

  return (
    <article className="bg-gray-900 border-b border-gray-800/60">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <Avatar
          src={post.author.avatar}
          name={post.author.name}
          size="sm"
          onClick={() => navigate(`/@${post.author.username}`)}
        />
        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => navigate(`/@${post.author.username}`)}>
          <div className="flex items-center gap-1">
            <span className="font-semibold text-sm text-white">{post.author.username}</span>
            {post.author.isVerified && (
              <svg className="w-3.5 h-3.5 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            )}
          </div>
          {post.location && (
            <p className="text-xs text-gray-500 truncate">{post.location}</p>
          )}
        </div>
        <span className="text-xs text-gray-500 shrink-0">
          {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
        </span>
      </div>

      {/* Media */}
      {post.mediaUrl && (
        <div
          className="bg-gray-800 cursor-pointer"
          onClick={() => navigate(`/post/${post.id}`)}
        >
          {post.mediaType === 'video' ? (
            <video
              src={post.mediaUrl}
              className="w-full max-h-[500px] object-cover"
              controls
              playsInline
            />
          ) : (
            <img
              src={post.mediaUrl}
              alt={post.caption || 'post'}
              className="w-full max-h-[500px] object-cover"
              loading="lazy"
            />
          )}
        </div>
      )}

      {/* Actions */}
      <div className="px-4 py-3 flex items-center gap-3">
        <ReactionBar
          postId={post.id}
          currentReaction={reactionState.emoji || undefined}
          reactionCount={reactionState.count}
          onReacted={(emoji, count) => setReactionState({ emoji, count })}
        />
        <button
          onClick={() => setShowComments((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 text-sm transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          {post._count.comments > 0 && <span className="font-medium">{post._count.comments}</span>}
        </button>
        <button
          className="ml-auto flex items-center gap-1.5 text-gray-500 hover:text-gray-300 transition-colors"
          onClick={() => {
            if (navigator.share) {
              navigator.share({ title: 'Vibe post', url: `/post/${post.id}` });
            }
          }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
        </button>
      </div>

      {/* Caption */}
      {post.caption && (
        <div className="px-4 pb-3">
          <p className="text-sm text-gray-200 leading-relaxed">
            <span className="font-semibold text-white mr-1.5">{post.author.username}</span>
            {isLong && !captionExpanded ? (
              <>
                {post.caption.slice(0, 100)}
                <button
                  onClick={() => setCaptionExpanded(true)}
                  className="text-gray-500 hover:text-gray-300 ml-1"
                >
                  ...more
                </button>
              </>
            ) : post.caption}
          </p>
        </div>
      )}

      {/* Inline comments toggle */}
      {showComments && (
        <div className="px-4 pb-4 border-t border-gray-800 pt-3">
          {React.lazy(() => import('./CommentSection').then(m => ({ default: m.CommentSection }))) && (
            <React.Suspense fallback={<div className="text-gray-500 text-sm">Loading comments...</div>}>
              {React.createElement(
                React.lazy(() => import('./CommentSection').then(m => ({ default: m.CommentSection }))),
                { postId: post.id }
              )}
            </React.Suspense>
          )}
        </div>
      )}
    </article>
  );
};
