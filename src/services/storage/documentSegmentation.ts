import { IDBPDatabase, openDB } from 'idb';

interface DocumentSegment {
  id: string;
  documentId: string;
  content: string;
  index: number;
  lastModified: number;
}

const SEGMENT_SIZE = 10000; // Characters per segment
const DB_NAME = 'writing-assistant-segments-db';
const DB_VERSION = 1;
const SEGMENTS_STORE = 'segments';

class DocumentSegmentationService {
  private db: IDBPDatabase | null = null;

  async initialize(): Promise<void> {
    this.db = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(SEGMENTS_STORE)) {
          const store = db.createObjectStore(SEGMENTS_STORE, { keyPath: 'id' });
          store.createIndex('documentId', 'documentId');
          store.createIndex('index', 'index');
        }
      },
    });
  }

  private generateSegmentId(documentId: string, index: number): string {
    return `${documentId}_segment_${index}`;
  }

  private segmentContent(content: string): string[] {
    const segments: string[] = [];
    let currentIndex = 0;

    while (currentIndex < content.length) {
      // Find the nearest word boundary
      let endIndex = Math.min(currentIndex + SEGMENT_SIZE, content.length);
      if (endIndex < content.length) {
        // Look for the last space or newline within the segment size
        const lastSpace = content.lastIndexOf(' ', endIndex);
        const lastNewline = content.lastIndexOf('\n', endIndex);
        endIndex = Math.max(lastSpace, lastNewline);
        if (endIndex <= currentIndex) {
          // If no space found, force split at segment size
          endIndex = currentIndex + SEGMENT_SIZE;
        }
      }

      segments.push(content.slice(currentIndex, endIndex));
      currentIndex = endIndex;
    }

    return segments;
  }

  async saveSegments(documentId: string, content: string): Promise<void> {
    if (!this.db) {await this.initialize();}

    const segments = this.segmentContent(content);
    const lastModified = Date.now();

    // Delete existing segments
    const existingSegments = await this.db!.getAllFromIndex(SEGMENTS_STORE, 'documentId', documentId);
    for (const segment of existingSegments) {
      await this.db!.delete(SEGMENTS_STORE, segment.id);
    }

    // Save new segments
    const savePromises = segments.map((segmentContent, index) => {
      const segment: DocumentSegment = {
        id: this.generateSegmentId(documentId, index),
        documentId,
        content: segmentContent,
        index,
        lastModified,
      };
      return this.db!.put(SEGMENTS_STORE, segment);
    });

    await Promise.all(savePromises);
  }

  async getSegment(documentId: string, index: number): Promise<DocumentSegment | undefined> {
    if (!this.db) {await this.initialize();}
    return this.db!.get(SEGMENTS_STORE, this.generateSegmentId(documentId, index));
  }

  async getAllSegments(documentId: string): Promise<DocumentSegment[]> {
    if (!this.db) {await this.initialize();}
    const segments = await this.db!.getAllFromIndex(SEGMENTS_STORE, 'documentId', documentId);
    return segments.sort((a, b) => a.index - b.index);
  }

  async reassembleDocument(documentId: string): Promise<string> {
    const segments = await this.getAllSegments(documentId);
    return segments.map(segment => segment.content).join('');
  }

  async getSegmentCount(documentId: string): Promise<number> {
    const segments = await this.getAllSegments(documentId);
    return segments.length;
  }

  async deleteSegments(documentId: string): Promise<void> {
    if (!this.db) {await this.initialize();}
    const segments = await this.getAllSegments(documentId);
    const deletePromises = segments.map(segment =>
      this.db!.delete(SEGMENTS_STORE, segment.id)
    );
    await Promise.all(deletePromises);
  }
}

export const documentSegmentation = new DocumentSegmentationService();
export type { DocumentSegment };

