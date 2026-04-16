import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';
import { ErrorEvent, WebSocket } from 'ws';
import { metrics } from '../observability/monitoring';
import { MessageQueue } from './messageQueue';
import {
  AnalysisCompletePayload,
  AnalysisErrorPayload,
  AnalysisProgressPayload,
  AnalysisRequestPayload,
  WebSocketMessage,
  WebSocketMessageSchema,
} from './types';

export class AnalysisWebSocket extends EventEmitter {
  private ws: WebSocket | null = null;
  private readonly url: string;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;
  private messageQueue: MessageQueue;
  private processingQueue = false;

  constructor(url: string) {
    super();
    this.url = url;
    this.messageQueue = new MessageQueue();
  }

  connect(): void {
    this.ws = new WebSocket(this.url);
    metrics.recordMetric('websocket_connection_attempt', 1);

    this.ws.on('open', () => {
      metrics.recordMetric('websocket_connected', 1);
      this.reconnectAttempts = 0;
      this.emit('connected');
      this.processQueue();
    });

    this.ws.on('message', (data: Buffer | string) => {
      try {
        const parsed = JSON.parse(data.toString());
        const result = WebSocketMessageSchema.safeParse(parsed);

        if (!result.success) {
          metrics.recordMetric('websocket_invalid_message', 1);
          console.error('Invalid message format:', result.error);
          return;
        }

        const message = result.data as WebSocketMessage;
        this.handleMessage(message);
      } catch (error) {
        metrics.recordMetric('websocket_message_parse_error', 1);
        console.error('Failed to parse WebSocket message:', error);
      }
    });

    this.setupErrorHandling();
  }

  async sendAnalysisRequest(
    text: string,
    options?: AnalysisRequestPayload['options']
  ): Promise<string> {
    const message: WebSocketMessage<AnalysisRequestPayload> = {
      type: 'ANALYSIS_REQUEST',
      payload: { text, options },
      timestamp: Date.now(),
      id: uuidv4(),
    };

    if (!this.isConnected()) {
      return this.queueMessage(message);
    }

    try {
      await this.sendMessage(message);
      return message.id;
    } catch (error) {
      return this.queueMessage(message);
    }
  }

  private async sendMessage(message: WebSocketMessage): Promise<void> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket not connected');
    }

    return new Promise<void>((resolve, reject) => {
      this.ws!.send(JSON.stringify(message), (wsError?: Error) => {
        if (wsError) {
          metrics.recordMetric('websocket_send_error', 1);
          reject(wsError);
        } else {
          metrics.recordMetric('websocket_message_sent', 1, {
            type: message.type,
          });
          resolve();
        }
      });
    });
  }

  private queueMessage(message: WebSocketMessage): string {
    metrics.recordMetric('websocket_message_queued', 1, {
      type: message.type,
    });
    return this.messageQueue.enqueue(message);
  }

  private async processQueue(): Promise<void> {
    if (this.processingQueue || !this.isConnected()) return;

    this.processingQueue = true;
    metrics.recordMetric('websocket_queue_processing_started', 1);

    try {
      while (this.isConnected()) {
        const message = this.messageQueue.peek();
        if (!message) break;

        try {
          await this.sendMessage(message);
          this.messageQueue.dequeue();
        } catch (error) {
          this.messageQueue.markMessageFailed(message.id);
          break;
        }
      }
    } finally {
      this.processingQueue = false;
      metrics.recordMetric('websocket_queue_processing_completed', 1);
    }
  }

  private handleMessage(message: WebSocketMessage): void {
    metrics.recordMetric('websocket_message_received', 1, {
      type: message.type,
    });

    switch (message.type) {
      case 'ANALYSIS_PROGRESS':
        this.emit('progress', message.payload as AnalysisProgressPayload);
        break;
      case 'ANALYSIS_COMPLETE':
        this.emit('complete', message.payload as AnalysisCompletePayload);
        break;
      case 'ANALYSIS_ERROR':
        const error = message.payload as AnalysisErrorPayload;
        this.emit('error', new Error(error.message));
        metrics.recordMetric('websocket_analysis_error', 1, {
          code: error.code,
        });
        break;
      default:
        metrics.recordMetric('websocket_unknown_message_type', 1);
        console.warn('Unknown message type received:', message.type);
    }
  }

  private setupErrorHandling(): void {
    if (!this.ws) return;

    this.ws.on('error', (wsError: ErrorEvent) => {
      metrics.recordMetric('websocket_error', 1);
      console.error('WebSocket error:', wsError);
      this.emit('error', new Error(wsError.message));
    });

    this.ws.on('close', () => {
      metrics.recordMetric('websocket_closed', 1);
      console.warn('WebSocket closed');
      this.handleReconnect();
    });
  }

  private handleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      metrics.recordMetric('websocket_max_reconnect_attempts', 1);
      this.emit('error', new Error('Max reconnection attempts reached'));
      return;
    }

    this.reconnectAttempts++;
    const delay = 1000 * Math.pow(2, this.reconnectAttempts);

    metrics.recordMetric('websocket_reconnect_attempt', 1, {
      attempt: this.reconnectAttempts.toString(),
      delay: delay.toString(),
    });

    setTimeout(() => this.connect(), delay);
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  getQueueStats() {
    return this.messageQueue.getStats();
  }

  dispose(): void {
    this.ws?.close();
    this.messageQueue.dispose();
    this.removeAllListeners();
  }
}
