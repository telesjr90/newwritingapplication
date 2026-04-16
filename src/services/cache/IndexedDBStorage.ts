import { createLogger } from '../../utils/logger';
import { CachedItem, CacheStorage } from './types';

export class IndexedDBStorage implements CacheStorage {
  private dbName = 'analysis-cache';
  private storeName = 'analysis';
  private dbVersion = 1;
  private logger = createLogger('IndexedDBStorage');
  private db: IDBDatabase | null = null;

  constructor(private isPrivateMode: boolean = false) {}

  private async getDB(): Promise<IDBDatabase> {
    if (this.db) {
      return this.db;
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        this.logger.error('Failed to open IndexedDB');
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve(request.result);
      };

      request.onupgradeneeded = event => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'key' });
        }
      };
    });
  }

  async get(key: string): Promise<CachedItem | null> {
    if (this.isPrivateMode) {
      return null;
    }

    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.storeName, 'readonly');
        const store = transaction.objectStore(this.storeName);
        const request = store.get(key);

        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => {
          this.logger.error('Failed to get item from IndexedDB', { key });
          reject(request.error);
        };
      });
    } catch (error) {
      this.logger.error('Error accessing IndexedDB', { error });
      return null;
    }
  }

  async set(key: string, item: CachedItem): Promise<void> {
    if (this.isPrivateMode) {
      return;
    }

    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.storeName, 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.put({ ...item, key });

        request.onsuccess = () => resolve();
        request.onerror = () => {
          this.logger.error('Failed to store item in IndexedDB', { key });
          reject(request.error);
        };
      });
    } catch (error) {
      this.logger.error('Error writing to IndexedDB', { error });
    }
  }

  async delete(key: string): Promise<void> {
    if (this.isPrivateMode) {
      return;
    }

    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.storeName, 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.delete(key);

        request.onsuccess = () => resolve();
        request.onerror = () => {
          this.logger.error('Failed to delete item from IndexedDB', { key });
          reject(request.error);
        };
      });
    } catch (error) {
      this.logger.error('Error deleting from IndexedDB', { error });
    }
  }

  async clear(): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.storeName, 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.clear();

        request.onsuccess = () => resolve();
        request.onerror = () => {
          this.logger.error('Failed to clear IndexedDB');
          reject(request.error);
        };
      });
    } catch (error) {
      this.logger.error('Error clearing IndexedDB', { error });
    }
  }

  async keys(): Promise<string[]> {
    if (this.isPrivateMode) {
      return [];
    }

    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.storeName, 'readonly');
        const store = transaction.objectStore(this.storeName);
        const request = store.getAllKeys();

        request.onsuccess = () => resolve(request.result as string[]);
        request.onerror = () => {
          this.logger.error('Failed to get keys from IndexedDB');
          reject(request.error);
        };
      });
    } catch (error) {
      this.logger.error('Error getting keys from IndexedDB', { error });
      return [];
    }
  }
}
