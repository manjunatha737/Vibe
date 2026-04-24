import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Post } from '../types';
import { postsApi } from '../api/posts';
import { ReactionBar } from '../components/posts/ReactionBar';
import { CommentSection } from '../components/posts/CommentSection';
import { Avatar } from '../components/ui/Avatar';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { formatDistanceToNow } from 'date-fns';

export const PostDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reactionState, setReactionState] = useState({ emoji: null as string | null, count: 0 });

  useEffect(() => {
    if (!id) return;
    postsApi.getPost(id)
      .then((p) => {
        setPost(p);
        setReactionState({
          emoji: p.reactions?.[0]?.emoji || null,
          count: p._count.reactions,
        });
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  }

  if (!post) return null;

  return (
    <div>
      <header className="sticky top-0 z-30 bg-gray-950/95 backdrop-blur-md border-b border-gray-800/50">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => navigate(-1)} className="text-gray-400 p-1 rounded-full hover:bg-gray-800">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-lg font-semibold">Post</h1>
        </div>
      </header>

      {/* Author */}
      <div className="flex items-center gap-3 px-4 py-3">
        <Avatar
          src={post.author.avatar}
          name={post.author.name}
          size="sm"
          onClick={() => navigate(`/@${post.author.username}`)}
        />
        <div className="flex-1 cursor-pointer" onClick={() => navigate(`/@${post.author.username}`)}>
          <p className="font-semibold text-sm text-white">{post.author.username}</p>
          <p className="text-xs text-gray-500">
            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
          </p>
        </div>
      </div>

      {/* Media */}
      {post.mediaUrl && (
        <div className="bg-gray-800">
          {post.mediaType === 'video' ? (
            <video src={post.mediaUrl} controls className="w-full" playsInline />
          ) : (
            <img src={post.mediaUrl} alt={post.caption || 'post'} className="w-full object-cover" />
          )}
        </div>
      )}

      {/* Caption */}
      {post.caption && (
        <div className="px-4 py-3">
          <p className="text-sm text-gray-200 leading-relaxed">
            <span className="font-semibold text-white mr-1.5">{post.author.username}</span>
            {post.caption}
          </p>
        </div>
      )}

      {/* Reactions */}
      <div className="px-4 py-2 border-t border-gray-800/50">
        <ReactionBar
          postId={post.id}
          currentReaction={reactionState.emoji || undefined}
          reactionCount={reactionState.count}
          onReacted={(emoji, count) => setReactionState({ emoji, count })}
        />
      </div>

      {/* Comments */}
      <div className="px-4 pt-4 border-t border-gray-800/50">
        <h3 className="font-semibold text-sm text-gray-300 mb-4">
          Comments ({post._count.comments})
        </h3>
        <CommentSection postId={post.id} />
      </div>
    </div>
  );
};
