import { DBSchema, IDBPDatabase, openDB } from 'idb';

interface WritingAppDB extends DBSchema {
  drafts: {
    key: string;
    value: {
      id: string;
      content: string;
      timestamp: string;
      metadata: Record<string, any>;
    };
    indexes: { 'by-timestamp': string };
  };
  analysis_results: {
    key: string;
    value: {
      id: string;
      documentId: string;
      results: Record<string, any>;
      timestamp: string;
    };
    indexes: { 'by-document': string };
  };
}

const DB_NAME = 'writing_app_db';
const DB_VERSION = 1;

let db: IDBPDatabase<WritingAppDB>;

export async function initDB() {
  db = await openDB<WritingAppDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Create drafts store
      const draftsStore = db.createObjectStore('drafts', {
        keyPath: 'id',
      });
      draftsStore.createIndex('by-timestamp', 'timestamp');

      // Create analysis results store
      const analysisStore = db.createObjectStore('analysis_results', {
        keyPath: 'id',
      });
      analysisStore.createIndex('by-document', 'documentId');
    },
  });
}

// Drafts operations
export async function saveDraft(draft: WritingAppDB['drafts']['value']) {
  await db.put('drafts', draft);
}

export async function getDraft(id: string) {
  return await db.get('drafts', id);
}

export async function getAllDrafts() {
  return await db.getAllFromIndex('drafts', 'by-timestamp');
}

export async function deleteDraft(id: string) {
  await db.delete('drafts', id);
}

// Analysis results operations
export async function saveAnalysisResult(result: WritingAppDB['analysis_results']['value']) {
  await db.put('analysis_results', result);
}

export async function getAnalysisResult(id: string) {
  return await db.get('analysis_results', id);
}

export async function getAnalysisResultsByDocument(documentId: string) {
  return await db.getAllFromIndex('analysis_results', 'by-document', documentId);
}

export async function deleteAnalysisResult(id: string) {
  await db.delete('analysis_results', id);
}

// Initialize DB when module is imported
initDB().catch(console.error);
