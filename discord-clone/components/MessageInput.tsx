'use client';

import { useState } from 'react';

interface MessageInputProps {
  channelId: string;
  channelName: string;
  onMessageSent: () => void;
}

export default function MessageInput({ channelId, channelName, onMessageSent }: MessageInputProps) {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sending) return;

    setSending(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: message, channelId }),
      });

      if (res.ok) {
        setMessage('');
        onMessageSent();
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="px-4 pb-6">
      <form onSubmit={handleSubmit}>
        <div className="bg-discord-lightgray rounded-lg">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Message #${channelName}`}
            className="w-full bg-transparent text-white px-4 py-3 focus:outline-none"
            disabled={sending}
          />
        </div>
      </form>
    </div>
  );
}
