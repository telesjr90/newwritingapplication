import { useCallback, useEffect, useRef, useState } from 'react';
import { AnalysisUpdate } from '../services/dramaticaAnalysis';
import { createLogger } from '../utils/logger';

const logger = createLogger('hooks:useDramaticaWebSocket');

interface UseDramaticaWebSocketOptions {
  analysisId?: string;
  onUpdate?: (update: AnalysisUpdate) => void;
  onError?: (error: Error) => void;
  onComplete?: () => void;
  autoReconnect?: boolean;
  maxReconnectAttempts?: number;
}

export function useDramaticaWebSocket({
  analysisId,
  onUpdate,
  onError,
  onComplete,
  autoReconnect = true,
  maxReconnectAttempts = 5,
}: UseDramaticaWebSocketOptions) {
  const [connected, setConnected] = useState(false);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const connect = useCallback(() => {
    if (!analysisId) return;

    try {
      const wsUrl = `wss://api.dramatica-analysis.com/v1/analysis/${analysisId}/stream`;
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        setConnected(true);
        setReconnectAttempts(0);
        logger.info(`WebSocket connected for analysis: ${analysisId}`);
      };

      wsRef.current.onclose = () => {
        setConnected(false);
        logger.info(`WebSocket disconnected for analysis: ${analysisId}`);

        if (autoReconnect && reconnectAttempts < maxReconnectAttempts) {
          const timeout = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
          reconnectTimeoutRef.current = setTimeout(() => {
            setReconnectAttempts(prev => prev + 1);
            connect();
          }, timeout);
        }
      };

      wsRef.current.onerror = (event: Event) => {
        const error = new Error('WebSocket error');
        logger.error('WebSocket connection error', error);
        onError?.(error);
      };

      wsRef.current.onmessage = (event: MessageEvent) => {
        try {
          const update = JSON.parse(event.data) as AnalysisUpdate;

          onUpdate?.(update);

          if (update.status === 'completed') {
            onComplete?.();
          } else if (update.status === 'error') {
            onError?.(new Error(update.error || 'Unknown analysis error'));
          }
        } catch (error) {
          logger.error('Error processing WebSocket message', error as Error);
          onError?.(error as Error);
        }
      };
    } catch (error) {
      logger.error('Error creating WebSocket connection', error as Error);
      onError?.(error as Error);
    }
  }, [
    analysisId,
    onUpdate,
    onError,
    onComplete,
    autoReconnect,
    maxReconnectAttempts,
    reconnectAttempts,
  ]);

  useEffect(() => {
    if (analysisId) {
      connect();
    }

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [analysisId, connect]);

  return {
    connected,
    reconnectAttempts,
  };
}
