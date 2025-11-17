'use client';

import { Server } from '@/types';
import { useRouter, useParams } from 'next/navigation';
import { useState } from 'react';

interface ServerSidebarProps {
  servers: Server[];
  onServerCreated: () => void;
}

export default function ServerSidebar({ servers, onServerCreated }: ServerSidebarProps) {
  const router = useRouter();
  const params = useParams();
  const [showModal, setShowModal] = useState(false);
  const [serverName, setServerName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateServer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/servers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: serverName }),
      });

      if (res.ok) {
        const { server } = await res.json();
        setShowModal(false);
        setServerName('');
        onServerCreated();
        
        const channelsRes = await fetch(`/api/channels?serverId=${server.id}`);
        if (channelsRes.ok) {
          const { channels } = await channelsRes.json();
          if (channels.length > 0) {
            router.push(`/servers/${server.id}/channels/${channels[0].id}`);
          }
        }
      }
    } catch (err) {
      console.error('Failed to create server:', err);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <>
      <div className="w-[72px] bg-discord-darker flex flex-col items-center py-3 gap-2 overflow-y-auto">
        {servers.map((server) => (
          <button
            key={server.id}
            onClick={() => {
              const channelsRes = fetch(`/api/channels?serverId=${server.id}`)
                .then(res => res.json())
                .then(({ channels }) => {
                  if (channels.length > 0) {
                    router.push(`/servers/${server.id}/channels/${channels[0].id}`);
                  }
                });
            }}
            className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold text-sm transition-all hover:rounded-2xl ${
              params.serverId === server.id
                ? 'bg-discord-blurple text-white rounded-2xl'
                : 'bg-discord-gray text-discord-text hover:bg-discord-blurple hover:text-white'
            }`}
            title={server.name}
          >
            {getInitials(server.name)}
          </button>
        ))}

        <button
          onClick={() => setShowModal(true)}
          className="w-12 h-12 rounded-full bg-discord-gray text-discord-green flex items-center justify-center text-2xl font-light transition-all hover:rounded-2xl hover:bg-discord-green hover:text-white"
          title="Add a Server"
        >
          +
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-discord-gray rounded-lg p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold text-white mb-4">Create a server</h2>
            <form onSubmit={handleCreateServer}>
              <div className="mb-4">
                <label htmlFor="serverName" className="block text-xs font-bold text-discord-muted uppercase mb-2">
                  Server Name
                </label>
                <input
                  id="serverName"
                  type="text"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  className="w-full bg-discord-darker text-white px-4 py-3 rounded focus:outline-none focus:ring-2 focus:ring-discord-blurple"
                  placeholder="My Awesome Server"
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
