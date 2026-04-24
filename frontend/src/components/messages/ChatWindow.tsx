import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Message, Conversation } from '../../types';
import { messagesApi } from '../../api/messages';
import { useAuthStore } from '../../store/authStore';
import { useSocket } from '../../hooks/useSocket';
import { MessageBubble } from './MessageBubble';
import { Avatar } from '../ui/Avatar';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface ChatWindowProps {
  conversation: Conversation;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ conversation }) => {
  const { user } = useAuthStore();
  const { joinConversation, leaveConversation, onEvent, startTyping, stopTyping } = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [peerTyping, setPeerTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const otherUser = conversation.users.find((cu) => cu.user.id !== user?.id)?.user;

  useEffect(() => {
    joinConversation(conversation.id);
    return () => leaveConversation(conversation.id);
  }, [conversation.id, joinConversation, leaveConversation]);

  useEffect(() => {
    const off = onEvent('message:new', (msg: Message) => {
      if (msg.conversationId === conversation.id) {
        setMessages((prev) => [...prev, msg]);
      }
    });
    return off;
  }, [conversation.id, onEvent]);

  useEffect(() => {
    const offStart = onEvent('typing:start', ({ userId }: { userId: string }) => {
      if (userId !== user?.id) setPeerTyping(true);
    });
    const offStop = onEvent('typing:stop', ({ userId }: { userId: string }) => {
      if (userId !== user?.id) setPeerTyping(false);
    });
    return () => { offStart(); offStop(); };
  }, [user?.id, onEvent]);

  useEffect(() => {
    setIsLoading(true);
    messagesApi.getMessages(conversation.id).then(({ messages: msgs }) => {
      setMessages(msgs);
    }).finally(() => setIsLoading(false));
  }, [conversation.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    if (!isTyping) {
      setIsTyping(true);
      startTyping(conversation.id);
    }
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      setIsTyping(false);
      stopTyping(conversation.id);
    }, 1500);
  };

  const handleSend = async () => {
    if (!text.trim()) return;
    const content = text.trim();
    setText('');
    stopTyping(conversation.id);
    try {
      await messagesApi.sendMessage(conversation.id, content);
    } catch {}
  };

  if (isLoading) {
    return <div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div>;
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isOwn={msg.sender.id === user?.id}
          />
        ))}
        {peerTyping && (
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <span className="text-xs">{otherUser?.name} is typing</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-gray-800 flex items-center gap-3 bottom-safe">
        <input
          value={text}
          onChange={handleTextChange}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
          placeholder="Message..."
          className="flex-1 bg-gray-800 rounded-full px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:ring-1 focus:ring-purple-500"
        />
        <button
          onClick={handleSend}
          disabled={!text.trim()}
          className="w-9 h-9 rounded-full flex items-center justify-center disabled:opacity-40 transition-opacity"
          style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
        >
          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </div>
    </div>
  );
};
