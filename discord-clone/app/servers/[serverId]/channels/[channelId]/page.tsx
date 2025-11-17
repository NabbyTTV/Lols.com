'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Server, Channel, Message, User } from '@/types';
import ServerSidebar from '@/components/ServerSidebar';
import ChannelSidebar from '@/components/ChannelSidebar';
import ChatArea from '@/components/ChatArea';
import MessageInput from '@/components/MessageInput';
import MemberList from '@/components/MemberList';
import { getSocket } from '@/lib/socket';

export default function ChannelPage({
  params,
}: {
  params: Promise<{ serverId: string; channelId: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [servers, setServers] = useState<Server[]>([]);
  const [currentServer, setCurrentServer] = useState<Server | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [currentChannel, setCurrentChannel] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [users, setUsers] = useState<Map<string, User>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [resolvedParams.serverId, resolvedParams.channelId, currentUser]);

  useEffect(() => {
    if (!currentUser) return;

    const socket = getSocket();

    socket.emit('user:join', currentUser.id);
    socket.emit('channel:join', resolvedParams.channelId);

    socket.on('message:new', (message: Message) => {
      if (message.channelId === resolvedParams.channelId) {
        setMessages((prev) => [...prev, message]);
      }
    });

    socket.on('user:status', ({ userId, status }: { userId: string; status: User['status'] }) => {
      setMembers((prev) =>
        prev.map((m) => (m.id === userId ? { ...m, status } : m))
      );
      setUsers((prev) => {
        const newUsers = new Map(prev);
        const user = newUsers.get(userId);
        if (user) {
          newUsers.set(userId, { ...user, status });
        }
        return newUsers;
      });
    });

    return () => {
      socket.emit('channel:leave', resolvedParams.channelId);
      socket.off('message:new');
      socket.off('user:status');
    };
  }, [currentUser, resolvedParams.channelId]);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (!res.ok) {
        router.push('/');
        return;
      }
      const { user } = await res.json();
      setCurrentUser(user);
    } catch (err) {
      console.error('Auth check failed:', err);
      router.push('/');
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [serversRes, serverRes, channelsRes, messagesRes] = await Promise.all([
        fetch('/api/servers'),
        fetch(`/api/servers/${resolvedParams.serverId}`),
        fetch(`/api/channels?serverId=${resolvedParams.serverId}`),
        fetch(`/api/messages?channelId=${resolvedParams.channelId}`),
      ]);

      if (serversRes.ok) {
        const { servers: serversList } = await serversRes.json();
        setServers(serversList);
      }

      if (serverRes.ok) {
        const { server, members: serverMembers } = await serverRes.json();
        setCurrentServer(server);
        setMembers(serverMembers);

        const userMap = new Map<string, User>();
        serverMembers.forEach((member: User) => {
          userMap.set(member.id, member);
        });
        setUsers(userMap);
      }

      if (channelsRes.ok) {
        const { channels: channelsList } = await channelsRes.json();
        setChannels(channelsList);
        const channel = channelsList.find((c: Channel) => c.id === resolvedParams.channelId);
        setCurrentChannel(channel || null);
      }

      if (messagesRes.ok) {
        const { messages: messagesList } = await messagesRes.json();
        setMessages(messagesList);
      }
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  if (loading || !currentUser || !currentServer || !currentChannel) {
    return (
      <div className="h-screen flex items-center justify-center bg-discord-dark">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex overflow-hidden">
      <ServerSidebar servers={servers} onServerCreated={loadData} />
      <ChannelSidebar
        server={currentServer}
        channels={channels}
        onChannelCreated={loadData}
        onLogout={handleLogout}
        username={currentUser.username}
      />
      <div className="flex-1 flex flex-col bg-discord-dark">
        <ChatArea messages={messages} users={users} channelName={currentChannel.name} />
        <MessageInput
          channelId={currentChannel.id}
          channelName={currentChannel.name}
          onMessageSent={loadData}
        />
      </div>
      <MemberList members={members} />
    </div>
  );
}
