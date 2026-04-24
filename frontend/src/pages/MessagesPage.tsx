import React, { useState, useEffect } from 'react';
import { Conversation } from '../types';
import { messagesApi } from '../api/messages';
import { ConversationList } from '../components/messages/ConversationList';
import { TopBar } from '../components/layout/TopBar';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const MessagesPage: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    messagesApi.getConversations()
      .then(setConversations)
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <TopBar title="Messages" />
      {isLoading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <ConversationList conversations={conversations} />
      )}
    </div>
  );
};
