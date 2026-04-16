import { useEffect, useRef, useState } from 'react';

interface CollaborationState {
  connected: boolean;
  collaborators: string[];
  lastSync: Date | null;
}

interface WebSocketMessage {
  type: 'collaborators' | 'content';
  data: unknown;
}

export const useCollaboration = (
  documentId: string
): {
  connected: boolean;
  collaborators: string[];
  lastSync: Date | null;
  sendContentUpdate: (content: string) => void;
} => {
  const ws = useRef<WebSocket | null>(null);
  const [state, setState] = useState<CollaborationState>({
    connected: false,
    collaborators: [],
    lastSync: null,
  });

  useEffect((): (() => void) => {
    const connect = (): void => {
      ws.current = new WebSocket(`wss://api.example.com/collaboration/${documentId}`);

      ws.current.onopen = (): void => {
        setState(prev => ({ ...prev, connected: true }));
      };

      ws.current.onmessage = (event: MessageEvent): void => {
        const message: WebSocketMessage = JSON.parse(event.data);
        switch (message.type) {
          case 'collaborators':
            setState(prev => ({ ...prev, collaborators: message.data as string[] }));
            break;
          case 'content':
            // Handle content updates from other collaborators
            break;
        }
      };

      ws.current.onclose = (): void => {
        setState(prev => ({ ...prev, connected: false }));
        // Attempt to reconnect after a delay
        setTimeout(connect, 5000);
      };

      ws.current.onerror = (error: Event): void => {
        console.error('WebSocket error:', error);
      };
    };

    connect();

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, [documentId]);

  const sendContentUpdate = (content: string): void => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(
        JSON.stringify({
          type: 'content',
          data: content,
        })
      );
    }
  };

  return {
    ...state,
    sendContentUpdate,
  };
};
