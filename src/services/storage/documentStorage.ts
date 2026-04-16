import { IDBPDatabase, openDB } from 'idb';
import { documentSegmentation } from '@/services/storage/documentSegmentation';

interface Document {
  id: string;
  content: string;
  title: string;
  lastModified: number;
  createdAt: number;
  version: number;
  segmented: boolean;
}

interface DocumentMetadata {
  id: string;
  title: string;
  lastModified: number;
  createdAt: number;
  version: number;
  segmented: boolean;
}

const DB_NAME = 'writing-assistant-db';
const DB_VERSION = 2;
const DOCS_STORE = 'documents';
const SEGMENT_THRESHOLD = 50000;

class DocumentStorage {
  private db: IDBPDatabase | null = null;

  async initialize(): Promise<void> {
    this.db = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (!db.objectStoreNames.contains(DOCS_STORE)) {
          const store = db.createObjectStore(DOCS_STORE, { keyPath: 'id' });
          store.createIndex('lastModified', 'lastModified');
          store.createIndex('title', 'title');
        }

        if (oldVersion < 2) {
          const store = db.transaction.objectStore(DOCS_STORE);
          if (!store.indexNames.contains('segmented')) {
            store.createIndex('segmented', 'segmented');
          }
        }
      },
    });
  }

  async saveDocument(doc: Omit<Document, 'version' | 'lastModified' | 'segmented'>): Promise<Document> {
    if (!this.db) {await this.initialize();}

    const existingDoc = await this.db!.get(DOCS_STORE, doc.id);
    const version = existingDoc ? existingDoc.version + 1 : 1;
    const lastModified = Date.now();
    const shouldSegment = doc.content.length > SEGMENT_THRESHOLD;

    const documentToSave: Document = {
      ...doc,
      version,
      lastModified,
      segmented: shouldSegment,
    };

    await this.db!.put(DOCS_STORE, documentToSave);

    if (shouldSegment) {
      await documentSegmentation.saveSegments(doc.id, doc.content);
    } else if (existingDoc?.segmented) {
      await documentSegmentation.deleteSegments(doc.id);
    }

    return documentToSave;
  }

  async getDocument(id: string): Promise<Document | undefined> {
    if (!this.db) {await this.initialize();}
    const doc = await this.db!.get(DOCS_STORE, id);

    if (doc?.segmented) {
      const content = await documentSegmentation.reassembleDocument(id);
      return { ...doc, content };
    }

    return doc;
  }

  async getAllDocuments(): Promise<DocumentMetadata[]> {
    if (!this.db) {await this.initialize();}
    const docs = await this.db!.getAll(DOCS_STORE);
    return docs.map(({ id, title, lastModified, createdAt, version, segmented }) => ({
      id,
      title,
      lastModified,
      createdAt,
      version,
      segmented,
    }));
  }

  async deleteDocument(id: string): Promise<void> {
    if (!this.db) {await this.initialize();}
    const doc = await this.getDocument(id);

    if (doc?.segmented) {
      await documentSegmentation.deleteSegments(id);
    }

    await this.db!.delete(DOCS_STORE, id);
  }

  async searchDocuments(query: string): Promise<DocumentMetadata[]> {
    if (!this.db) {await this.initialize();}
    const docs = await this.getAllDocuments();
    const lowerQuery = query.toLowerCase();

    return docs.filter(doc =>
      doc.title.toLowerCase().includes(lowerQuery)
    );
  }
}

export const documentStorage = new DocumentStorage();
export type { Document, DocumentMetadata };
