import React, { useState, useEffect } from 'react';
import { Comment } from '../../types';
import { postsApi } from '../../api/posts';
import { useAuthStore } from '../../store/authStore';
import { Avatar } from '../ui/Avatar';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';

interface CommentSectionProps {
  postId: string;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ postId }) => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: string; username: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    postsApi.getComments(postId).then(setComments).catch(() => {});
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const comment = await postsApi.addComment(postId, text.trim(), replyTo?.id);
      if (replyTo) {
        setComments((prev) =>
          prev.map((c) =>
            c.id === replyTo.id
              ? { ...c, replies: [...(c.replies || []), comment] }
              : c
          )
        );
      } else {
        setComments((prev) => [...prev, { ...comment, replies: [] }]);
      }
      setText('');
      setReplyTo(null);
    } catch {
    } finally {
      setIsSubmitting(false);
    }
  };

  const CommentItem = ({ comment, isReply = false }: { comment: Comment; isReply?: boolean }) => (
    <div className={`flex gap-3 ${isReply ? 'pl-10' : ''}`}>
      <Avatar
        src={comment.author.avatar}
        name={comment.author.name}
        size="sm"
        onClick={() => navigate(`/@${comment.author.username}`)}
      />
      <div className="flex-1 min-w-0">
        <div className="bg-gray-800 rounded-2xl px-3 py-2">
          <span
            className="text-sm font-semibold text-gray-200 cursor-pointer hover:text-white mr-1.5"
            onClick={() => navigate(`/@${comment.author.username}`)}
          >
            {comment.author.username}
          </span>
          <span className="text-sm text-gray-300">{comment.content}</span>
        </div>
        <div className="flex items-center gap-4 mt-1 px-1">
          <span className="text-xs text-gray-500">
            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
          </span>
          {!isReply && (
            <button
              onClick={() => setReplyTo({ id: comment.id, username: comment.author.username })}
              className="text-xs text-gray-500 hover:text-gray-300 font-medium"
            >
              Reply
            </button>
          )}
        </div>
        {comment.replies?.map((reply) => (
          <CommentItem key={reply.id} comment={reply} isReply />
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {comments.map((c) => (
          <CommentItem key={c.id} comment={c} />
        ))}
        {comments.length === 0 && (
          <p className="text-center text-gray-500 text-sm py-4">No comments yet. Be first!</p>
        )}
      </div>

      {user && (
        <form onSubmit={handleSubmit} className="flex gap-3 items-end sticky bottom-0 bg-gray-900 pt-2">
          <Avatar src={user.avatar} name={user.name} size="sm" />
          <div className="flex-1 bg-gray-800 rounded-2xl flex items-end gap-2 px-3 py-2">
            {replyTo && (
              <div className="flex items-center gap-1 text-xs text-purple-400 mb-1 w-full">
                <span>Replying to @{replyTo.username}</span>
                <button type="button" onClick={() => setReplyTo(null)} className="text-gray-500">✕</button>
              </div>
            )}
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={replyTo ? `Reply to @${replyTo.username}...` : 'Add a comment...'}
              className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none py-0.5"
              maxLength={500}
            />
            <button
              type="submit"
              disabled={!text.trim() || isSubmitting}
              className="text-purple-400 font-semibold text-sm disabled:opacity-40 transition-opacity"
            >
              Post
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
