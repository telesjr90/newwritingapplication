import { EventEmitter } from 'events';
import { io, Socket } from 'socket.io-client';
import { cacheService } from '../cache/CacheService';
import { authService } from '../security/AuthService';
import { encryptionService } from '../security/EncryptionService';
import type { CollaborationMessage, DocumentChange, UserPresence } from './WebSocketService';

interface SecureWebSocketConfig {
  reconnection: boolean;
  reconnectionAttempts: number;
  reconnectionDelay: number;
  secure: boolean;
  encryption: boolean;
}

class SecureWebSocketService extends EventEmitter {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private readonly config: SecureWebSocketConfig;
  private presenceMap = new Map<string, UserPresence>();
  private messageQueue: Array<{ event: string; data: any }> = [];
  private isProcessingQueue = false;

  constructor(private readonly baseUrl: string, config: Partial<SecureWebSocketConfig> = {}) {
    super();
    this.config = {
      reconnection: config.reconnection ?? true,
      reconnectionAttempts: config.reconnectionAttempts ?? 5,
      reconnectionDelay: config.reconnectionDelay ?? 1000,
      secure: config.secure ?? true,
      encryption: config.encryption ?? true,
    };
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        if (!authService.isAuthenticated()) {
          throw new Error('User must be authenticated to connect');
        }

        const token = authService.getAuthHeaders().Authorization;

        this.socket = io(this.baseUrl, {
          auth: { token },
          secure: this.config.secure,
          reconnection: this.config.reconnection,
          reconnectionAttempts: this.config.reconnectionAttempts,
          reconnectionDelay: this.config.reconnectionDelay,
        });

        this.setupEventListeners();
        this.socket.on('connect', () => {
          this.processMessageQueue();
          resolve();
        });
        this.socket.on('connect_error', error => reject(error));
      } catch (error) {
        reject(error);
      }
    });
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    // Connection events
    this.socket.on('reconnect_attempt', attempt => {
      this.reconnectAttempts = attempt;
      this.emit('reconnecting', attempt);
    });

    this.socket.on('disconnect', reason => {
      this.emit('disconnected', reason);
    });

    // Presence events with encryption
    this.socket.on('presence:update', (encryptedPresence: string) => {
      try {
        const presence = this.decryptData<UserPresence>(encryptedPresence);
        this.presenceMap.set(presence.userId, presence);
        this.emit('presence:updated', Array.from(this.presenceMap.values()));

        // Cache presence data
        cacheService.set(`presence:${presence.userId}`, presence);
      } catch (error) {
        console.error('Failed to process presence update:', error);
      }
    });

    this.socket.on('presence:remove', (userId: string) => {
      this.presenceMap.delete(userId);
      cacheService.remove(`presence:${userId}`);
      this.emit('presence:updated', Array.from(this.presenceMap.values()));
    });

    // Document events with encryption
    this.socket.on('document:change', (encryptedChange: string) => {
      try {
        const change = this.decryptData<DocumentChange>(encryptedChange);
        this.emit('document:changed', change);

        // Cache document changes
        const cachedChanges = cacheService.getDocumentChanges(change.documentId) || [];
        cacheService.cacheDocumentChanges(change.documentId, [...cachedChanges, change]);
      } catch (error) {
        console.error('Failed to process document change:', error);
      }
    });

    this.socket.on('document:cursor', (encryptedData: string) => {
      try {
        const data = this.decryptData<{
          userId: string;
          cursor: { line: number; column: number };
        }>(encryptedData);

        const presence = this.presenceMap.get(data.userId);
        if (presence) {
          presence.cursor = data.cursor;
          this.presenceMap.set(data.userId, presence);
          this.emit('presence:updated', Array.from(this.presenceMap.values()));
        }
      } catch (error) {
        console.error('Failed to process cursor update:', error);
      }
    });

    // Collaboration events with encryption
    this.socket.on('collaboration:message', (encryptedMessage: string) => {
      try {
        const message = this.decryptData<CollaborationMessage>(encryptedMessage);
        this.emit('collaboration:message:received', message);
      } catch (error) {
        console.error('Failed to process collaboration message:', error);
      }
    });
  }

  // Encrypt data before sending
  private encryptData<T>(data: T): string {
    if (!this.config.encryption) return JSON.stringify(data);
    return encryptionService.encrypt(data);
  }

  // Decrypt received data
  private decryptData<T>(data: string): T {
    if (!this.config.encryption) return JSON.parse(data);
    return encryptionService.decrypt(data);
  }

  // Queue message if socket is not connected
  private queueMessage(event: string, data: any): void {
    this.messageQueue.push({ event, data });
    if (!this.isProcessingQueue) {
      this.processMessageQueue();
    }
  }

  // Process queued messages
  private async processMessageQueue(): Promise<void> {
    if (!this.socket?.connected || this.isProcessingQueue) return;

    this.isProcessingQueue = true;
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        try {
          await this.sendMessage(message.event, message.data);
        } catch (error) {
          console.error('Failed to send queued message:', error);
          // Re-queue failed messages
          this.messageQueue.unshift(message);
          break;
        }
      }
    }
    this.isProcessingQueue = false;
  }

  // Send message with encryption
  private async sendMessage(event: string, data: any): Promise<void> {
    if (!this.socket?.connected) {
      this.queueMessage(event, data);
      return;
    }

    const encryptedData = this.encryptData(data);
    return new Promise((resolve, reject) => {
      this.socket!.emit(event, encryptedData, (error: any) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }

  // Public methods with encryption and queueing
  async updatePresence(presence: Partial<UserPresence>): Promise<void> {
    await this.sendMessage('presence:update', presence);
  }

  async joinDocument(documentId: string): Promise<void> {
    await this.sendMessage('document:join', { documentId });
  }

  async leaveDocument(documentId: string): Promise<void> {
    await this.sendMessage('document:leave', { documentId });
  }

  async sendDocumentChange(
    change: Omit<DocumentChange, 'userId' | 'username' | 'timestamp'>
  ): Promise<void> {
    await this.sendMessage('document:change', change);
  }

  async updateCursor(documentId: string, cursor: { line: number; column: number }): Promise<void> {
    await this.sendMessage('document:cursor', { documentId, cursor });
  }

  async sendCollaborationMessage(
    message: Omit<CollaborationMessage, 'userId' | 'username' | 'timestamp'>
  ): Promise<void> {
    await this.sendMessage('collaboration:message', message);
  }

  // Utility methods
  getActiveUsers(): UserPresence[] {
    return Array.from(this.presenceMap.values());
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
    this.presenceMap.clear();
    this.messageQueue = [];
  }
}

// Create a singleton instance
export const secureWebSocketService = new SecureWebSocketService(
  process.env.REACT_APP_WS_URL || 'wss://localhost:3001',
  {
    secure: process.env.NODE_ENV === 'production',
    encryption: process.env.NODE_ENV === 'production',
  }
);

export default SecureWebSocketService;
