import { CacheManager } from './CacheManager';
import { StorageError } from './errors';
import { RecoveryManager } from './RecoveryManager';
import {
  Document,
  DocumentMetadata,
  DocumentSegment,
  StorageConfig,
  StorageEvent,
  StorageMetrics,
} from './types';

export class DocumentManager {
  private cache: CacheManager<DocumentSegment>;
  private recovery: RecoveryManager;
  private documents: Map<string, Document> = new Map();
  private metrics: StorageMetrics = {
    totalSize: 0,
    documentCount: 0,
    segmentCount: 0,
    cacheMetrics: {
      totalSize: 0,
      entryCount: 0,
      hitRate: 0,
      missRate: 0,
      evictionCount: 0,
    },
    operationMetrics: {
      reads: { count: 0, totalTime: 0, errors: 0 },
      writes: { count: 0, totalTime: 0, errors: 0 },
      cache: { hits: 0, misses: 0, evictions: 0 },
    },
  };

  constructor(
    private config: StorageConfig,
    private onEvent: (event: StorageEvent) => void
  ) {
    this.cache = new CacheManager(
      {
        cacheSize: config.cacheSize,
        cleanupThreshold: config.cacheSize * 0.9, // 90% of cache size
      },
      this.handleCacheEvent.bind(this)
    );

    this.recovery = new RecoveryManager(
      {
        maxVersions: 10,
        autoSaveInterval: 300000, // 5 minutes
        versionRetention: 7 * 24 * 60 * 60 * 1000, // 7 days
      },
      this.handleRecoveryEvent.bind(this)
    );

    // Start maintenance interval
    setInterval(() => this.runMaintenance(), 60000); // Every minute
  }

  // Document Operations
  async createDocument(title: string, content: string): Promise<Document> {
    const startTime = performance.now();
    try {
      // Validate document size
      const size = new Blob([content]).size;
      if (size > this.config.maxDocumentSize) {
        throw new StorageError('Document exceeds maximum size', {
          code: 'quota_exceeded',
          operation: 'write',
          retryable: false,
        });
      }

      // Create document
      const document: Document = {
        id: crypto.randomUUID(),
        title,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        size,
        segments: [],
        metadata: this.createInitialMetadata(),
      };

      // Segment the document
      const segments = this.segmentContent(document.id, content);
      document.segments = segments.map(s => ({ ...s, isLoaded: false }));
      document.metadata.segmentCount = segments.length;
      document.metadata.wordCount = this.countWords(content);
      document.metadata.checksum = this.calculateChecksum(content);

      // Store document
      this.documents.set(document.id, document);
      this.updateMetrics('write', startTime);

      // Create initial version
      await this.recovery.createVersion(document);

      // Cache initial segments
      await Promise.all(
        segments
          .slice(0, 2)
          .map(segment =>
            this.cache.set(
              this.getSegmentKey(segment),
              segment,
              segment.content.length
            )
          )
      );

      return document;
    } catch (error) {
      this.handleError('write', error as Error);
      throw error;
    }
  }

  async getDocument(id: string): Promise<Document> {
    const startTime = performance.now();
    try {
      const document = this.documents.get(id);
      if (!document) {
        throw new StorageError('Document not found', {
          code: 'invalid_segment',
          operation: 'read',
          documentId: id,
          retryable: false,
        });
      }

      this.updateMetrics('read', startTime);
      return document;
    } catch (error) {
      this.handleError('read', error as Error);
      throw error;
    }
  }

  async getSegment(
    documentId: string,
    index: number
  ): Promise<DocumentSegment> {
    const startTime = performance.now();
    try {
      const document = await this.getDocument(documentId);
      const segment = document.segments[index];
      if (!segment) {
        throw new StorageError('Segment not found', {
          code: 'invalid_segment',
          operation: 'read',
          documentId,
          segmentId: `${documentId}:${index}`,
          retryable: false,
        });
      }

      // Try cache first
      const cachedSegment = await this.cache.get(this.getSegmentKey(segment));
      if (cachedSegment) {
        this.metrics.operationMetrics.cache.hits++;
        return cachedSegment;
      }

      // Try recovery if not in cache
      const recoveredSegment = await this.recovery.recoverSegment(
        documentId,
        segment.id
      );
      if (recoveredSegment) {
        await this.cache.set(
          this.getSegmentKey(recoveredSegment),
          recoveredSegment,
          recoveredSegment.content.length
        );
        return recoveredSegment;
      }

      // Load from storage
      this.metrics.operationMetrics.cache.misses++;
      segment.isLoaded = true;
      segment.lastAccessed = Date.now();

      // Cache the segment
      await this.cache.set(
        this.getSegmentKey(segment),
        segment,
        segment.content.length
      );

      this.updateMetrics('read', startTime);
      return segment;
    } catch (error) {
      this.handleError('read', error as Error);
      throw error;
    }
  }

  // Recovery Operations
  async recoverDocument(
    documentId: string,
    version?: number
  ): Promise<Document | null> {
    const recovered = await this.recovery.recoverDocument(documentId, version);
    if (recovered) {
      this.documents.set(recovered.id, recovered);
      return recovered;
    }
    return null;
  }

  // Utility Methods
  private segmentContent(
    documentId: string,
    content: string
  ): DocumentSegment[] {
    const words = content.split(/\s+/);
    const segments: DocumentSegment[] = [];

    for (let i = 0; i < words.length; i += this.config.segmentSize) {
      const segmentWords = words.slice(i, i + this.config.segmentSize);
      const segmentContent = segmentWords.join(' ');

      segments.push({
        id: crypto.randomUUID(),
        documentId,
        index: segments.length,
        content: segmentContent,
        wordCount: segmentWords.length,
        checksum: this.calculateChecksum(segmentContent),
        lastAccessed: Date.now(),
        isLoaded: false,
      });
    }

    return segments;
  }

  private createInitialMetadata(): DocumentMetadata {
    return {
      wordCount: 0,
      segmentCount: 0,
      lastAnalyzed: 0,
      version: 1,
      checksum: '',
      status: 'active',
    };
  }

  private calculateChecksum(content: string): string {
    return content
      .split('')
      .reduce((acc, char) => acc + char.charCodeAt(0), 0)
      .toString(16);
  }

  private countWords(content: string): number {
    return content.split(/\s+/).length;
  }

  private getSegmentKey(segment: DocumentSegment): string {
    return `${segment.documentId}:${segment.index}`;
  }

  // Event Handlers
  private handleCacheEvent(event: StorageEvent): void {
    if (event.type === 'cache_eviction') {
      this.metrics.operationMetrics.cache.evictions++;
    }
    this.onEvent(event);
  }

  private handleRecoveryEvent(event: StorageEvent): void {
    this.onEvent(event);
  }

  // Metrics and Maintenance
  private updateMetrics(operation: 'read' | 'write', startTime: number): void {
    const duration = performance.now() - startTime;
    const metrics =
      this.metrics.operationMetrics[operation === 'read' ? 'reads' : 'writes'];

    metrics.count++;
    metrics.totalTime += duration;

    this.metrics.totalSize = Array.from(this.documents.values()).reduce(
      (acc, doc) => acc + doc.size,
      0
    );
    this.metrics.documentCount = this.documents.size;
    this.metrics.segmentCount = Array.from(this.documents.values()).reduce(
      (acc, doc) => acc + doc.segments.length,
      0
    );
    this.metrics.cacheMetrics = this.cache.getMetrics();
  }

  private handleError(operation: 'read' | 'write', error: Error): void {
    const metrics =
      this.metrics.operationMetrics[operation === 'read' ? 'reads' : 'writes'];
    metrics.errors++;

    this.onEvent({
      type: 'error_occurred',
      documentId: (error as StorageError).documentId || 'unknown',
      timestamp: Date.now(),
      data: {
        error: error.message,
        operation,
        code: (error as StorageError).code,
      },
    });
  }

  private async runMaintenance(): Promise<void> {
    try {
      // Run cache maintenance
      await this.cache.runMaintenance();

      // Run recovery maintenance
      await this.recovery.runMaintenance();

      // Update document statuses
      for (const document of this.documents.values()) {
        const segments = document.segments.filter(s => s.isLoaded);
        if (segments.length > 5) {
          // If more than 5 segments are loaded
          // Unload least recently accessed segments
          segments
            .sort((a, b) => a.lastAccessed - b.lastAccessed)
            .slice(0, segments.length - 5)
            .forEach(segment => {
              segment.isLoaded = false;
              this.cache.delete(this.getSegmentKey(segment));
            });
        }
      }
    } catch (error) {
      console.error('Maintenance error:', error);
    }
  }

  getMetrics(): StorageMetrics {
    return { ...this.metrics };
  }
}
