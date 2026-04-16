import { EventEmitter } from 'events';
import { Change, Version } from './ChangeTracker';

export interface SyncState {
  version: string;
  timestamp: string;
  vector: Map<string, number>;
  changes: Change[];
}

export interface SyncMessage {
  type: 'state' | 'change' | 'version' | 'ack';
  data: any;
  source: string;
  timestamp: string;
  vector: Map<string, number>;
}

export interface CRDTOperation {
  type: 'insert' | 'delete';
  position: number;
  value?: string;
  timestamp: number;
  siteId: string;
}

export class Synchronizer extends EventEmitter {
  private ws: WebSocket;
  private state: SyncState;
  private pendingChanges: Map<string, Change> = new Map();
  private vector: Map<string, number> = new Map();
  private siteId: string;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 1000;
  private offlineChanges: Change[] = [];

  constructor(wsUrl: string, siteId: string) {
    super();
    this.siteId = siteId;
    this.state = {
      version: '0',
      timestamp: new Date().toISOString(),
      vector: new Map(),
      changes: []
    };
    this.setupWebSocket(wsUrl);
  }

  private setupWebSocket(wsUrl: string): void {
    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      this.emit('connected');
      this.reconnectAttempts = 0;
      this.syncState();
      this.processOfflineChanges();
    };

    this.ws.onclose = () => {
      this.emit('disconnected');
      this.handleDisconnect();
    };

    this.ws.onerror = (error) => {
      this.emit('error', error);
    };

    this.ws.onmessage = (event) => {
      try {
        const message: SyncMessage = JSON.parse(event.data);
        this.handleMessage(message);
      } catch (error) {
        this.emit('error', error);
      }
    };
  }

  private handleDisconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      setTimeout(() => {
        this.reconnectAttempts++;
        this.setupWebSocket(this.ws.url);
      }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts));
    } else {
      this.emit('offline');
    }
  }

  private handleMessage(message: SyncMessage): void {
    switch (message.type) {
      case 'state':
        this.mergeState(message.data);
        break;
      case 'change':
        this.applyRemoteChange(message.data);
        break;
      case 'version':
        this.updateVersion(message.data);
        break;
      case 'ack':
        this.handleAcknowledgment(message.data);
        break;
    }

    this.updateVector(message.vector);
  }

  private mergeState(remoteState: SyncState): void {
    // Merge vector clocks
    remoteState.vector.forEach((value, key) => {
      const localValue = this.vector.get(key) || 0;
      this.vector.set(key, Math.max(value, localValue));
    });

    // Apply missing changes
    remoteState.changes
      .filter(change => !this.hasChange(change))
      .forEach(change => this.applyRemoteChange(change));

    this.state.version = remoteState.version;
    this.emit('stateUpdated', this.state);
  }

  private applyRemoteChange(change: Change): void {
    if (this.hasChange(change)) return;

    // Convert to CRDT operation
    const operation = this.changeToCRDT(change);
    
    // Apply CRDT transformation
    const transformedOp = this.transformOperation(operation);
    
    // Apply the change
    this.state.changes.push(change);
    this.emit('changeApplied', transformedOp);
  }

  private updateVersion(version: Version): void {
    this.state.version = version.hash;
    this.state.timestamp = version.timestamp;
    this.emit('versionUpdated', version);
  }

  private handleAcknowledgment(changeId: string): void {
    this.pendingChanges.delete(changeId);
    this.emit('changeAcknowledged', changeId);
  }

  private updateVector(remoteVector: Map<string, number>): void {
    remoteVector.forEach((value, key) => {
      const localValue = this.vector.get(key) || 0;
      this.vector.set(key, Math.max(value, localValue));
    });
  }

  private hasChange(change: Change): boolean {
    return this.state.changes.some(c => c.id === change.id);
  }

  private changeToCRDT(change: Change): CRDTOperation {
    const timestamp = new Date(change.timestamp).getTime();
    
    switch (change.type) {
      case 'insert':
        return {
          type: 'insert',
          position: parseInt(change.path, 10),
          value: change.value as string,
          timestamp,
          siteId: this.siteId
        };
      case 'delete':
        return {
          type: 'delete',
          position: parseInt(change.path.split(':')[0], 10),
          timestamp,
          siteId: this.siteId
        };
      default:
        throw new Error(`Unsupported change type: ${change.type}`);
    }
  }

  private transformOperation(op: CRDTOperation): CRDTOperation {
    // Transform against concurrent operations
    const concurrent = this.state.changes.filter(change => 
      new Date(change.timestamp).getTime() > op.timestamp &&
      change.userId !== op.siteId
    );

    return concurrent.reduce((transformed, change) => {
      const concurrentOp = this.changeToCRDT(change);
      return this.transformPair(transformed, concurrentOp);
    }, op);
  }

  private transformPair(op1: CRDTOperation, op2: CRDTOperation): CRDTOperation {
    // Implement OT transformation rules
    if (op1.type === 'insert' && op2.type === 'insert') {
      if (op2.position <= op1.position) {
        return { ...op1, position: op1.position + 1 };
      }
    } else if (op1.type === 'delete' && op2.type === 'insert') {
      if (op2.position < op1.position) {
        return { ...op1, position: op1.position + 1 };
      }
    } else if (op1.type === 'insert' && op2.type === 'delete') {
      if (op2.position < op1.position) {
        return { ...op1, position: op1.position - 1 };
      }
    } else if (op1.type === 'delete' && op2.type === 'delete') {
      if (op2.position < op1.position) {
        return { ...op1, position: op1.position - 1 };
      }
    }

    return op1;
  }

  broadcastChange(change: Change): void {
    const message: SyncMessage = {
      type: 'change',
      data: change,
      source: this.siteId,
      timestamp: new Date().toISOString(),
      vector: this.vector
    };

    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
      this.pendingChanges.set(change.id, change);
    } else {
      this.offlineChanges.push(change);
    }
  }

  private processOfflineChanges(): void {
    while (this.offlineChanges.length > 0) {
      const change = this.offlineChanges.shift();
      if (change) {
        this.broadcastChange(change);
      }
    }
  }

  private syncState(): void {
    const message: SyncMessage = {
      type: 'state',
      data: this.state,
      source: this.siteId,
      timestamp: new Date().toISOString(),
      vector: this.vector
    };

    this.ws.send(JSON.stringify(message));
  }

  getState(): SyncState {
    return this.state;
  }

  getPendingChanges(): Change[] {
    return Array.from(this.pendingChanges.values());
  }

  getVector(): Map<string, number> {
    return this.vector;
  }

  isConnected(): boolean {
    return this.ws.readyState === WebSocket.OPEN;
  }

  disconnect(): void {
    this.ws.close();
  }
} 