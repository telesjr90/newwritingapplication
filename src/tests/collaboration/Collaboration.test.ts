import { WebSocket, WebSocketServer } from 'ws';
import { CollaborationServer } from '../../collaboration/CollaborationServer';
import { VersionControl } from '../../collaboration/VersionControl';
import { ConflictResolver } from '../../collaboration/ConflictResolver';
import { Change, Version } from '../../collaboration/ChangeTracker';
import { SyncMessage, SyncState } from '../../collaboration/Synchronizer';

describe('Real-time Collaboration System', () => {
  let server: CollaborationServer;
  let versionControl: VersionControl;
  let conflictResolver: ConflictResolver;
  let client1: WebSocket;
  let client2: WebSocket;
  const PORT = 8080;

  beforeEach(async () => {
    server = new CollaborationServer(PORT);
    versionControl = new VersionControl();
    conflictResolver = new ConflictResolver();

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

  describe('CollaborationServer', () => {
    it('should handle client connections and disconnections', (done) => {
      let connectedClients = 0;
      let disconnectedClients = 0;

      server.on('clientConnected', () => {
        connectedClients++;
        if (connectedClients === 2) {
          client1.close();
        }
      });

      server.on('clientDisconnected', () => {
        disconnectedClients++;
        if (disconnectedClients === 1) {
          expect(server.getClients().size).toBe(1);
          done();
        }
      });
    });

    it('should synchronize state between clients', (done) => {
      const change: Change = {
        id: 'change1',
        type: 'insert',
        data: { content: 'Hello', position: 0 },
        source: 'client1',
        timestamp: new Date().toISOString()
      };

      client1.on('message', (data: string) => {
        const message: SyncMessage = JSON.parse(data);
        if (message.type === 'state') {
          const state = message.data as SyncState;
          expect(state.changes).toHaveLength(0);
        }
      });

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

    it('should handle message queuing for late-joining clients', (done) => {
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
  });

  describe('VersionControl', () => {
    it('should create and manage versions', () => {
      const changes: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'client1',
          timestamp: new Date().toISOString()
        }
      ];

      const version = versionControl.createVersion(
        changes,
        null,
        'client1',
        'Initial commit'
      );

      expect(version.hash).toBeDefined();
      expect(version.contentHash).toBeDefined();
      expect(version.parent).toBeNull();
      expect(version.author).toBe('client1');
      expect(version.message).toBe('Initial commit');
    });

    it('should handle branching and merging', () => {
      // Create initial version
      const initialChanges: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'client1',
          timestamp: new Date().toISOString()
        }
      ];

      const initialVersion = versionControl.createVersion(
        initialChanges,
        null,
        'client1',
        'Initial commit'
      );

      // Create feature branch
      versionControl.createBranch('feature', initialVersion.hash);

      // Add changes to feature branch
      const featureChanges: Change[] = [
        {
          id: 'change2',
          type: 'update',
          data: { content: 'Hello World', region: { start: 0, end: 5 } },
          source: 'client1',
          timestamp: new Date().toISOString()
        }
      ];

      const featureVersion = versionControl.createVersion(
        featureChanges,
        initialVersion.hash,
        'client1',
        'Feature update'
      );

      // Merge feature branch into main
      const mergeVersion = versionControl.merge(
        'feature',
        'main',
        'client1',
        'Merge feature into main'
      );

      expect(mergeVersion.parent).toBe(initialVersion.hash);
      expect(mergeVersion.message).toBe('Merge feature into main');

      const history = versionControl.getHistory();
      expect(history).toHaveLength(3);
    });
  });

  describe('ConflictResolver', () => {
    it('should detect conflicts between concurrent changes', () => {
      const localState: SyncState = {
        version: '1',
        timestamp: new Date().toISOString(),
        vector: new Map(),
        changes: [
          {
            id: 'change1',
            type: 'update',
            data: { content: 'Hello World', region: { start: 0, end: 5 } },
            source: 'client1',
            timestamp: new Date().toISOString()
          }
        ]
      };

      const remoteState: SyncState = {
        version: '1',
        timestamp: new Date().toISOString(),
        vector: new Map(),
        changes: [
          {
            id: 'change2',
            type: 'update',
            data: { content: 'Hi World', region: { start: 0, end: 5 } },
            source: 'client2',
            timestamp: new Date().toISOString()
          }
        ]
      };

      const conflicts = conflictResolver.detectConflicts(localState, remoteState);
      expect(conflicts).toHaveLength(1);
      expect(conflicts[0].changes).toHaveLength(2);
      expect(conflicts[0].resolved).toBe(false);
    });

    it('should resolve conflicts with valid resolutions', () => {
      const localChange: Change = {
        id: 'change1',
        type: 'update',
        data: { content: 'Hello World', region: { start: 0, end: 5 } },
        source: 'client1',
        timestamp: new Date().toISOString()
      };

      const remoteChange: Change = {
        id: 'change2',
        type: 'update',
        data: { content: 'Hi World', region: { start: 0, end: 5 } },
        source: 'client2',
        timestamp: new Date().toISOString()
      };

      const localState: SyncState = {
        version: '1',
        timestamp: new Date().toISOString(),
        vector: new Map(),
        changes: [localChange]
      };

      const remoteState: SyncState = {
        version: '1',
        timestamp: new Date().toISOString(),
        vector: new Map(),
        changes: [remoteChange]
      };

      const conflicts = conflictResolver.detectConflicts(localState, remoteState);
      expect(conflicts).toHaveLength(1);

      const resolution: Change = {
        id: 'resolution1',
        type: 'merge',
        data: {
          changes: [localChange, remoteChange],
          content: 'Hello World'
        },
        source: 'client1',
        timestamp: new Date().toISOString(),
        dependencies: [localChange.id, remoteChange.id]
      };

      const conflictResolution = conflictResolver.resolveConflict(
        conflicts[0].id,
        resolution,
        'client1'
      );

      expect(conflictResolution.resolution).toEqual(resolution);
      expect(conflictResolution.resolver).toBe('client1');

      const conflict = conflictResolver.getConflict(conflicts[0].id);
      expect(conflict?.resolved).toBe(true);
      expect(conflict?.resolution).toEqual(resolution);
    });
  });
}); 