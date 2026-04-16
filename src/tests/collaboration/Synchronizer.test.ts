import { WebSocket } from 'ws';
import { CollaborationServer } from '../../collaboration/CollaborationServer';
import { Change } from '../../collaboration/ChangeTracker';
import { SyncMessage, SyncState } from '../../collaboration/Synchronizer';

describe('Synchronization System', () => {
  let server: CollaborationServer;
  let client1: WebSocket;
  let client2: WebSocket;
  const PORT = 8080;

  beforeEach(async () => {
    server = new CollaborationServer(PORT);

    // Create WebSocket clients
    client1 = new WebSocket(`ws://localhost:${PORT}`);
    client2 = new WebSocket(`ws://localhost:${PORT}`);

    // Wait for connections to establish
    await Promise.all([
      new Promise(resolve => client1.on('open', resolve)),
      new Promise(resolve => client2.on('open', resolve))
    ]);
  });

  afterEach(() => {
    server.close();
    client1.close();
    client2.close();
  });

  describe('State Synchronization', () => {
    it('should synchronize initial state between clients', (done) => {
      client1.on('message', (data: string) => {
        const message: SyncMessage = JSON.parse(data);
        if (message.type === 'state') {
          const state = message.data as SyncState;
          expect(state.version).toBe('0');
          expect(state.changes).toHaveLength(0);
          expect(state.vector.size).toBe(0);
        }
      });

      client2.on('message', (data: string) => {
        const message: SyncMessage = JSON.parse(data);
        if (message.type === 'state') {
          const state = message.data as SyncState;
          expect(state.version).toBe('0');
          expect(state.changes).toHaveLength(0);
          expect(state.vector.size).toBe(0);
          done();
        }
      });
    });

    it('should propagate changes between clients', (done) => {
      const change: Change = {
        id: 'change1',
        type: 'insert',
        data: { content: 'Hello', position: 0 },
        source: 'client1',
        timestamp: new Date().toISOString()
      };

      client2.on('message', (data: string) => {
        const message: SyncMessage = JSON.parse(data);
        if (message.type === 'change') {
          expect(message.data).toEqual(change);
          done();
        }
      });

      client1.send(JSON.stringify({
        type: 'change',
        data: change,
        source: 'client1',
        timestamp: new Date().toISOString(),
        vector: new Map()
      }));
    });

    it('should handle concurrent changes', (done) => {
      const change1: Change = {
        id: 'change1',
        type: 'insert',
        data: { content: 'Hello', position: 0 },
        source: 'client1',
        timestamp: new Date().toISOString()
      };

      const change2: Change = {
        id: 'change2',
        type: 'insert',
        data: { content: 'World', position: 5 },
        source: 'client2',
        timestamp: new Date().toISOString()
      };

      let client1Received = false;
      let client2Received = false;

      client1.on('message', (data: string) => {
        const message: SyncMessage = JSON.parse(data);
        if (message.type === 'change' && message.data.id === change2.id) {
          client1Received = true;
          if (client1Received && client2Received) done();
        }
      });

      client2.on('message', (data: string) => {
        const message: SyncMessage = JSON.parse(data);
        if (message.type === 'change' && message.data.id === change1.id) {
          client2Received = true;
          if (client1Received && client2Received) done();
        }
      });

      // Send changes simultaneously
      client1.send(JSON.stringify({
        type: 'change',
        data: change1,
        source: 'client1',
        timestamp: new Date().toISOString(),
        vector: new Map()
      }));

      client2.send(JSON.stringify({
        type: 'change',
        data: change2,
        source: 'client2',
        timestamp: new Date().toISOString(),
        vector: new Map()
      }));
    });
  });

  describe('Vector Clock Synchronization', () => {
    it('should maintain vector clocks for each client', (done) => {
      const change: Change = {
        id: 'change1',
        type: 'insert',
        data: { content: 'Hello', position: 0 },
        source: 'client1',
        timestamp: new Date().toISOString()
      };

      client2.on('message', (data: string) => {
        const message: SyncMessage = JSON.parse(data);
        if (message.type === 'change') {
          expect(message.vector.get('client1')).toBe(1);
          done();
        }
      });

      client1.send(JSON.stringify({
        type: 'change',
        data: change,
        source: 'client1',
        timestamp: new Date().toISOString(),
        vector: new Map([['client1', 0]])
      }));
    });

    it('should merge vector clocks during synchronization', (done) => {
      const vectorClock1 = new Map([['client1', 1], ['client2', 0]]);
      const vectorClock2 = new Map([['client1', 0], ['client2', 1]]);

      client1.on('message', (data: string) => {
        const message: SyncMessage = JSON.parse(data);
        if (message.type === 'state') {
          const mergedVector = message.vector;
          expect(mergedVector.get('client1')).toBe(1);
          expect(mergedVector.get('client2')).toBe(1);
          done();
        }
      });

      // Send state sync messages with different vector clocks
      client1.send(JSON.stringify({
        type: 'state',
        data: {
          version: '1',
          timestamp: new Date().toISOString(),
          vector: vectorClock1,
          changes: []
        },
        source: 'client1',
        timestamp: new Date().toISOString(),
        vector: vectorClock1
      }));

      client2.send(JSON.stringify({
        type: 'state',
        data: {
          version: '1',
          timestamp: new Date().toISOString(),
          vector: vectorClock2,
          changes: []
        },
        source: 'client2',
        timestamp: new Date().toISOString(),
        vector: vectorClock2
      }));
    });
  });

  describe('Late Client Synchronization', () => {
    it('should send complete state to late-joining clients', (done) => {
      const changes: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'client1',
          timestamp: new Date().toISOString()
        },
        {
          id: 'change2',
          type: 'update',
          data: { content: 'Hello World', region: { start: 0, end: 5 } },
          source: 'client1',
          timestamp: new Date().toISOString()
        }
      ];

      // Send changes from client1
      changes.forEach(change => {
        client1.send(JSON.stringify({
          type: 'change',
          data: change,
          source: 'client1',
          timestamp: new Date().toISOString(),
          vector: new Map()
        }));
      });

      // Create a late-joining client
      setTimeout(() => {
        const client3 = new WebSocket(`ws://localhost:${PORT}`);
        
        client3.on('message', (data: string) => {
          const message: SyncMessage = JSON.parse(data);
          if (message.type === 'state') {
            const state = message.data as SyncState;
            expect(state.changes).toHaveLength(2);
            expect(state.changes).toEqual(changes);
            client3.close();
            done();
          }
        });
      }, 1000);
    });

    it('should handle reconnecting clients', (done) => {
      const change: Change = {
        id: 'change1',
        type: 'insert',
        data: { content: 'Hello', position: 0 },
        source: 'client1',
        timestamp: new Date().toISOString()
      };

      // Send change from client1
      client1.send(JSON.stringify({
        type: 'change',
        data: change,
        source: 'client1',
        timestamp: new Date().toISOString(),
        vector: new Map()
      }));

      // Simulate client2 disconnecting and reconnecting
      client2.close();
      setTimeout(() => {
        const reconnectedClient = new WebSocket(`ws://localhost:${PORT}`);
        
        reconnectedClient.on('message', (data: string) => {
          const message: SyncMessage = JSON.parse(data);
          if (message.type === 'state') {
            const state = message.data as SyncState;
            expect(state.changes).toHaveLength(1);
            expect(state.changes[0]).toEqual(change);
            reconnectedClient.close();
            done();
          }
        });
      }, 1000);
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid messages gracefully', (done) => {
      const invalidMessage = 'invalid json';

      server.on('error', (error) => {
        expect(error).toBeDefined();
        done();
      });

      client1.send(invalidMessage);
    });

    it('should handle client disconnection gracefully', (done) => {
      let disconnectedClients = 0;

      server.on('clientDisconnected', () => {
        disconnectedClients++;
        if (disconnectedClients === 2) {
          expect(server.getClients().size).toBe(0);
          done();
        }
      });

      client1.close();
      client2.close();
    });
  });
}); 