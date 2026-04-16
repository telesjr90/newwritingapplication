import { WebSocket, WebSocketServer } from 'ws';
import { createServer } from 'http';

const port = process.env.WEBSOCKET_PORT || 8081;
const server = createServer();
const wss = new WebSocketServer({ server });

// Store connected clients
const clients = new Set<WebSocket>();

wss.on('connection', (ws: WebSocket) => {
  console.log('Client connected');
  clients.add(ws);

  ws.on('message', (message: string) => {
    console.log('Received:', message);
    // Broadcast message to all connected clients
    clients.forEach((client) => {
      if (client !== ws && client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  });

  ws.on('close', () => {
    console.log('Client disconnected');
    clients.delete(ws);
  });

  ws.on('error', (error: Error) => {
    console.error('WebSocket error:', error);
    clients.delete(ws);
  });
});

server.listen(port, () => {
  console.log(`WebSocket server is running on port ${port}`);
}); 