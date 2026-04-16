import { useCallback } from 'react';
import { useError } from '@/hooks/useError';
import { useWebSocket } from '@/hooks/providers/WebSocketProvider';
import { AppError, ErrorContext } from '@/hooks/errors/AppError';
import { ERROR_CODES } from '@/hooks/constants/errors';

interface WebSocketErrorHandler {
  handleConnectionError: (error: Error) => void;
  handleMessageError: (error: Error, messageId?: string) => void;
  handleCloseError: (event: CloseEvent) => void;
  createWebSocketError: (
    message: string,
    code?: keyof typeof ERROR_CODES,
    context?: Omit<ErrorContext, 'code'>
  ) => AppError;
}

export const useWebSocketError = (componentName?: string): WebSocketErrorHandler => {
  const { status, retryConnection } = useWebSocket();
  const { handleError, createError } = useError({
    component: componentName,
    action: 'websocket',
  });

  const handleConnectionError = useCallback(
    (error: Error) => {
      handleError(error, {
        code: ERROR_CODES.WEBSOCKET_CONNECTION_ERROR,
        data: {
          connectionStatus: status,
          timestamp: Date.now(),
        },
      });

      // Attempt to reconnect
      retryConnection().catch((reconnectError) => {
        handleError(reconnectError, {
          code: ERROR_CODES.WEBSOCKET_CONNECTION_ERROR,
          data: {
            connectionStatus: status,
            timestamp: Date.now(),
            isReconnectAttempt: true,
          },
        });
      });
    },
    [handleError, status, retryConnection]
  );

  const handleMessageError = useCallback(
    (error: Error, messageId?: string) => {
      handleError(error, {
        code: ERROR_CODES.WEBSOCKET_MESSAGE_ERROR,
        data: {
          messageId,
          connectionStatus: status,
          timestamp: Date.now(),
        },
      });
    },
    [handleError, status]
  );

  const handleCloseError = useCallback(
    (event: CloseEvent) => {
      handleError(new Error(`WebSocket closed: ${event.reason || 'Unknown reason'}`), {
        code: ERROR_CODES.WEBSOCKET_CLOSE_ERROR,
        data: {
          closeCode: event.code,
          closeReason: event.reason,
          wasClean: event.wasClean,
          connectionStatus: status,
          timestamp: Date.now(),
        },
      });

      // Attempt to reconnect if the close was not clean
      if (!event.wasClean) {
        retryConnection().catch((reconnectError) => {
          handleError(reconnectError, {
            code: ERROR_CODES.WEBSOCKET_CONNECTION_ERROR,
            data: {
              connectionStatus: status,
              timestamp: Date.now(),
              isReconnectAttempt: true,
            },
          });
        });
      }
    },
    [handleError, status, retryConnection]
  );

  const createWebSocketError = useCallback(
    (
      message: string,
      code: keyof typeof ERROR_CODES = 'WEBSOCKET_CONNECTION_ERROR',
      context?: Omit<ErrorContext, 'code'>
    ) => {
      return createError(message, code);
    },
    [createError]
  );

  return {
    handleConnectionError,
    handleMessageError,
    handleCloseError,
    createWebSocketError,
  };
}; 
