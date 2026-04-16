import { Redis } from 'ioredis';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { performanceMonitor } from '@/utils/security/performance/monitor';

// Types
export interface APIKey {
  id: string;
  key: string;
  service: string;
  createdAt: number;
  expiresAt: number;
  rotationSchedule: number; // in milliseconds
}

export interface APIKeyConfig {
  rotationSchedule?: number; // in milliseconds, default 24h
  keyLength?: number; // default 32
}

const APIKeyConfigSchema = z.object({
  rotationSchedule: z.number().min(0).default(24 * 60 * 60 * 1000), // 24 hours
  keyLength: z.number().min(16).max(64).default(32),
});

export class APIKeyManager {
  private static instance: APIKeyManager;
  private redis: Redis;
  private config: z.infer<typeof APIKeyConfigSchema>;
  private rotationInterval: NodeJS.Timeout | null = null;

  private constructor(config: APIKeyConfig = {}) {
    this.config = APIKeyConfigSchema.parse(config);
    this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
    this.startKeyRotation();
  }

  public static getInstance(config?: APIKeyConfig): APIKeyManager {
    if (!APIKeyManager.instance) {
      APIKeyManager.instance = new APIKeyManager(config);
    }
    return APIKeyManager.instance;
  }

  private generateKey(length: number = this.config.keyLength): string {
    return Buffer.from(uuidv4() + uuidv4()).toString('base64').slice(0, length);
  }

  private async getKey(service: string): Promise<APIKey | null> {
    const key = await this.redis.get(`apikey:${service}`);
    return key ? JSON.parse(key) : null;
  }

  private async setKey(apiKey: APIKey): Promise<void> {
    await this.redis.set(
      `apikey:${apiKey.service}`,
      JSON.stringify(apiKey),
      'EX',
      Math.ceil((apiKey.expiresAt - Date.now()) / 1000)
    );
  }

  private startKeyRotation(): void {
    // Check for key rotation every hour
    this.rotationInterval = setInterval(
      () => this.checkKeyRotation(),
      60 * 60 * 1000
    );
  }

  private async checkKeyRotation(): Promise<void> {
    performanceMonitor.mark('api-key-rotation-check-start');
    try {
      const keys = await this.redis.keys('apikey:*');
      for (const keyId of keys) {
        const service = keyId.replace('apikey:', '');
        const apiKey = await this.getKey(service);
        
        if (apiKey && Date.now() >= apiKey.expiresAt) {
          await this.rotateKey(service);
        }
      }
    } catch (error) {
      console.error('API key rotation check failed:', error);
    } finally {
      performanceMonitor.mark('api-key-rotation-check-end');
      performanceMonitor.measure(
        'api-key-rotation-check',
        'api-key-rotation-check-start',
        'api-key-rotation-check-end'
      );
    }
  }

  public async createKey(service: string): Promise<APIKey> {
    performanceMonitor.mark('api-key-creation-start');
    try {
      const existingKey = await this.getKey(service);
      if (existingKey) {
        throw new Error(`API key already exists for service: ${service}`);
      }

      const apiKey: APIKey = {
        id: uuidv4(),
        key: this.generateKey(),
        service,
        createdAt: Date.now(),
        expiresAt: Date.now() + this.config.rotationSchedule,
        rotationSchedule: this.config.rotationSchedule,
      };

      await this.setKey(apiKey);
      return apiKey;
    } finally {
      performanceMonitor.mark('api-key-creation-end');
      performanceMonitor.measure(
        'api-key-creation',
        'api-key-creation-start',
        'api-key-creation-end'
      );
    }
  }

  public async rotateKey(service: string): Promise<APIKey> {
    performanceMonitor.mark('api-key-rotation-start');
    try {
      const existingKey = await this.getKey(service);
      if (!existingKey) {
        throw new Error(`No API key found for service: ${service}`);
      }

      const newKey: APIKey = {
        ...existingKey,
        id: uuidv4(),
        key: this.generateKey(),
        createdAt: Date.now(),
        expiresAt: Date.now() + existingKey.rotationSchedule,
      };

      await this.setKey(newKey);
      return newKey;
    } finally {
      performanceMonitor.mark('api-key-rotation-end');
      performanceMonitor.measure(
        'api-key-rotation',
        'api-key-rotation-start',
        'api-key-rotation-end'
      );
    }
  }

  public async validateKey(service: string, key: string): Promise<boolean> {
    performanceMonitor.mark('api-key-validation-start');
    try {
      const apiKey = await this.getKey(service);
      if (!apiKey) {
        return false;
      }

      return apiKey.key === key && Date.now() < apiKey.expiresAt;
    } finally {
      performanceMonitor.mark('api-key-validation-end');
      performanceMonitor.measure(
        'api-key-validation',
        'api-key-validation-start',
        'api-key-validation-end'
      );
    }
  }

  public async cleanup(): Promise<void> {
    if (this.rotationInterval) {
      clearInterval(this.rotationInterval);
    }
    await this.redis.quit();
  }
}

// Export singleton instance
export const apiKeyManager = APIKeyManager.getInstance(); 
