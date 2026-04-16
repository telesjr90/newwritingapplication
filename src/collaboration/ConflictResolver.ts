import { Change } from './ChangeTracker';
import { SyncState } from './Synchronizer';

export interface Conflict {
  id: string;
  changes: Change[];
  sources: string[];
  timestamp: string;
  resolved: boolean;
  resolution?: Change;
}

export interface ConflictResolution {
  conflictId: string;
  resolution: Change;
  resolver: string;
  timestamp: string;
}

export class ConflictResolver {
  private conflicts: Map<string, Conflict> = new Map();
  private resolutions: Map<string, ConflictResolution> = new Map();
  private readonly maxConflicts: number = 1000;

  detectConflicts(localState: SyncState, remoteState: SyncState): Conflict[] {
    const newConflicts: Conflict[] = [];
    const processedChanges = new Set<string>();

    // Compare changes from both states
    for (const localChange of localState.changes) {
      for (const remoteChange of remoteState.changes) {
        if (this.changesConflict(localChange, remoteChange)) {
          const conflictId = this.generateConflictId(localChange, remoteChange);
          if (!this.conflicts.has(conflictId) && !processedChanges.has(conflictId)) {
            const conflict: Conflict = {
              id: conflictId,
              changes: [localChange, remoteChange],
              sources: [localChange.source, remoteChange.source],
              timestamp: new Date().toISOString(),
              resolved: false
            };
            this.conflicts.set(conflictId, conflict);
            newConflicts.push(conflict);
            processedChanges.add(conflictId);
          }
        }
      }
    }

    this.pruneConflicts();
    return newConflicts;
  }

  private changesConflict(change1: Change, change2: Change): boolean {
    if (change1.id === change2.id) return false;
    if (change1.source === change2.source) return false;

    // Check for overlapping regions or dependencies
    return this.regionsOverlap(change1, change2) || 
           this.dependenciesConflict(change1, change2);
  }

  private regionsOverlap(change1: Change, change2: Change): boolean {
    if (change1.type !== change2.type) return false;
    if (!change1.region || !change2.region) return false;

    return !(
      change1.region.end < change2.region.start ||
      change2.region.end < change1.region.start
    );
  }

  private dependenciesConflict(change1: Change, change2: Change): boolean {
    const deps1 = change1.dependencies || [];
    const deps2 = change2.dependencies || [];

    // Check if either change depends on the other
    if (deps1.includes(change2.id) || deps2.includes(change1.id)) {
      return true;
    }

    // Check for common dependencies
    return deps1.some(dep => deps2.includes(dep));
  }

  private generateConflictId(change1: Change, change2: Change): string {
    const changes = [change1.id, change2.id].sort();
    return `conflict_${changes.join('_')}_${Date.now()}`;
  }

  resolveConflict(
    conflictId: string,
    resolution: Change,
    resolver: string
  ): ConflictResolution {
    const conflict = this.conflicts.get(conflictId);
    if (!conflict) {
      throw new Error(`Conflict ${conflictId} not found`);
    }

    if (conflict.resolved) {
      throw new Error(`Conflict ${conflictId} already resolved`);
    }

    // Validate resolution
    if (!this.isValidResolution(conflict, resolution)) {
      throw new Error('Invalid resolution');
    }

    const conflictResolution: ConflictResolution = {
      conflictId,
      resolution,
      resolver,
      timestamp: new Date().toISOString()
    };

    // Update conflict
    conflict.resolved = true;
    conflict.resolution = resolution;

    // Store resolution
    this.resolutions.set(conflictId, conflictResolution);

    return conflictResolution;
  }

  private isValidResolution(conflict: Conflict, resolution: Change): boolean {
    // Resolution must reference the original changes
    if (!resolution.dependencies?.includes(conflict.changes[0].id) ||
        !resolution.dependencies?.includes(conflict.changes[1].id)) {
      return false;
    }

    // Resolution must have a valid type
    if (!this.isValidChangeType(resolution.type)) {
      return false;
    }

    // Resolution must have valid data structure
    if (!this.validateChangeData(resolution)) {
      return false;
    }

    return true;
  }

  private isValidChangeType(type: string): boolean {
    const validTypes = ['insert', 'delete', 'update', 'move', 'merge'];
    return validTypes.includes(type);
  }

  private validateChangeData(change: Change): boolean {
    // Validate based on change type
    switch (change.type) {
      case 'insert':
        return this.validateInsertChange(change);
      case 'delete':
        return this.validateDeleteChange(change);
      case 'update':
        return this.validateUpdateChange(change);
      case 'move':
        return this.validateMoveChange(change);
      case 'merge':
        return this.validateMergeChange(change);
      default:
        return false;
    }
  }

  private validateInsertChange(change: Change): boolean {
    return (
      typeof change.data === 'object' &&
      change.data !== null &&
      'content' in change.data &&
      'position' in change.data
    );
  }

  private validateDeleteChange(change: Change): boolean {
    return (
      typeof change.data === 'object' &&
      change.data !== null &&
      'region' in change.data
    );
  }

  private validateUpdateChange(change: Change): boolean {
    return (
      typeof change.data === 'object' &&
      change.data !== null &&
      'content' in change.data &&
      'region' in change.data
    );
  }

  private validateMoveChange(change: Change): boolean {
    return (
      typeof change.data === 'object' &&
      change.data !== null &&
      'region' in change.data &&
      'target' in change.data
    );
  }

  private validateMergeChange(change: Change): boolean {
    return (
      typeof change.data === 'object' &&
      change.data !== null &&
      'changes' in change.data &&
      Array.isArray(change.data.changes)
    );
  }

  getConflict(conflictId: string): Conflict | null {
    return this.conflicts.get(conflictId) || null;
  }

  getResolution(conflictId: string): ConflictResolution | null {
    return this.resolutions.get(conflictId) || null;
  }

  getUnresolvedConflicts(): Conflict[] {
    return Array.from(this.conflicts.values())
      .filter(conflict => !conflict.resolved)
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  }

  private pruneConflicts(): void {
    if (this.conflicts.size <= this.maxConflicts) return;

    // Remove oldest resolved conflicts first
    const conflicts = Array.from(this.conflicts.entries())
      .sort(([, a], [, b]) => a.timestamp.localeCompare(b.timestamp));

    while (this.conflicts.size > this.maxConflicts) {
      const [oldestId, oldest] = conflicts.shift()!;
      if (oldest.resolved) {
        this.conflicts.delete(oldestId);
        this.resolutions.delete(oldestId);
      }
    }
  }
} 