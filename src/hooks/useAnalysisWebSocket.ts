import { loggingService } from '@/hooks/infrastructure/observability/logging/logging-service';
import { AnalysisResult } from '@/hooks/types/analysis';
import { useCallback, useEffect, useRef, useState } from 'react';

interface WebSocketMessage {
  type: 'analysis_update' | 'error' | 'status';
  payload: any;
}

export interface UseAnalysisWebSocketOptions {
  url: string;
  onAnalysisUpdate?: (analysis: AnalysisResult) => void;
  onError?: (error: Error) => void;
  onStatusChange?: (status: WebSocket['readyState']) => void;
  autoReconnect?: boolean;
  maxReconnectAttempts?: number;
}

export function useAnalysisWebSocket({
  url,
  onAnalysisUpdate,
  onError,
  onStatusChange,
  autoReconnect = true,
  maxReconnectAttempts = 5,
}: UseAnalysisWebSocketOptions) {
  const [status, setStatus] = useState<WebSocket['readyState']>(WebSocket.CLOSED);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = useRef<number>(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const connect = useCallback(() => {
    try {
      wsRef.current = new WebSocket(url);

      wsRef.current.onopen = () => {
        setStatus(WebSocket.OPEN);
        reconnectAttemptsRef.current = 0;
        onStatusChange?.(WebSocket.OPEN);
        loggingService.info('WebSocket connection established', { url });
      };

      wsRef.current.onclose = () => {
        setStatus(WebSocket.CLOSED);
        onStatusChange?.(WebSocket.CLOSED);
        loggingService.info('WebSocket connection closed', { url });

        if (autoReconnect && reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptsRef.current++;
            connect();
          }, Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000));
        }
      };

      wsRef.current.onerror = event => {
        const error = new Error('WebSocket error');
        loggingService.error('WebSocket error occurred', error, { url });
        onError?.(error);
      };

      wsRef.current.onmessage = event => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);

          switch (message.type) {
            case 'analysis_update':
              onAnalysisUpdate?.(message.payload as AnalysisResult);
              break;
            case 'error':
              const error = new Error(message.payload.message);
              loggingService.error('Analysis error received', error, message.payload);
              onError?.(error);
              break;
            case 'status':
              // Handle status updates if needed
              break;
            default:
              loggingService.warn('Unknown message type received', {
                type: message.type,
              });
          }
        } catch (error) {
          loggingService.error('Error processing WebSocket message', error as Error);
          onError?.(error as Error);
        }
      };
    } catch (error) {
      loggingService.error('Error creating WebSocket connection', error as Error);
      onError?.(error as Error);
    }
  }, [url, onAnalysisUpdate, onError, onStatusChange, autoReconnect, maxReconnectAttempts]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  const send = useCallback((data: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    } else {
      loggingService.warn('Attempted to send message while WebSocket is not open', {
        readyState: wsRef.current?.readyState,
      });
    }
  }, []);

  return {
    status,
    send,
    isConnected: status === WebSocket.OPEN,
  };
}
