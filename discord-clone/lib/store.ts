import { User, Server, Channel, Message } from '@/types';
import { v4 as uuidv4 } from 'uuid';

class DataStore {
  private users: Map<string, User> = new Map();
  private servers: Map<string, Server> = new Map();
  private channels: Map<string, Channel> = new Map();
  private messages: Map<string, Message> = new Map();
  private sessions: Map<string, string> = new Map(); // sessionId -> userId

  constructor() {
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    const defaultServer: Server = {
      id: 'default-server',
      name: 'General Server',
      ownerId: 'system',
      members: [],
      createdAt: new Date(),
    };
    this.servers.set(defaultServer.id, defaultServer);

    const generalChannel: Channel = {
      id: 'general-channel',
      name: 'general',
      serverId: 'default-server',
      type: 'text',
      createdAt: new Date(),
    };
    this.channels.set(generalChannel.id, generalChannel);

    const randomChannel: Channel = {
      id: 'random-channel',
      name: 'random',
      serverId: 'default-server',
      type: 'text',
      createdAt: new Date(),
    };
    this.channels.set(randomChannel.id, randomChannel);
  }

  createUser(username: string): User {
    const user: User = {
      id: uuidv4(),
      username,
      status: 'online',
    };
    this.users.set(user.id, user);
    
    const defaultServer = this.servers.get('default-server');
    if (defaultServer && !defaultServer.members.includes(user.id)) {
      defaultServer.members.push(user.id);
    }
    
    return user;
  }

  getUser(userId: string): User | undefined {
    return this.users.get(userId);
  }

  getUserByUsername(username: string): User | undefined {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  updateUserStatus(userId: string, status: User['status']) {
    const user = this.users.get(userId);
    if (user) {
      user.status = status;
    }
  }

  createSession(userId: string): string {
    const sessionId = uuidv4();
    this.sessions.set(sessionId, userId);
    return sessionId;
  }

  getSession(sessionId: string): string | undefined {
    return this.sessions.get(sessionId);
  }

  deleteSession(sessionId: string) {
    this.sessions.delete(sessionId);
  }

  createServer(name: string, ownerId: string): Server {
    const server: Server = {
      id: uuidv4(),
      name,
      ownerId,
      members: [ownerId],
      createdAt: new Date(),
    };
    this.servers.set(server.id, server);

    const defaultChannel: Channel = {
      id: uuidv4(),
      name: 'general',
      serverId: server.id,
      type: 'text',
      createdAt: new Date(),
    };
    this.channels.set(defaultChannel.id, defaultChannel);

    return server;
  }

  getServer(serverId: string): Server | undefined {
    return this.servers.get(serverId);
  }

  getUserServers(userId: string): Server[] {
    return Array.from(this.servers.values()).filter(s => s.members.includes(userId));
  }

  createChannel(name: string, serverId: string, type: 'text' | 'voice' = 'text'): Channel {
    const channel: Channel = {
      id: uuidv4(),
      name,
      serverId,
      type,
      createdAt: new Date(),
    };
    this.channels.set(channel.id, channel);
    return channel;
  }

  getChannel(channelId: string): Channel | undefined {
    return this.channels.get(channelId);
  }

  getServerChannels(serverId: string): Channel[] {
    return Array.from(this.channels.values()).filter(c => c.serverId === serverId);
  }

  createMessage(content: string, authorId: string, channelId: string): Message {
    const message: Message = {
      id: uuidv4(),
      content,
      authorId,
      channelId,
      createdAt: new Date(),
    };
    this.messages.set(message.id, message);
    return message;
  }

  getChannelMessages(channelId: string): Message[] {
    return Array.from(this.messages.values())
      .filter(m => m.channelId === channelId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  getServerMembers(serverId: string): User[] {
    const server = this.servers.get(serverId);
    if (!server) return [];
    return server.members.map(id => this.users.get(id)).filter(Boolean) as User[];
  }
}

export const store = new DataStore();
