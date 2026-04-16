import { EventEmitter } from 'events';
import { io, Socket } from 'socket.io-client';

export interface UserPresence {
  userId: string;
  username: string;
  status: 'online' | 'away' | 'offline';
  lastActive: Date;
  currentDocument?: string;
  cursor?: {
    line: number;
    column: number;
  };
}

export interface DocumentChange {
  type: 'insert' | 'delete' | 'update';
  position: number;
  content?: string;
  timestamp: number;
}

export interface CollaborationMessage {
  type: 'chat' | 'comment' | 'suggestion';
  userId: string;
  username: string;
  content: string;
  documentId: string;
  position?: {
    line: number;
    column: number;
  };
  timestamp: Date;
}

class WebSocketService extends EventEmitter {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;
  private readonly reconnectDelay = 1000;
  private presenceMap = new Map<string, UserPresence>();
  private connected = false;

  constructor(private readonly baseUrl: string) {
    super();
  }

  connect(token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(this.baseUrl, {
          auth: { token },
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: this.reconnectDelay,
        });

        this.setupEventListeners();
        this.socket.on('connect', () => {
          this.connected = true;
          this.emit('connected');
          resolve();
        });
        this.socket.on('connect_error', (error: Error) => {
          this.connected = false;
          this.emit('disconnected', error);
          reject(error);
        });
      } catch (error) {
        this.connected = false;
        this.emit('disconnected', error);
        reject(error);
      }
    });
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    // Connection events
    this.socket.on('reconnect_attempt', (attempt: number) => {
      this.reconnectAttempts = attempt;
      this.emit('reconnecting', attempt);
    });

    this.socket.on('disconnect', (reason: string) => {
      this.connected = false;
      this.emit('disconnected', reason);
    });

    // Presence events
    this.socket.on('presence:update', (presence: UserPresence) => {
      this.presenceMap.set(presence.userId, presence);
      this.emit('presence:updated', Array.from(this.presenceMap.values()));
    });

    this.socket.on('presence:remove', (userId: string) => {
      this.presenceMap.delete(userId);
      this.emit('presence:updated', Array.from(this.presenceMap.values()));
    });

    // Document events
    this.socket.on('document:change', (change: DocumentChange) => {
      this.emit('document:changed', change);
    });

    this.socket.on(
      'document:cursor',
      (data: { userId: string; cursor: { line: number; column: number } }) => {
        const presence = this.presenceMap.get(data.userId);
        if (presence) {
          presence.cursor = data.cursor;
          this.presenceMap.set(data.userId, presence);
          this.emit('presence:updated', Array.from(this.presenceMap.values()));
        }
      }
    );

    // Collaboration events
    this.socket.on('collaboration:message', (message: CollaborationMessage) => {
      this.emit('collaboration:message:received', message);
    });
  }

  // Presence methods
  updatePresence(presence: Partial<UserPresence>): void {
    this.socket?.emit('presence:update', presence);
  }

  // Document methods
  joinDocument(documentId: string): void {
    this.socket?.emit('document:join', { documentId });
  }

  leaveDocument(documentId: string): void {
    this.socket?.emit('document:leave', { documentId });
  }

  sendDocumentChange(change: Omit<DocumentChange, 'userId' | 'username' | 'timestamp'>): void {
    this.socket?.emit('document:change', change);
  }

  updateCursor(documentId: string, cursor: { line: number; column: number }): void {
    this.socket?.emit('document:cursor', { documentId, cursor });
  }

  // Collaboration methods
  sendMessage(message: Omit<CollaborationMessage, 'userId' | 'username' | 'timestamp'>): void {
    this.socket?.emit('collaboration:message', message);
  }

  // Utility methods
  getActiveUsers(): UserPresence[] {
    return Array.from(this.presenceMap.values());
  }

  isConnected(): boolean {
    return this.connected;
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
    this.presenceMap.clear();
    this.connected = false;
    this.emit('disconnected');
  }

  notifyDocumentChange(documentId: string, change: DocumentChange): void {
    this.emit('documentChange', { documentId, change });
  }
}

export const webSocketService = new WebSocketService(
  process.env.REACT_APP_WS_URL || 'ws://localhost:3001'
);
export default webSocketService;
