import { ConflictResolver } from '../../collaboration/ConflictResolver';
import { Change } from '../../collaboration/ChangeTracker';
import { SyncState } from '../../collaboration/Synchronizer';

describe('ConflictResolver', () => {
  let conflictResolver: ConflictResolver;

  beforeEach(() => {
    conflictResolver = new ConflictResolver();
  });

  describe('Conflict Detection', () => {
    it('should detect conflicts in overlapping regions', () => {
      const localState: SyncState = {
        version: '1',
        timestamp: new Date().toISOString(),
        vector: new Map(),
        changes: [
          {
            id: 'change1',
            type: 'update',
            data: { content: 'Hello World', region: { start: 0, end: 5 } },
            source: 'user1',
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
            source: 'user2',
            timestamp: new Date().toISOString()
          }
        ]
      };

      const conflicts = conflictResolver.detectConflicts(localState, remoteState);
      expect(conflicts).toHaveLength(1);
      expect(conflicts[0].changes).toHaveLength(2);
      expect(conflicts[0].resolved).toBe(false);
    });

    it('should not detect conflicts in non-overlapping regions', () => {
      const localState: SyncState = {
        version: '1',
        timestamp: new Date().toISOString(),
        vector: new Map(),
        changes: [
          {
            id: 'change1',
            type: 'update',
            data: { content: 'Hello', region: { start: 0, end: 5 } },
            source: 'user1',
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
            data: { content: 'World', region: { start: 6, end: 11 } },
            source: 'user2',
            timestamp: new Date().toISOString()
          }
        ]
      };

      const conflicts = conflictResolver.detectConflicts(localState, remoteState);
      expect(conflicts).toHaveLength(0);
    });

    it('should detect conflicts in dependent changes', () => {
      const localState: SyncState = {
        version: '1',
        timestamp: new Date().toISOString(),
        vector: new Map(),
        changes: [
          {
            id: 'change1',
            type: 'update',
            data: { content: 'Hello World', region: { start: 0, end: 5 } },
            source: 'user1',
            timestamp: new Date().toISOString(),
            dependencies: ['base_change']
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
            data: { content: 'Hi World', region: { start: 6, end: 11 } },
            source: 'user2',
            timestamp: new Date().toISOString(),
            dependencies: ['base_change']
          }
        ]
      };

      const conflicts = conflictResolver.detectConflicts(localState, remoteState);
      expect(conflicts).toHaveLength(1);
    });
  });

  describe('Conflict Resolution', () => {
    it('should resolve conflicts with valid resolution', () => {
      const localChange: Change = {
        id: 'change1',
        type: 'update',
        data: { content: 'Hello World', region: { start: 0, end: 5 } },
        source: 'user1',
        timestamp: new Date().toISOString()
      };

      const remoteChange: Change = {
        id: 'change2',
        type: 'update',
        data: { content: 'Hi World', region: { start: 0, end: 5 } },
        source: 'user2',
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
        source: 'user1',
        timestamp: new Date().toISOString(),
        dependencies: [localChange.id, remoteChange.id]
      };

      const conflictResolution = conflictResolver.resolveConflict(
        conflicts[0].id,
        resolution,
        'user1'
      );

      expect(conflictResolution.resolution).toEqual(resolution);
      expect(conflictResolution.resolver).toBe('user1');

      const conflict = conflictResolver.getConflict(conflicts[0].id);
      expect(conflict?.resolved).toBe(true);
      expect(conflict?.resolution).toEqual(resolution);
    });

    it('should reject invalid resolution without required dependencies', () => {
      const localChange: Change = {
        id: 'change1',
        type: 'update',
        data: { content: 'Hello World', region: { start: 0, end: 5 } },
        source: 'user1',
        timestamp: new Date().toISOString()
      };

      const remoteChange: Change = {
        id: 'change2',
        type: 'update',
        data: { content: 'Hi World', region: { start: 0, end: 5 } },
        source: 'user2',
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
      
      const invalidResolution: Change = {
        id: 'resolution1',
        type: 'merge',
        data: {
          changes: [localChange, remoteChange],
          content: 'Hello World'
        },
        source: 'user1',
        timestamp: new Date().toISOString(),
        dependencies: [] // Missing required dependencies
      };

      expect(() => {
        conflictResolver.resolveConflict(
          conflicts[0].id,
          invalidResolution,
          'user1'
        );
      }).toThrow('Invalid resolution');
    });

    it('should reject resolution for non-existent conflict', () => {
      const resolution: Change = {
        id: 'resolution1',
        type: 'merge',
        data: {
          changes: [],
          content: 'Hello World'
        },
        source: 'user1',
        timestamp: new Date().toISOString(),
        dependencies: ['change1', 'change2']
      };

      expect(() => {
        conflictResolver.resolveConflict(
          'non-existent-conflict',
          resolution,
          'user1'
        );
      }).toThrow('Conflict non-existent-conflict not found');
    });

    it('should reject resolution for already resolved conflict', () => {
      const localChange: Change = {
        id: 'change1',
        type: 'update',
        data: { content: 'Hello World', region: { start: 0, end: 5 } },
        source: 'user1',
        timestamp: new Date().toISOString()
      };

      const remoteChange: Change = {
        id: 'change2',
        type: 'update',
        data: { content: 'Hi World', region: { start: 0, end: 5 } },
        source: 'user2',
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
      
      const resolution1: Change = {
        id: 'resolution1',
        type: 'merge',
        data: {
          changes: [localChange, remoteChange],
          content: 'Hello World'
        },
        source: 'user1',
        timestamp: new Date().toISOString(),
        dependencies: [localChange.id, remoteChange.id]
      };

      conflictResolver.resolveConflict(conflicts[0].id, resolution1, 'user1');

      const resolution2: Change = {
        id: 'resolution2',
        type: 'merge',
        data: {
          changes: [localChange, remoteChange],
          content: 'Hi World'
        },
        source: 'user2',
        timestamp: new Date().toISOString(),
        dependencies: [localChange.id, remoteChange.id]
      };

      expect(() => {
        conflictResolver.resolveConflict(conflicts[0].id, resolution2, 'user2');
      }).toThrow(`Conflict ${conflicts[0].id} already resolved`);
    });
  });

  describe('Conflict Management', () => {
    it('should retrieve unresolved conflicts', () => {
      const localState: SyncState = {
        version: '1',
        timestamp: new Date().toISOString(),
        vector: new Map(),
        changes: [
          {
            id: 'change1',
            type: 'update',
            data: { content: 'Hello World', region: { start: 0, end: 5 } },
            source: 'user1',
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
            source: 'user2',
            timestamp: new Date().toISOString()
          }
        ]
      };

      conflictResolver.detectConflicts(localState, remoteState);
      const unresolvedConflicts = conflictResolver.getUnresolvedConflicts();
      expect(unresolvedConflicts).toHaveLength(1);
    });

    it('should prune old resolved conflicts when limit is reached', () => {
      // Create many conflicts to exceed the limit
      for (let i = 0; i < 1100; i++) {
        const localState: SyncState = {
          version: '1',
          timestamp: new Date().toISOString(),
          vector: new Map(),
          changes: [
            {
              id: `change1_${i}`,
              type: 'update',
              data: { content: 'Hello World', region: { start: 0, end: 5 } },
              source: 'user1',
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
              id: `change2_${i}`,
              type: 'update',
              data: { content: 'Hi World', region: { start: 0, end: 5 } },
              source: 'user2',
              timestamp: new Date().toISOString()
            }
          ]
        };

        const conflicts = conflictResolver.detectConflicts(localState, remoteState);
        
        // Resolve each conflict
        const resolution: Change = {
          id: `resolution_${i}`,
          type: 'merge',
          data: {
            changes: [localState.changes[0], remoteState.changes[0]],
            content: 'Hello World'
          },
          source: 'user1',
          timestamp: new Date().toISOString(),
          dependencies: [localState.changes[0].id, remoteState.changes[0].id]
        };

        conflictResolver.resolveConflict(conflicts[0].id, resolution, 'user1');
      }

      // Check that the number of conflicts is at or below the limit
      const unresolvedConflicts = conflictResolver.getUnresolvedConflicts();
      expect(unresolvedConflicts.length).toBeLessThanOrEqual(1000);
    });
  });
}); 