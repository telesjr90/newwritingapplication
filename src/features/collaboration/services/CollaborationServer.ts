import { EventEmitter } from 'events';
import { WebSocket, WebSocketServer } from 'ws';
import { SyncMessage, SyncState } from '@/features/collaboration/services/types';

interface Client {
  id: string;
  ws: WebSocket;
  state: SyncState;
  lastSeen: string;
}

export class CollaborationServer extends EventEmitter {
  private wss: WebSocketServer;
  private clients: Map<string, Client> = new Map();
  private state: SyncState;
  private messageQueue: SyncMessage[] = [];
  private readonly maxQueueSize: number = 1000;

  constructor(port: number) {
    super();
    this.state = {
      version: '0',
      timestamp: new Date().toISOString(),
      vector: new Map(),
      changes: [],
    };

    this.wss = new WebSocketServer({ port });
    this.setupServer();
  }

  private setupServer(): void {
    this.wss.on('connection', (ws: WebSocket) => {
      const clientId = this.generateClientId();
      this.handleNewConnection(clientId, ws);

      ws.on('message', (data: string) => {
        try {
          const message: SyncMessage = JSON.parse(data);
          this.handleMessage(clientId, message);
        } catch (error) {
          this.emit('error', { clientId, error });
        }
      });

      ws.on('close', () => {
        this.handleDisconnection(clientId);
      });

      ws.on('error', error => {
        this.emit('error', { clientId, error });
      });
    });

    this.wss.on('error', error => {
      this.emit('error', { error });
    });

    // Start periodic cleanup
    setInterval(() => this.cleanupInactiveClients(), 60000);
    setInterval(() => this.pruneMessageQueue(), 300000);
  }

  private handleNewConnection(clientId: string, ws: WebSocket): void {
    const client: Client = {
      id: clientId,
      ws,
      state: {
        version: this.state.version,
        timestamp: new Date().toISOString(),
        vector: new Map(this.state.vector),
        changes: [],
      },
      lastSeen: new Date().toISOString(),
    };

    this.clients.set(clientId, client);
    this.emit('clientConnected', { clientId });

    // Send initial state
    this.sendMessage(clientId, {
      type: 'state',
      data: this.state,
      source: 'server',
      timestamp: new Date().toISOString(),
      vector: this.state.vector,
    });
  }

  private handleMessage(clientId: string, message: SyncMessage): void {
    const client = this.clients.get(clientId);
    if (!client) {return;}

    client.lastSeen = new Date().toISOString();

    switch (message.type) {
      case 'state':
        this.handleStateSync(clientId, message);
        break;
      case 'change':
        this.handleChange(clientId, message);
        break;
      case 'version':
        this.handleVersionUpdate(clientId, message);
        break;
    }

    // Queue message for late-joining clients
    this.queueMessage(message);
  }

  private handleStateSync(clientId: string, message: SyncMessage): void {
    const client = this.clients.get(clientId);
    if (!client) {return;}

    client.state = message.data as SyncState;
    this.broadcastExcept(clientId, message);
  }

  private handleChange(clientId: string, message: SyncMessage): void {
    const client = this.clients.get(clientId);
    if (!client) {return;}

    this.state.changes.push(message.data);
    this.state.version = message.data.id;
    this.state.timestamp = new Date().toISOString();
    this.state.vector = message.vector;

    this.broadcastExcept(clientId, message);
  }

  private handleVersionUpdate(clientId: string, message: SyncMessage): void {
    const client = this.clients.get(clientId);
    if (!client) {return;}

    this.state.version = message.data.version;
    this.state.timestamp = new Date().toISOString();
    this.state.vector = message.vector;

    this.broadcastExcept(clientId, message);
  }

  private handleDisconnection(clientId: string): void {
    const client = this.clients.get(clientId);
    if (!client) {return;}

    this.clients.delete(clientId);
    this.emit('clientDisconnected', { clientId });
  }

  private broadcastExcept(excludeClientId: string, message: SyncMessage): void {
    this.clients.forEach((client, clientId) => {
      if (clientId !== excludeClientId) {
        this.sendMessage(clientId, message);
      }
    });
  }

  private sendMessage(clientId: string, message: SyncMessage): void {
    const client = this.clients.get(clientId);
    if (client && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(message));
    }
  }

  private queueMessage(message: SyncMessage): void {
    this.messageQueue.push(message);
    if (this.messageQueue.length > this.maxQueueSize) {
      this.messageQueue.shift();
    }
  }

  private cleanupInactiveClients(): void {
    const now = new Date();
    const timeout = 5 * 60 * 1000; // 5 minutes

    this.clients.forEach((client, clientId) => {
      const lastSeen = new Date(client.lastSeen);
      if (now.getTime() - lastSeen.getTime() > timeout) {
        client.ws.close();
        this.clients.delete(clientId);
        this.emit('clientTimeout', { clientId });
      }
    });
  }

  private pruneMessageQueue(): void {
    const now = new Date();
    const maxAge = 30 * 60 * 1000; // 30 minutes

    this.messageQueue = this.messageQueue.filter(message => {
      const messageTime = new Date(message.timestamp);
      return now.getTime() - messageTime.getTime() <= maxAge;
    });
  }

  private generateClientId(): string {
    return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  getState(): SyncState {
    return this.state;
  }

  getClients(): Map<string, Client> {
    return this.clients;
  }

  getMessageQueue(): SyncMessage[] {
    return this.messageQueue;
  }

  close(): void {
    this.wss.close();
  }
}
