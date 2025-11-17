'use client';

import { Channel, Server } from '@/types';
import { useRouter, useParams } from 'next/navigation';
import { useState } from 'react';

interface ChannelSidebarProps {
  server: Server;
  channels: Channel[];
  onChannelCreated: () => void;
  onLogout: () => void;
  username: string;
}

export default function ChannelSidebar({ server, channels, onChannelCreated, onLogout, username }: ChannelSidebarProps) {
  const router = useRouter();
  const params = useParams();
  const [showModal, setShowModal] = useState(false);
  const [channelName, setChannelName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/channels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: channelName, serverId: server.id }),
      });

      if (res.ok) {
        const { channel } = await res.json();
        setShowModal(false);
        setChannelName('');
        onChannelCreated();
        router.push(`/servers/${server.id}/channels/${channel.id}`);
      }
    } catch (err) {
      console.error('Failed to create channel:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="w-60 bg-discord-gray flex flex-col">
        <div className="h-12 px-4 flex items-center shadow-md border-b border-discord-darker">
          <h2 className="font-bold text-white truncate">{server.name}</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <div className="mb-2">
            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-xs font-semibold text-discord-muted uppercase">Text Channels</span>
              <button
                onClick={() => setShowModal(true)}
                className="text-discord-muted hover:text-white text-lg leading-none"
                title="Create Channel"
              >
                +
              </button>
            </div>
          </div>

          {channels.map((channel) => (
            <button
              key={channel.id}
              onClick={() => router.push(`/servers/${server.id}/channels/${channel.id}`)}
              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-discord-lightgray transition-colors ${
                params.channelId === channel.id ? 'bg-discord-lightgray text-white' : 'text-discord-muted'
              }`}
            >
              <span className="text-xl leading-none">#</span>
              <span className="text-sm font-medium truncate">{channel.name}</span>
            </button>
          ))}
        </div>

        <div className="h-14 bg-discord-darker px-2 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-discord-blurple flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
              {username[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-white truncate">{username}</div>
              <div className="text-xs text-discord-muted">Online</div>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="text-discord-muted hover:text-white p-2"
            title="Logout"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V4a1 1 0 00-1-1H3zm11 4.414l-4.293 4.293a1 1 0 01-1.414 0L4 7.414 5.414 6l3.293 3.293L13.586 4.5 15 5.914z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-discord-gray rounded-lg p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold text-white mb-4">Create a channel</h2>
            <form onSubmit={handleCreateChannel}>
              <div className="mb-4">
                <label htmlFor="channelName" className="block text-xs font-bold text-discord-muted uppercase mb-2">
                  Channel Name
                </label>
                <input
                  id="channelName"
                  type="text"
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  className="w-full bg-discord-darker text-white px-4 py-3 rounded focus:outline-none focus:ring-2 focus:ring-discord-blurple"
                  placeholder="new-channel"
                  required
                  disabled={loading}
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-white hover:underline"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-discord-blurple hover:bg-discord-blurple/90 text-white rounded transition-colors disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
