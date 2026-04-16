import { useCallback, useEffect, useRef, useState } from 'react';

interface WebSocketMessage {
  type: string;
  payload: any;
}

export function useWebSocket(
  url: string = process.env.COLLABORATION_SERVER_URL || ''
) {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!url) {return;}

    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      setError(null);
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    ws.onerror = (event: Event) => {
      setError(new Error('WebSocket error occurred'));
      setIsConnected(false);
    };

    ws.onmessage = (event: MessageEvent) => {
      setLastMessage(event.data);
    };

    return () => {
      ws.close();
    };
  }, [url]);

  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      setError(new Error('WebSocket is not connected'));
    }
  }, []);

  const reconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
    }

    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      setError(null);
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    ws.onerror = (event: Event) => {
      setError(new Error('WebSocket error occurred'));
      setIsConnected(false);
    };

    ws.onmessage = (event: MessageEvent) => {
      setLastMessage(event.data);
    };
  }, [url]);

  return {
    isConnected,
    lastMessage,
    error,
    sendMessage,
    reconnect,
  };
}
