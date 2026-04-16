import { Document, DocumentSegment, StorageEvent } from './types';

interface Version {
  timestamp: number;
  documentId: string;
  segments: DocumentSegment[];
  metadata: {
    checksum: string;
    size: number;
  };
}

interface RecoveryMetrics {
  autoSaveCount: number;
  versionCount: number;
  lastAutoSave: number;
  recoveryAttempts: number;
  successfulRecoveries: number;
}

export class RecoveryManager {
  private versions: Map<string, Version[]> = new Map();
  private autoSaveInterval: NodeJS.Timer | null = null;
  private metrics: RecoveryMetrics = {
    autoSaveCount: 0,
    versionCount: 0,
    lastAutoSave: 0,
    recoveryAttempts: 0,
    successfulRecoveries: 0,
  };

  constructor(
    private config: {
      maxVersions: number;
      autoSaveInterval: number;
      versionRetention: number;
    },
    private onEvent: (event: StorageEvent) => void
  ) {
    this.startAutoSave();
  }

  // Version Management
  async createVersion(document: Document): Promise<void> {
    const versions = this.versions.get(document.id) || [];
    const newVersion: Version = {
      timestamp: Date.now(),
      documentId: document.id,
      segments: document.segments.map(s => ({ ...s })),
      metadata: {
        checksum: document.metadata.checksum,
        size: document.size,
      },
    };

    versions.push(newVersion);

    // Keep only the latest versions
    if (versions.length > this.config.maxVersions) {
      versions.shift(); // Remove oldest version
    }

    this.versions.set(document.id, versions);
    this.metrics.versionCount = this.getTotalVersionCount();
  }

  async getVersion(
    documentId: string,
    timestamp: number
  ): Promise<Version | null> {
    const versions = this.versions.get(documentId);
    if (!versions) return null;

    return (
      versions.find(v => v.timestamp === timestamp) ||
      versions[versions.length - 1] // Return latest if specific timestamp not found
    );
  }

  // Auto-save Management
  private startAutoSave(): void {
    if (this.autoSaveInterval) return;

    this.autoSaveInterval = setInterval(() => {
      this.onEvent({
        type: 'cleanup_started',
        documentId: 'autosave',
        timestamp: Date.now(),
        data: { operation: 'autosave' },
      });

      this.metrics.autoSaveCount++;
      this.metrics.lastAutoSave = Date.now();
    }, this.config.autoSaveInterval);
  }

  stopAutoSave(): void {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
      this.autoSaveInterval = null;
    }
  }

  // Recovery Operations
  async recoverDocument(
    documentId: string,
    targetVersion?: number
  ): Promise<Document | null> {
    this.metrics.recoveryAttempts++;

    try {
      const versions = this.versions.get(documentId);
      if (!versions || versions.length === 0) {
        throw new StorageError('No versions available for recovery', {
          code: 'corrupt_data',
          operation: 'read',
          documentId,
          retryable: false,
        });
      }

      const version = targetVersion
        ? await this.getVersion(documentId, targetVersion)
        : versions[versions.length - 1];

      if (!version) {
        throw new StorageError('Version not found', {
          code: 'corrupt_data',
          operation: 'read',
          documentId,
          retryable: false,
        });
      }

      // Reconstruct document from version
      const recoveredDocument: Document = {
        id: version.documentId,
        title: `Recovered-${new Date(version.timestamp).toISOString()}`,
        createdAt: version.timestamp,
        updatedAt: Date.now(),
        size: version.metadata.size,
        segments: version.segments,
        metadata: {
          wordCount: version.segments.reduce((acc, s) => acc + s.wordCount, 0),
          segmentCount: version.segments.length,
          lastAnalyzed: 0,
          version: version.timestamp,
          checksum: version.metadata.checksum,
          status: 'active',
        },
      };

      this.metrics.successfulRecoveries++;
      return recoveredDocument;
    } catch (error) {
      this.onEvent({
        type: 'error_occurred',
        documentId,
        timestamp: Date.now(),
        data: {
          error:
            error instanceof Error
              ? error.message
              : 'Unknown error during recovery',
          operation: 'recovery',
        },
      });
      return null;
    }
  }

  // Segment Recovery
  async recoverSegment(
    documentId: string,
    segmentId: string,
    targetVersion?: number
  ): Promise<DocumentSegment | null> {
    try {
      const version = targetVersion
        ? await this.getVersion(documentId, targetVersion)
        : (this.versions.get(documentId) || []).slice(-1)[0];

      if (!version) return null;

      const segment = version.segments.find(s => s.id === segmentId);
      if (!segment) return null;

      return {
        ...segment,
        lastAccessed: Date.now(),
        isLoaded: true,
      };
    } catch (error) {
      this.onEvent({
        type: 'error_occurred',
        documentId,
        segmentId,
        timestamp: Date.now(),
        data: {
          error:
            error instanceof Error
              ? error.message
              : 'Unknown error during segment recovery',
          operation: 'recovery',
        },
      });
      return null;
    }
  }

  // Maintenance
  async runMaintenance(): Promise<void> {
    const now = Date.now();
    const retentionThreshold = now - this.config.versionRetention;

    for (const [documentId, versions] of this.versions.entries()) {
      // Remove versions older than retention period
      const validVersions = versions.filter(
        v => v.timestamp > retentionThreshold
      );
      if (validVersions.length !== versions.length) {
        this.versions.set(documentId, validVersions);
      }
    }

    this.metrics.versionCount = this.getTotalVersionCount();
  }

  // Metrics
  getMetrics(): RecoveryMetrics {
    return { ...this.metrics };
  }

  private getTotalVersionCount(): number {
    return Array.from(this.versions.values()).reduce(
      (acc, versions) => acc + versions.length,
      0
    );
  }
}
