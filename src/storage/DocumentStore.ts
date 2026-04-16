import { IDBPDatabase, openDB } from 'idb';

interface Document {
  id: string;
  content: string;
  lastModified: number;
  metadata: {
    title: string;
    wordCount: number;
    chapterCount: number;
  };
}

interface DocumentSegment {
  id: string;
  documentId: string;
  content: string;
  index: number;
}

export class DocumentStore {
  private db: IDBPDatabase | null = null;
  private readonly DB_NAME = 'writing-assistant-db';
  private readonly DOCUMENT_STORE = 'documents';
  private readonly SEGMENT_STORE = 'segments';

  async initialize(): Promise<void> {
    this.db = await openDB(this.DB_NAME, 1, {
      upgrade(db) {
        // Documents store
        if (!db.objectStoreNames.contains('documents')) {
          db.createObjectStore('documents', { keyPath: 'id' });
        }
        // Segments store
        if (!db.objectStoreNames.contains('segments')) {
          const segmentStore = db.createObjectStore('segments', {
            keyPath: 'id',
          });
          segmentStore.createIndex('documentId', 'documentId');
        }
      },
    });
  }

  async saveDocument(document: Document): Promise<void> {
    if (!this.db) await this.initialize();
    await this.db!.put(this.DOCUMENT_STORE, document);
  }

  async getDocument(id: string): Promise<Document | undefined> {
    if (!this.db) await this.initialize();
    return this.db!.get(this.DOCUMENT_STORE, id);
  }

  async saveSegment(segment: DocumentSegment): Promise<void> {
    if (!this.db) await this.initialize();
    await this.db!.put(this.SEGMENT_STORE, segment);
  }

  async getSegments(documentId: string): Promise<DocumentSegment[]> {
    if (!this.db) await this.initialize();
    const tx = this.db!.transaction(this.SEGMENT_STORE, 'readonly');
    const index = tx.store.index('documentId');
    return index.getAll(documentId);
  }

  async deleteDocument(id: string): Promise<void> {
    if (!this.db) await this.initialize();
    const tx = this.db!.transaction(
      [this.DOCUMENT_STORE, this.SEGMENT_STORE],
      'readwrite'
    );
    await tx.objectStore(this.DOCUMENT_STORE).delete(id);
    const segmentIndex = tx.objectStore(this.SEGMENT_STORE).index('documentId');
    const segments = await segmentIndex.getAllKeys(id);
    await Promise.all(
      segments.map(segmentId =>
        tx.objectStore(this.SEGMENT_STORE).delete(segmentId)
      )
    );
    await tx.done;
  }

  async cleanup(): Promise<void> {
    if (!this.db) return;
    const now = Date.now();
    const tx = this.db.transaction(this.DOCUMENT_STORE, 'readwrite');
    const store = tx.objectStore(this.DOCUMENT_STORE);
    const documents = await store.getAll();

    // Keep only documents modified in the last 30 days
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    const oldDocuments = documents.filter(
      doc => doc.lastModified < thirtyDaysAgo
    );

    await Promise.all(oldDocuments.map(doc => this.deleteDocument(doc.id)));
  }
}
