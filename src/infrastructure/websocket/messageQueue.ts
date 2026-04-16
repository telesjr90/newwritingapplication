import { v4 as uuidv4 } from 'uuid';
import { metrics } from '../observability/monitoring';
import { MessageQueueStats, QueuedMessage, WebSocketMessage } from './types';

const QUEUE_STORAGE_KEY = 'websocket_message_queue';
const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY_MS = 5000;

export class MessageQueue {
  private queue: QueuedMessage[] = [];
  private isProcessing = false;
  private retryTimeouts: Map<string, NodeJS.Timeout> = new Map();

  constructor() {
    this.loadQueue();
    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);
  }

  enqueue<T>(message: Omit<WebSocketMessage<T>, 'id' | 'timestamp'>): string {
    const queuedMessage: QueuedMessage<T> = {
      ...message,
      id: uuidv4(),
      timestamp: Date.now(),
      retryCount: 0,
    };

    this.queue.push(queuedMessage);
    this.saveQueue();
    this.recordMetrics();

    return queuedMessage.id;
  }

  dequeue(): QueuedMessage | undefined {
    const message = this.queue.shift();
    if (message) {
      this.saveQueue();
      this.recordMetrics();
    }
    return message;
  }

  peek(): QueuedMessage | undefined {
    return this.queue[0];
  }

  getStats(): MessageQueueStats {
    const stats: MessageQueueStats = {
      totalMessages: this.queue.length,
      oldestMessage: this.queue[0]?.timestamp,
      byType: {},
    };

    this.queue.forEach(msg => {
      stats.byType[msg.type] = (stats.byType[msg.type] || 0) + 1;
    });

    return stats;
  }

  clear(): void {
    this.queue = [];
    this.saveQueue();
    this.recordMetrics();
  }

  markMessageFailed(id: string): void {
    const message = this.queue.find(msg => msg.id === id);
    if (!message) return;

    message.retryCount++;
    message.lastAttempt = Date.now();

    if (message.retryCount < MAX_RETRY_ATTEMPTS) {
      const timeout = setTimeout(() => {
        this.retryMessage(id);
      }, RETRY_DELAY_MS * Math.pow(2, message.retryCount - 1));

      this.retryTimeouts.set(id, timeout);
    } else {
      // Message failed permanently
      this.removeMessage(id);
      metrics.recordMetric('websocket_message_permanent_failure', 1, {
        type: message.type,
      });
    }

    this.saveQueue();
    this.recordMetrics();
  }

  private retryMessage(id: string): void {
    const index = this.queue.findIndex(msg => msg.id === id);
    if (index === -1) return;

    // Move message to front of queue for retry
    const [message] = this.queue.splice(index, 1);
    this.queue.unshift(message);

    this.retryTimeouts.delete(id);
    this.saveQueue();
    this.recordMetrics();
  }

  private removeMessage(id: string): void {
    const index = this.queue.findIndex(msg => msg.id === id);
    if (index !== -1) {
      this.queue.splice(index, 1);
      this.saveQueue();
      this.recordMetrics();
    }
  }

  private handleOnline = (): void => {
    metrics.recordMetric('websocket_connection_restored', 1);
    this.processQueue();
  };

  private handleOffline = (): void => {
    metrics.recordMetric('websocket_connection_lost', 1);
  };

  private async processQueue(): Promise<void> {
    if (this.isProcessing || !navigator.onLine) return;

    this.isProcessing = true;
    metrics.recordMetric('websocket_queue_processing_started', 1);

    try {
      while (this.queue.length > 0 && navigator.onLine) {
        // Actual message processing will be handled by the WebSocket class
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    } finally {
      this.isProcessing = false;
      metrics.recordMetric('websocket_queue_processing_completed', 1);
    }
  }

  private saveQueue(): void {
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(this.queue));
    } catch (error) {
      console.error('Failed to save message queue:', error);
      metrics.recordMetric('websocket_queue_save_failed', 1);
    }
  }

  private loadQueue(): void {
    try {
      const saved = localStorage.getItem(QUEUE_STORAGE_KEY);
      if (saved) {
        this.queue = JSON.parse(saved);
        this.recordMetrics();
      }
    } catch (error) {
      console.error('Failed to load message queue:', error);
      metrics.recordMetric('websocket_queue_load_failed', 1);
    }
  }

  private recordMetrics(): void {
    const stats = this.getStats();
    metrics.recordMetric('websocket_queue_size', stats.totalMessages);

    Object.entries(stats.byType).forEach(([type, count]) => {
      metrics.recordMetric('websocket_queue_by_type', count, { type });
    });
  }

  dispose(): void {
    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);
    this.retryTimeouts.forEach(timeout => clearTimeout(timeout));
    this.retryTimeouts.clear();
  }
}
