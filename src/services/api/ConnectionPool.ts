import { devLogger } from '@/services/api/utils/devLogger';
import { PerformanceMonitor } from '@/services/api/utils/performanceMonitor';

interface ConnectionPoolConfig {
  maxConnections: number;
  idleTimeout: number;
  acquireTimeout: number;
}

interface PooledConnection {
  id: string;
  connection: any;
  lastUsed: number;
  inUse: boolean;
}

export class ConnectionPool {
  private config: ConnectionPoolConfig;
  private pool: Map<string, PooledConnection>;
  private waitingQueue: Array<{
    resolve: (connection: any) => void;
    reject: (error: Error) => void;
    timeout: NodeJS.Timeout;
  }>;
  private cleanupInterval: NodeJS.Timeout;

  constructor(config: ConnectionPoolConfig) {
    this.config = config;
    this.pool = new Map();
    this.waitingQueue = [];
    this.startCleanupInterval();
  }

  public async acquire(): Promise<any> {
    // Try to get an idle connection
    const idleConnection = this.getIdleConnection();
    if (idleConnection) {
      return this.prepareConnection(idleConnection);
    }

    // Create new connection if pool is not full
    if (this.pool.size < this.config.maxConnections) {
      const newConnection = await this.createConnection();
      return this.prepareConnection(newConnection);
    }

    // Wait for a connection to become available
    return this.enqueueRequest();
  }

  public async release(connection: any): Promise<void> {
    const pooledConnection = Array.from(this.pool.values()).find(
      pc => pc.connection === connection
    );

    if (!pooledConnection) {
      devLogger.warn('Attempting to release unknown connection');
      return;
    }

    pooledConnection.inUse = false;
    pooledConnection.lastUsed = Date.now();

    // Check if there are waiting requests
    if (this.waitingQueue.length > 0) {
      const nextRequest = this.waitingQueue.shift();
      if (nextRequest) {
        clearTimeout(nextRequest.timeout);
        nextRequest.resolve(await this.prepareConnection(pooledConnection));
      }
    }

    PerformanceMonitor.recordMetric('connection_released', 1);
  }

  private getIdleConnection(): PooledConnection | undefined {
    return Array.from(this.pool.values()).find(
      connection => !connection.inUse
    );
  }

  private async createConnection(): Promise<PooledConnection> {
    const id = `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      // Create actual connection (implementation depends on the database/service)
      const connection = {}; // Replace with actual connection creation

      const pooledConnection: PooledConnection = {
        id,
        connection,
        lastUsed: Date.now(),
        inUse: false,
      };

      this.pool.set(id, pooledConnection);
      PerformanceMonitor.recordMetric('connection_created', 1);

      return pooledConnection;
    } catch (error) {
      devLogger.error('Failed to create connection', { error });
      throw new Error('Connection creation failed');
    }
  }

  private async prepareConnection(pooledConnection: PooledConnection): Promise<any> {
    pooledConnection.inUse = true;
    pooledConnection.lastUsed = Date.now();
    
    try {
      // Verify connection is still valid
      await this.validateConnection(pooledConnection.connection);
      
      PerformanceMonitor.recordMetric('connection_acquired', 1);
      return pooledConnection.connection;
    } catch (error) {
      // Connection is invalid, remove it and create a new one
      this.pool.delete(pooledConnection.id);
      const newConnection = await this.createConnection();
      return this.prepareConnection(newConnection);
    }
  }

  private async validateConnection(connection: any): Promise<void> {
    // Implement connection validation logic
    // This could be a ping or simple query to verify the connection is alive
  }

  private enqueueRequest(): Promise<any> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        const index = this.waitingQueue.findIndex(
          request => request.reject === reject
        );
        if (index !== -1) {
          this.waitingQueue.splice(index, 1);
          reject(new Error('Connection acquire timeout'));
          PerformanceMonitor.recordMetric('connection_acquire_timeout', 1);
        }
      }, this.config.acquireTimeout);

      this.waitingQueue.push({ resolve, reject, timeout });
      PerformanceMonitor.recordMetric('connection_request_queued', 1);
    });
  }

  private startCleanupInterval(): void {
    // Clean up idle connections every minute
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 60000);
  }

  private cleanup(): void {
    const now = Date.now();
    let closedCount = 0;

    for (const [id, connection] of this.pool.entries()) {
      if (!connection.inUse && (now - connection.lastUsed) > this.config.idleTimeout) {
        // Close and remove idle connection
        this.closeConnection(connection.connection);
        this.pool.delete(id);
        closedCount++;
      }
    }

    if (closedCount > 0) {
      devLogger.info('Cleaned up idle connections', { closedCount });
      PerformanceMonitor.recordMetric('idle_connections_closed', closedCount);
    }
  }

  private closeConnection(connection: any): void {
    // Implement connection closing logic
    // This depends on the type of connection being managed
  }

  public getActiveConnections(): number {
    return Array.from(this.pool.values()).filter(conn => conn.inUse).length;
  }

  public getTotalConnections(): number {
    return this.pool.size;
  }

  public getWaitingRequests(): number {
    return this.waitingQueue.length;
  }

  public updateConfig(config: Partial<ConnectionPoolConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };
  }

  public cleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }

    // Close all connections
    for (const connection of this.pool.values()) {
      this.closeConnection(connection.connection);
    }
    this.pool.clear();

    // Clear waiting queue
    for (const request of this.waitingQueue) {
      clearTimeout(request.timeout);
      request.reject(new Error('Connection pool is shutting down'));
    }
    this.waitingQueue = [];
  }
} 
