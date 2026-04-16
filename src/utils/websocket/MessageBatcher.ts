import { logger } from '@/utils/websocket/logging/logger';
import { performanceMonitor } from '@/utils/websocket/performance/monitor';

interface BatchedMessage {
  type: string;
  payload: any;
  timestamp: number;
}

interface BatchConfig {
  maxBatchSize: number;
  maxBatchDelay: number;
  compressionThreshold: number;
}

const DEFAULT_CONFIG: BatchConfig = {
  maxBatchSize: 100,
  maxBatchDelay: 50, // milliseconds
  compressionThreshold: 1024 // bytes
};

export class MessageBatcher {
  private messageQueue: BatchedMessage[];
  private config: BatchConfig;
  private batchTimeout: NodeJS.Timeout | null;
  private onBatchReady: (messages: BatchedMessage[]) => void;

  constructor(
    onBatchReady: (messages: BatchedMessage[]) => void,
    config: Partial<BatchConfig> = {}
  ) {
    this.messageQueue = [];
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.batchTimeout = null;
    this.onBatchReady = onBatchReady;
  }

  public addMessage(type: string, payload: any): void {
    performanceMonitor.mark('message-batch-add-start');

    try {
      const message: BatchedMessage = {
        type,
        payload,
        timestamp: Date.now()
      };

      this.messageQueue.push(message);

      // Start batch timer if not already running
      if (!this.batchTimeout) {
        this.batchTimeout = setTimeout(
          () => this.processBatch(),
          this.config.maxBatchDelay
        );
      }

      // Process immediately if batch size threshold is reached
      if (this.messageQueue.length >= this.config.maxBatchSize) {
        this.processBatch();
      }

      performanceMonitor.mark('message-batch-add-end');
      performanceMonitor.measure(
        'message-batch-add',
        'message-batch-add-start',
        'message-batch-add-end'
      );
    } catch (error) {
      logger.error('Error adding message to batch', { error, type, payload });
      throw error;
    }
  }

  private processBatch(): void {
    performanceMonitor.mark('message-batch-process-start');

    try {
      if (this.batchTimeout) {
        clearTimeout(this.batchTimeout);
        this.batchTimeout = null;
      }

      if (this.messageQueue.length === 0) {return;}

      // Group similar messages
      const groupedMessages = this.groupMessages(this.messageQueue);
      
      // Optimize payload size
      const optimizedMessages = this.optimizePayloads(groupedMessages);

      // Send batch
      this.onBatchReady(optimizedMessages);

      // Clear queue
      this.messageQueue = [];

      performanceMonitor.mark('message-batch-process-end');
      performanceMonitor.measure(
        'message-batch-process',
        'message-batch-process-start',
        'message-batch-process-end'
      );
    } catch (error) {
      logger.error('Error processing message batch', { error });
      throw error;
    }
  }

  private groupMessages(messages: BatchedMessage[]): BatchedMessage[] {
    // Group messages by type
    const groups = new Map<string, BatchedMessage[]>();

    messages.forEach(message => {
      const existing = groups.get(message.type) || [];
      groups.set(message.type, [...existing, message]);
    });

    // Combine messages of the same type where possible
    const result: BatchedMessage[] = [];

    groups.forEach((groupMessages, type) => {
      switch (type) {
        case 'cursor':
          // Only keep latest cursor position per user
          const cursorsByUser = new Map();
          groupMessages.forEach(msg => {
            cursorsByUser.set(msg.payload.userId, msg);
          });
          result.push(...Array.from(cursorsByUser.values()));
          break;

        case 'edit':
          // Combine consecutive edits if possible
          const combinedEdits = this.combineEdits(groupMessages);
          result.push(...combinedEdits);
          break;

        default:
          // Keep other message types as is
          result.push(...groupMessages);
      }
    });

    return result;
  }

  private combineEdits(messages: BatchedMessage[]): BatchedMessage[] {
    if (messages.length <= 1) {return messages;}

    const result: BatchedMessage[] = [];
    let current = messages[0];

    for (let i = 1; i < messages.length; i++) {
      const next = messages[i];

      // Try to combine if edits are adjacent
      if (
        current.payload.position + current.payload.text.length ===
        next.payload.position
      ) {
        current = {
          type: 'edit',
          payload: {
            ...current.payload,
            text: current.payload.text + next.payload.text
          },
          timestamp: next.timestamp
        };
      } else {
        result.push(current);
        current = next;
      }
    }

    result.push(current);
    return result;
  }

  private optimizePayloads(messages: BatchedMessage[]): BatchedMessage[] {
    return messages.map(message => {
      const size = JSON.stringify(message).length;

      if (size >= this.config.compressionThreshold) {
        return {
          ...message,
          payload: this.optimizePayload(message.payload)
        };
      }

      return message;
    });
  }

  private optimizePayload(payload: any): any {
    // Remove unnecessary fields
    const { __typename, ...rest } = payload;

    // Optimize specific payload types
    if ('cursor' in rest) {
      // Round cursor positions to integers
      rest.cursor = Math.round(rest.cursor);
    }

    if ('selection' in rest) {
      // Round selection positions to integers
      rest.selection = {
        start: Math.round(rest.selection.start),
        end: Math.round(rest.selection.end)
      };
    }

    return rest;
  }

  public flush(): void {
    this.processBatch();
  }

  public clear(): void {
    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
      this.batchTimeout = null;
    }
    this.messageQueue = [];
  }

  public getStats(): {
    queueSize: number;
    oldestMessage: number | null;
    batchPending: boolean;
  } {
    const oldestMessage = this.messageQueue[0]?.timestamp || null;

    return {
      queueSize: this.messageQueue.length,
      oldestMessage,
      batchPending: this.batchTimeout !== null
    };
  }
} 
