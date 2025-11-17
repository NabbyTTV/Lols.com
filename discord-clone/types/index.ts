export interface User {
  id: string;
  username: string;
  avatar?: string;
  status: 'online' | 'idle' | 'dnd' | 'offline';
}

export interface Server {
  id: string;
  name: string;
  icon?: string;
  ownerId: string;
  members: string[];
  createdAt: Date;
}

export interface Channel {
  id: string;
  name: string;
  serverId: string;
  type: 'text' | 'voice';
  createdAt: Date;
}

export interface Message {
  id: string;
  content: string;
  authorId: string;
  channelId: string;
  createdAt: Date;
}

export interface Session {
  userId: string;
  username: string;
}
