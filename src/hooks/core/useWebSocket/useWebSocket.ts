import { WEBSOCKET_CONFIG } from '@/config/websocket';
import { throughlineAnalysisService } from '@/services/throughlineAnalysis';
import { AnalysisUpdate } from '@/types/throughline';
import { useCallback, useEffect, useState } from 'react';

interface WebSocketOptions<T> {
  onMessage?: (data: T) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
  autoReconnect?: boolean;
  maxReconnectAttempts?: number;
}

export function useWebSocket<T = AnalysisUpdate>(
  url: string = WEBSOCKET_CONFIG.url,
  options: WebSocketOptions<T> = {}
) {
  const [connected, setConnected] = useState(false);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const { onMessage, onConnect, onDisconnect, onError } = options;
  const {
    autoReconnect = WEBSOCKET_CONFIG.reconnectOptions.autoReconnect,
    maxReconnectAttempts = WEBSOCKET_CONFIG.reconnectOptions.maxReconnectAttempts,
  } = options;

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout | null = null;

    const connect = () => {
      try {
        ws = new WebSocket(url);

        ws.onopen = () => {
          setConnected(true);
          setReconnectAttempts(0);
          onConnect?.();
        };

        ws.onclose = () => {
          setConnected(false);
          onDisconnect?.();

          if (autoReconnect && reconnectAttempts < maxReconnectAttempts) {
            const timeout = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
            reconnectTimeout = setTimeout(() => {
              setReconnectAttempts(prev => prev + 1);
              connect();
            }, timeout);
          }
        };

        ws.onerror = (event: Event) => {
          onError?.(event);
        };

        ws.onmessage = (event: MessageEvent) => {
          try {
            const data = JSON.parse(event.data);
            onMessage?.(data as T);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };
      } catch (error) {
        console.error('Failed to establish WebSocket connection:', error);
        onError?.(new Event('error'));
      }
    };

    connect();

    return () => {
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
      if (ws) {
        ws.close();
      }
    };
  }, [
    url,
    onMessage,
    onConnect,
    onDisconnect,
    onError,
    autoReconnect,
    maxReconnectAttempts,
    reconnectAttempts,
  ]);

  const sendMessage = useCallback((data: T) => {
    throughlineAnalysisService.sendUpdate(data as unknown as AnalysisUpdate);
  }, []);

  return {
    connected,
    sendMessage,
    reconnectAttempts,
  };
}
