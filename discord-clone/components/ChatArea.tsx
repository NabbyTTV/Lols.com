'use client';

import { Message, User } from '@/types';
import { useEffect, useRef } from 'react';

interface ChatAreaProps {
  messages: Message[];
  users: Map<string, User>;
  channelName: string;
}

export default function ChatArea({ messages, users, channelName }: ChatAreaProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="h-12 px-4 flex items-center shadow-md border-b border-discord-darker">
        <span className="text-xl text-discord-muted mr-2">#</span>
        <h3 className="font-bold text-white">{channelName}</h3>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-discord-muted mt-8">
            <p className="text-2xl mb-2">Welcome to #{channelName}!</p>
            <p>This is the beginning of the #{channelName} channel.</p>
          </div>
        ) : (
          messages.map((message) => {
            const author = users.get(message.authorId);
            return (
              <div key={message.id} className="flex gap-3 hover:bg-discord-lightgray/30 px-2 py-1 rounded group">
                <div className="w-10 h-10 rounded-full bg-discord-blurple flex items-center justify-center text-white font-semibold flex-shrink-0">
                  {author?.username[0].toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-white">{author?.username || 'Unknown'}</span>
                    <span className="text-xs text-discord-muted">{formatTime(message.createdAt)}</span>
                  </div>
                  <p className="text-discord-text break-words">{message.content}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
