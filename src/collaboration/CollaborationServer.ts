import { WebSocket, WebSocketServer } from 'ws';
import { EventEmitter } from 'events';
import { Change, Version } from './ChangeTracker';
import { SyncMessage, SyncState } from './Synchronizer';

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
      changes: []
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

      ws.on('error', (error) => {
        this.emit('error', { clientId, error });
      });
    });

    this.wss.on('error', (error) => {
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
        changes: []
      },
      lastSeen: new Date().toISOString()
    };

    this.clients.set(clientId, client);
    this.emit('clientConnected', { clientId });

    // Send initial state
    this.sendMessage(clientId, {
      type: 'state',
      data: this.state,
      source: 'server',
      timestamp: new Date().toISOString(),
      vector: this.state.vector
    });
  }

  private handleMessage(clientId: string, message: SyncMessage): void {
    const client = this.clients.get(clientId);
    if (!client) return;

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
    if (!client) return;

    // Merge vector clocks
    message.vector.forEach((value, key) => {
      const currentValue = this.state.vector.get(key) || 0;
      this.state.vector.set(key, Math.max(value, currentValue));
    });

    // Apply missing changes
    const remoteState = message.data as SyncState;
    remoteState.changes
      .filter(change => !this.hasChange(change))
      .forEach(change => {
        this.state.changes.push(change);
        this.broadcastChange(clientId, change);
      });

    this.emit('stateSynced', { clientId, vector: this.state.vector });
  }

  private handleChange(clientId: string, message: SyncMessage): void {
    const change = message.data as Change;
    
    if (!this.hasChange(change)) {
      this.state.changes.push(change);
      this.state.vector.set(clientId, (this.state.vector.get(clientId) || 0) + 1);
      
      // Broadcast to other clients
      this.broadcastChange(clientId, change);
      
      // Send acknowledgment
      this.sendMessage(clientId, {
        type: 'ack',
        data: change.id,
        source: 'server',
        timestamp: new Date().toISOString(),
        vector: this.state.vector
      });

      this.emit('changeProcessed', { clientId, change });
    }
  }

  private handleVersionUpdate(clientId: string, message: SyncMessage): void {
    const version = message.data as Version;
    this.state.version = version.hash;
    this.state.timestamp = version.timestamp;

    // Broadcast version update to all clients
    this.broadcast({
      type: 'version',
      data: version,
      source: 'server',
      timestamp: new Date().toISOString(),
      vector: this.state.vector
    }, clientId);

    this.emit('versionUpdated', { version });
  }

  private handleDisconnection(clientId: string): void {
    this.clients.delete(clientId);
    this.emit('clientDisconnected', { clientId });
  }

  private hasChange(change: Change): boolean {
    return this.state.changes.some(c => c.id === change.id);
  }

  private broadcastChange(sourceClientId: string, change: Change): void {
    this.broadcast({
      type: 'change',
      data: change,
      source: sourceClientId,
      timestamp: new Date().toISOString(),
      vector: this.state.vector
    }, sourceClientId);
  }

  private broadcast(message: SyncMessage, excludeClientId?: string): void {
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