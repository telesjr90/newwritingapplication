import { EventEmitter } from 'events';
import { diff_match_patch, Diff } from 'diff-match-patch';

export type ChangeType = 'insert' | 'delete' | 'update' | 'move' | 'merge';

export interface ChangeData {
  content?: string;
  position?: number;
  region?: { start: number; end: number };
  target?: number;
  changes?: Change[];
}

export interface Change {
  id: string;
  type: ChangeType;
  data: ChangeData;
  source: string;
  timestamp: string;
  dependencies?: string[];
}

export interface Version {
  hash: string;
  contentHash: string;
  parent: string | null;
  timestamp: string;
  author: string;
  message: string;
}

export interface ConflictResolution {
  change: Change;
  resolution: 'accept' | 'reject' | 'merge';
  mergedValue?: any;
  resolvedBy: string;
  timestamp: string;
}

export class ChangeTracker extends EventEmitter {
  private changes: Change[] = [];
  private versions: Version[] = [];
  private conflicts: Map<string, Change[]> = new Map();
  private resolutions: Map<string, ConflictResolution> = new Map();
  private diffTool: diff_match_patch;
  private currentVersion: string;

  constructor() {
    super();
    this.diffTool = new diff_match_patch();
    this.currentVersion = this.generateHash();
  }

  trackChange(change: Omit<Change, 'id' | 'timestamp'>): Change {
    const fullChange: Change = {
      ...change,
      id: this.generateChangeId(),
      timestamp: new Date().toISOString()
    };

    // Check for conflicts
    const conflictingChanges = this.detectConflicts(fullChange);
    if (conflictingChanges.length > 0) {
      this.handleConflicts(fullChange, conflictingChanges);
    } else {
      this.changes.push(fullChange);
      this.emit('change', fullChange);
    }

    return fullChange;
  }

  createVersion(author: string, message: string): Version {
    const version: Version = {
      id: this.generateVersionId(),
      timestamp: new Date().toISOString(),
      changes: [...this.changes],
      author,
      message,
      hash: this.generateHash(),
      parentHash: this.currentVersion
    };

    this.versions.push(version);
    this.currentVersion = version.hash;
    this.changes = []; // Clear changes after creating version

    this.emit('version', version);
    return version;
  }

  resolveConflict(
    changeId: string,
    resolution: Omit<ConflictResolution, 'change' | 'timestamp'>
  ): void {
    const change = this.findChange(changeId);
    if (!change) {
      throw new Error(`Change not found: ${changeId}`);
    }

    const fullResolution: ConflictResolution = {
      change,
      ...resolution,
      timestamp: new Date().toISOString()
    };

    this.resolutions.set(changeId, fullResolution);
    this.emit('resolution', fullResolution);

    // Apply resolution
    if (resolution.resolution === 'accept') {
      this.changes.push(change);
    } else if (resolution.resolution === 'merge' && resolution.mergedValue) {
      const mergedChange: Change = {
        ...change,
        value: resolution.mergedValue,
        metadata: {
          ...change.metadata,
          merged: true,
          originalValue: change.value
        }
      };
      this.changes.push(mergedChange);
    }

    // Remove from conflicts
    this.conflicts.delete(changeId);
  }

  getChanges(): Change[] {
    return this.changes;
  }

  getVersions(): Version[] {
    return this.versions;
  }

  getConflicts(): Map<string, Change[]> {
    return this.conflicts;
  }

  getResolutions(): Map<string, ConflictResolution> {
    return this.resolutions;
  }

  revertChange(changeId: string): void {
    const change = this.findChange(changeId);
    if (!change) {
      throw new Error(`Change not found: ${changeId}`);
    }

    const revertChange: Change = {
      id: this.generateChangeId(),
      userId: change.userId,
      timestamp: new Date().toISOString(),
      type: this.getRevertType(change.type),
      path: change.path,
      value: change.previousValue,
      previousValue: change.value,
      metadata: {
        ...change.metadata,
        revertedChange: changeId
      }
    };

    this.changes.push(revertChange);
    this.emit('revert', { original: change, revert: revertChange });
  }

  compareVersions(fromVersion: string, toVersion: string): Diff[] {
    const fromState = this.getVersionState(fromVersion);
    const toState = this.getVersionState(toVersion);
    return this.diffTool.diff_main(fromState, toState);
  }

  private detectConflicts(change: Change): Change[] {
    return this.changes.filter(existingChange => 
      existingChange.path === change.path &&
      existingChange.timestamp > change.timestamp &&
      this.hasOverlap(existingChange, change)
    );
  }

  private handleConflicts(change: Change, conflicts: Change[]): void {
    this.conflicts.set(change.id, conflicts);
    this.emit('conflict', { change, conflicts });
  }

  private hasOverlap(change1: Change, change2: Change): boolean {
    if (typeof change1.value === 'string' && typeof change2.value === 'string') {
      const diffs = this.diffTool.diff_main(change1.value, change2.value);
      return diffs.some(([type]) => type !== 0);
    }
    return true; // Conservative approach for non-string values
  }

  private findChange(changeId: string): Change | undefined {
    return this.changes.find(change => change.id === changeId);
  }

  private getRevertType(type: Change['type']): Change['type'] {
    switch (type) {
      case 'insert':
        return 'delete';
      case 'delete':
        return 'insert';
      case 'update':
        return 'update';
    }
  }

  private getVersionState(versionHash: string): string {
    const version = this.versions.find(v => v.hash === versionHash);
    if (!version) {
      throw new Error(`Version not found: ${versionHash}`);
    }

    // Reconstruct state by applying changes
    return version.changes.reduce((state, change) => {
      switch (change.type) {
        case 'insert':
          return this.applyInsert(state, change);
        case 'delete':
          return this.applyDelete(state, change);
        case 'update':
          return this.applyUpdate(state, change);
        default:
          return state;
      }
    }, '');
  }

  private applyInsert(state: string, change: Change): string {
    if (typeof change.value !== 'string') {
      throw new Error('Insert value must be a string');
    }
    const position = parseInt(change.path, 10);
    return state.slice(0, position) + change.value + state.slice(position);
  }

  private applyDelete(state: string, change: Change): string {
    const [start, end] = change.path.split(':').map(Number);
    return state.slice(0, start) + state.slice(end);
  }

  private applyUpdate(state: string, change: Change): string {
    if (typeof change.value !== 'string') {
      throw new Error('Update value must be a string');
    }
    const [start, end] = change.path.split(':').map(Number);
    return state.slice(0, start) + change.value + state.slice(end);
  }

  private generateChangeId(): string {
    return `change_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateVersionId(): string {
    return `version_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateHash(): string {
    const content = this.changes
      .map(change => `${change.id}:${change.timestamp}:${change.type}:${change.path}:${change.value}`)
      .join('|');
    return this.hashString(content);
  }

  private hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(16);
  }
} 