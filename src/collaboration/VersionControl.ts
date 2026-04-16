import { Change, Version } from './ChangeTracker';
import { createHash } from 'crypto';

interface VersionNode {
  version: Version;
  changes: Change[];
  parent: string | null;
  children: string[];
  timestamp: string;
  author: string;
  message: string;
}

export class VersionControl {
  private versions: Map<string, VersionNode> = new Map();
  private head: string;
  private branches: Map<string, string> = new Map();
  private readonly maxHistorySize: number = 1000;

  constructor() {
    // Create initial version
    const initialVersion = this.createVersion([], null, 'system', 'Initial version');
    this.head = initialVersion.hash;
    this.branches.set('main', this.head);
  }

  createVersion(
    changes: Change[],
    parent: string | null,
    author: string,
    message: string
  ): Version {
    const timestamp = new Date().toISOString();
    const contentHash = this.calculateContentHash(changes);
    const versionHash = this.calculateVersionHash(contentHash, parent, timestamp);

    const version: Version = {
      hash: versionHash,
      contentHash,
      parent,
      timestamp,
      author,
      message
    };

    const node: VersionNode = {
      version,
      changes,
      parent,
      children: [],
      timestamp,
      author,
      message
    };

    // Update parent's children if it exists
    if (parent && this.versions.has(parent)) {
      const parentNode = this.versions.get(parent)!;
      parentNode.children.push(versionHash);
    }

    this.versions.set(versionHash, node);
    this.pruneHistory();

    return version;
  }

  private calculateContentHash(changes: Change[]): string {
    const content = changes
      .map(change => `${change.id}:${change.type}:${JSON.stringify(change.data)}`)
      .join('|');
    return createHash('sha256').update(content).digest('hex');
  }

  private calculateVersionHash(
    contentHash: string,
    parent: string | null,
    timestamp: string
  ): string {
    const input = `${contentHash}|${parent || 'root'}|${timestamp}`;
    return createHash('sha256').update(input).digest('hex');
  }

  checkout(versionHash: string): Change[] {
    if (!this.versions.has(versionHash)) {
      throw new Error(`Version ${versionHash} not found`);
    }

    this.head = versionHash;
    return this.getChangesForVersion(versionHash);
  }

  private getChangesForVersion(versionHash: string): Change[] {
    const changes: Change[] = [];
    let currentHash = versionHash;

    while (currentHash) {
      const node = this.versions.get(currentHash);
      if (!node) break;

      changes.unshift(...node.changes);
      currentHash = node.parent || '';
    }

    return changes;
  }

  createBranch(name: string, startingPoint: string = this.head): void {
    if (this.branches.has(name)) {
      throw new Error(`Branch ${name} already exists`);
    }

    if (!this.versions.has(startingPoint)) {
      throw new Error(`Version ${startingPoint} not found`);
    }

    this.branches.set(name, startingPoint);
  }

  merge(
    sourceBranch: string,
    targetBranch: string = 'main',
    author: string,
    message: string
  ): Version {
    const sourceHead = this.branches.get(sourceBranch);
    const targetHead = this.branches.get(targetBranch);

    if (!sourceHead || !targetHead) {
      throw new Error('Source or target branch not found');
    }

    const commonAncestor = this.findCommonAncestor(sourceHead, targetHead);
    if (!commonAncestor) {
      throw new Error('No common ancestor found');
    }

    const sourceChanges = this.getChangesSince(sourceHead, commonAncestor);
    const targetChanges = this.getChangesSince(targetHead, commonAncestor);

    // Merge changes (simple concatenation for now)
    const mergedChanges = [...targetChanges, ...sourceChanges];

    // Create merge version
    const mergeVersion = this.createVersion(
      mergedChanges,
      targetHead,
      author,
      message
    );

    // Update target branch
    this.branches.set(targetBranch, mergeVersion.hash);
    this.head = mergeVersion.hash;

    return mergeVersion;
  }

  private findCommonAncestor(hash1: string, hash2: string): string | null {
    const ancestors1 = this.getAncestors(hash1);
    const ancestors2 = this.getAncestors(hash2);

    for (const ancestor of ancestors1) {
      if (ancestors2.has(ancestor)) {
        return ancestor;
      }
    }

    return null;
  }

  private getAncestors(hash: string): Set<string> {
    const ancestors = new Set<string>();
    let current = hash;

    while (current) {
      ancestors.add(current);
      const node = this.versions.get(current);
      if (!node || !node.parent) break;
      current = node.parent;
    }

    return ancestors;
  }

  private getChangesSince(
    fromHash: string,
    toHash: string
  ): Change[] {
    const changes: Change[] = [];
    let current = fromHash;

    while (current && current !== toHash) {
      const node = this.versions.get(current);
      if (!node) break;

      changes.unshift(...node.changes);
      current = node.parent || '';
    }

    return changes;
  }

  private pruneHistory(): void {
    if (this.versions.size <= this.maxHistorySize) return;

    const versionsToKeep = new Set<string>();
    const queue: string[] = Array.from(this.branches.values());

    // BFS to find reachable versions
    while (queue.length > 0) {
      const hash = queue.shift()!;
      if (versionsToKeep.has(hash)) continue;

      versionsToKeep.add(hash);
      const node = this.versions.get(hash);
      if (!node) continue;

      if (node.parent) queue.push(node.parent);
      queue.push(...node.children);
    }

    // Remove unreachable versions
    for (const hash of this.versions.keys()) {
      if (!versionsToKeep.has(hash)) {
        this.versions.delete(hash);
      }
    }
  }

  getVersion(hash: string): Version | null {
    const node = this.versions.get(hash);
    return node ? node.version : null;
  }

  getCurrentVersion(): Version {
    const node = this.versions.get(this.head);
    if (!node) {
      throw new Error('Current version not found');
    }
    return node.version;
  }

  getBranches(): Map<string, string> {
    return new Map(this.branches);
  }

  getHistory(branch: string = 'main'): Version[] {
    const branchHead = this.branches.get(branch);
    if (!branchHead) {
      throw new Error(`Branch ${branch} not found`);
    }

    const history: Version[] = [];
    let current = branchHead;

    while (current) {
      const node = this.versions.get(current);
      if (!node) break;

      history.unshift(node.version);
      current = node.parent || '';
    }

    return history;
  }
} 