import { WebSocket } from 'ws';
import { EventEmitter } from 'events';
import { logger } from '@/utils/websocket/logging/logger';
import { performanceMonitor } from '@/utils/websocket/performance/monitor';

interface PooledConnection {
  ws: WebSocket;
  lastUsed: number;
  isAvailable: boolean;
  messageQueue: any[];
}

interface PoolConfig {
  minConnections: number;
  maxConnections: number;
  idleTimeout: number;
  acquireTimeout: number;
  retryInterval: number;
  maxRetries: number;
}

const DEFAULT_CONFIG: PoolConfig = {
  minConnections: 2,
  maxConnections: 10,
  idleTimeout: 30000, // 30 seconds
  acquireTimeout: 5000, // 5 seconds
  retryInterval: 1000, // 1 second
  maxRetries: 3
};

export class ConnectionPool extends EventEmitter {
  private connections: Map<string, PooledConnection>;
  private config: PoolConfig;
  private url: string;
  private maintenanceInterval: NodeJS.Timeout | null;

  constructor(url: string, config: Partial<PoolConfig> = {}) {
    super();
    this.url = url;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.connections = new Map();
    this.maintenanceInterval = null;
    this.initialize();
  }

  private async initialize(): Promise<void> {
    performanceMonitor.mark('connection-pool-init-start');

    try {
      // Initialize minimum connections
      const initPromises = Array(this.config.minConnections)
        .fill(0)
        .map(() => this.createConnection());

      await Promise.all(initPromises);

      // Start maintenance routine
      this.maintenanceInterval = setInterval(
        () => this.performMaintenance(),
        this.config.idleTimeout / 2
      );

      performanceMonitor.mark('connection-pool-init-end');
      performanceMonitor.measure(
        'connection-pool-initialization',
        'connection-pool-init-start',
        'connection-pool-init-end'
      );
    } catch (error) {
      logger.error('Failed to initialize connection pool', { error });
      throw error;
    }
  }

  private async createConnection(): Promise<string> {
    return new Promise((resolve, reject) => {
      try {
        const ws = new WebSocket(this.url);
        const id = Math.random().toString(36).substring(2, 15);

        const connection: PooledConnection = {
          ws,
          lastUsed: Date.now(),
          isAvailable: true,
          messageQueue: []
        };

        ws.on('open', () => {
          this.connections.set(id, connection);
          resolve(id);
        });

        ws.on('close', () => {
          this.handleConnectionClose(id);
        });

        ws.on('error', (error) => {
          logger.error('WebSocket connection error', { id, error });
          this.handleConnectionError(id, error);
        });

        // Set up message batching
        ws.on('message', (data) => {
          connection.messageQueue.push(data);
          this.processBatchedMessages(id);
        });

      } catch (error) {
        reject(error);
      }
    });
  }

  private async processBatchedMessages(connectionId: string): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (!connection) {return;}

    // Process messages in batches
    if (connection.messageQueue.length > 0) {
      const messages = [...connection.messageQueue];
      connection.messageQueue = [];

      this.emit('messages', messages);
    }
  }

  public async acquire(): Promise<WebSocket> {
    performanceMonitor.mark('connection-acquire-start');

    try {
      // Find available connection
      const availableConnection = Array.from(this.connections.entries()).find(
        ([_, conn]) => conn.isAvailable
      );

      if (availableConnection) {
        const [id, connection] = availableConnection;
        connection.isAvailable = false;
        connection.lastUsed = Date.now();
        
        performanceMonitor.mark('connection-acquire-end');
        performanceMonitor.measure(
          'connection-acquire',
          'connection-acquire-start',
          'connection-acquire-end'
        );

        return connection.ws;
      }

      // Create new connection if possible
      if (this.connections.size < this.config.maxConnections) {
        const id = await this.createConnection();
        const connection = this.connections.get(id)!;
        connection.isAvailable = false;
        return connection.ws;
      }

      // Wait for available connection
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Connection acquire timeout'));
        }, this.config.acquireTimeout);

        const checkAvailable = setInterval(() => {
          const available = Array.from(this.connections.entries()).find(
            ([_, conn]) => conn.isAvailable
          );

          if (available) {
            clearTimeout(timeout);
            clearInterval(checkAvailable);
            const [id, connection] = available;
            connection.isAvailable = false;
            connection.lastUsed = Date.now();
            resolve(connection.ws);
          }
        }, 100);
      });
    } catch (error) {
      logger.error('Failed to acquire connection', { error });
      throw error;
    }
  }

  public release(ws: WebSocket): void {
    const connection = Array.from(this.connections.entries()).find(
      ([_, conn]) => conn.ws === ws
    );

    if (connection) {
      const [id, conn] = connection;
      conn.isAvailable = true;
      conn.lastUsed = Date.now();
    }
  }

  private handleConnectionClose(id: string): void {
    const connection = this.connections.get(id);
    if (!connection) {return;}

    this.connections.delete(id);

    // Maintain minimum connections
    if (this.connections.size < this.config.minConnections) {
      this.createConnection().catch(error => {
        logger.error('Failed to create replacement connection', { error });
      });
    }
  }

  private handleConnectionError(id: string, error: Error): void {
    logger.error('Connection error', { id, error });
    this.handleConnectionClose(id);
  }

  private async performMaintenance(): Promise<void> {
    const now = Date.now();

    // Close idle connections above minimum
    if (this.connections.size > this.config.minConnections) {
      for (const [id, connection] of this.connections.entries()) {
        if (
          connection.isAvailable &&
          now - connection.lastUsed > this.config.idleTimeout &&
          this.connections.size > this.config.minConnections
        ) {
          connection.ws.close();
          this.connections.delete(id);
        }
      }
    }

    // Ensure minimum connections
    if (this.connections.size < this.config.minConnections) {
      try {
        await this.createConnection();
      } catch (error) {
        logger.error('Failed to create connection during maintenance', { error });
      }
    }
  }

  public async shutdown(): Promise<void> {
    if (this.maintenanceInterval) {
      clearInterval(this.maintenanceInterval);
    }

    // Close all connections
    const closePromises = Array.from(this.connections.values()).map(
      connection => new Promise<void>(resolve => {
        connection.ws.on('close', () => resolve());
        connection.ws.close();
      })
    );

    await Promise.all(closePromises);
    this.connections.clear();
  }

  public getStats(): {
    total: number;
    available: number;
    inUse: number;
  } {
    const total = this.connections.size;
    const available = Array.from(this.connections.values()).filter(
      conn => conn.isAvailable
    ).length;

    return {
      total,
      available,
      inUse: total - available
    };
  }
} 
