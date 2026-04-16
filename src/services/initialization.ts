import { autoSave } from '@/services/autoSave';
import { cacheService } from '@/services/cacheService';
import { characterService } from '@/services/characterService';
import { performanceService } from '@/services/performance';
import { StorageService } from '@/services/storage';
import type {
  ServiceConfig,
  ServiceHealthResult,
  ServiceLifecycle,
  createServiceFactory,
} from '@/services/types/service';
import { initErrorTracking } from '@/utils/errorTracking';
import { initMonacoEditor } from './editor/monaco';

class InitializationService implements ServiceLifecycle {
  private static instance: InitializationService;
  private config: ServiceConfig = {};
  private initialized = false;
  private storageInstance: Storage | null = null;

  private constructor() {
    // Register core services
    this.config.services = {
      storage: StorageService,
      character: characterService,
      cache: cacheService,
      performance: performanceService,
      autoSave: autoSave,
    };
  }

  public static getInstance(): InitializationService {
    if (!InitializationService.instance) {
      InitializationService.instance = new InitializationService();
    }
    return InitializationService.instance;
  }

  async initialize(config?: ServiceConfig): Promise<void> {
    if (this.initialized) {
      console.warn('Services already initialized');
      return;
    }

    this.config = config || {};

    try {
      await this.initializeStorage();
      await this.initializeEditorSettings();
      await this.setupErrorTracking();
      await this.setupPerformanceMonitoring();

      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize services:', error);
      throw error;
    }
  }

  private async initializeStorage(): Promise<void> {
    const { storage } = this.config;

    if (storage?.useIndexedDB) {
      // Initialize IndexedDB storage
      const request = indexedDB.open('appStorage', storage.version || 1);

      await new Promise<void>((resolve, reject) => {
        request.onerror = () => reject(new Error('Failed to open IndexedDB'));
        request.onsuccess = () => {
          this.storageInstance = request.result;
          resolve();
        };
      });
    } else {
      // Fallback to localStorage
      this.storageInstance = localStorage;
    }
  }

  private async initializeEditorSettings(): Promise<void> {
    const { editor } = this.config;

    if (editor) {
      await initMonacoEditor({
        theme: editor.theme,
        options: editor.options,
        language: editor.language,
      });
    }
  }

  private async setupErrorTracking(): Promise<void> {
    const { errorTracking } = this.config;

    if (errorTracking?.enabled) {
      initErrorTracking({
        sampleRate: errorTracking.sampleRate,
        ignorePatterns: errorTracking.ignorePatterns,
      });
    }
  }

  private async setupPerformanceMonitoring(): Promise<void> {
    const { performance } = this.config;

    if (performance?.enabled) {
      // Setup Performance Observer for long tasks
      if (typeof PerformanceObserver !== 'undefined') {
        const observer = new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            if (entry.duration > (performance.longTaskThreshold || 50)) {
              console.warn('Long task detected:', entry);
            }
          }
        });

        observer.observe({ entryTypes: ['longtask'] });
      }

      // Setup resource timing if enabled
      if (performance.resourceTiming) {
        const resourceObserver = new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            console.debug('Resource timing:', entry);
          }
        });

        resourceObserver.observe({ entryTypes: ['resource'] });
      }
    }
  }

  async dispose(): Promise<void> {
    if (!this.initialized) {
      return;
    }

    // Close IndexedDB connection if using it
    if (this.storageInstance instanceof IDBDatabase) {
      this.storageInstance.close();
    }

    this.initialized = false;
    this.storageInstance = null;
  }

  async getHealth(): Promise<ServiceHealthResult> {
    if (!this.initialized) {
      return {
        status: 'unhealthy',
        message: 'Service not initialized',
      };
    }

    try {
      // Check storage health
      const storageTest = this.storageInstance?.getItem('health_check');

      return {
        status: 'healthy',
        message: 'All systems operational',
        details: {
          storage: storageTest !== null,
          initialized: this.initialized,
        },
      };
    } catch (error) {
      return {
        status: 'degraded',
        message: 'Some systems experiencing issues',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      };
    }
  }

  public async healthCheck(): Promise<Record<string, ServiceHealthResult>> {
    const results: Record<string, ServiceHealthResult> = {};
    const timestamp = Date.now();

    for (const [name, service] of Object.entries(this.config.services || {})) {
      try {
        if ('healthCheck' in service) {
          results[name] = await service.healthCheck();
        } else {
          results[name] = {
            status: 'ready',
            message: 'Service active',
            timestamp,
          };
        }
      } catch (error) {
        results[name] = {
          status: 'error',
          message: error instanceof Error ? error.message : 'Health check failed',
          timestamp,
        };
      }
    }

    return results;
  }

  public cleanup(): void {
    for (const [name, service] of Object.entries(this.config.services || {})) {
      try {
        if ('cleanup' in service) {
          service.cleanup();
          console.log(`${name} service cleaned up`);
        }
      } catch (error) {
        console.error(`Failed to cleanup ${name} service:`, error);
      }
    }

    this.initialized = false;
    console.log('All services cleaned up');
  }
}

export const initializationService = createServiceFactory<InitializationService>(config => {
  const service = new InitializationService();
  if (config) {
    void service.initialize(config);
  }
  return service;
});
