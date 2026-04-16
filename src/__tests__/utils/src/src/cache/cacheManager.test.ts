import { CacheManager, CacheConfig, CacheError } from '../../../utils/cache/cacheManager';
import Redis from 'ioredis';

jest.mock('ioredis');

describe('CacheManager', () => {
  let cacheManager: CacheManager;
  const mockRedis = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
    keys: jest.fn(),
    mget: jest.fn(),
    pipeline: jest.fn(),
    quit: jest.fn(),
    on: jest.fn()
  };

  const defaultConfig: CacheConfig = {
    host: 'localhost',
    port: 6379,
    ttl: 3600,
    prefix: 'test'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (Redis as jest.Mock).mockImplementation(() => mockRedis);
    mockRedis.pipeline.mockReturnValue({
      set: jest.fn(),
      exec: jest.fn().mockResolvedValue([])
    });
    cacheManager = new CacheManager(defaultConfig);
  });

  describe('constructor', () => {
    it('should create instance with valid config', () => {
      expect(cacheManager).toBeInstanceOf(CacheManager);
      expect(Redis).toHaveBeenCalledWith(expect.objectContaining({
        host: defaultConfig.host,
        port: defaultConfig.port
      }));
    });

    it('should throw error with invalid config', () => {
      expect(() => new CacheManager({
        ...defaultConfig,
        ttl: -1
      })).toThrow(CacheError);
    });
  });

  describe('get', () => {
    it('should return parsed value when key exists', async () => {
      const mockValue = JSON.stringify({ data: 'test' });
      mockRedis.get.mockResolvedValue(mockValue);

      const result = await cacheManager.get('key');
      expect(result).toEqual({ data: 'test' });
      expect(mockRedis.get).toHaveBeenCalledWith('test:key');
    });

    it('should return null when key does not exist', async () => {
      mockRedis.get.mockResolvedValue(null);

      const result = await cacheManager.get('key');
      expect(result).toBeNull();
    });

    it('should throw CacheError on Redis error', async () => {
      mockRedis.get.mockRejectedValue(new Error('Redis error'));

      await expect(cacheManager.get('key')).rejects.toThrow(CacheError);
    });
  });

  describe('set', () => {
    it('should set value with default TTL', async () => {
      const value = { data: 'test' };
      await cacheManager.set('key', value);

      expect(mockRedis.set).toHaveBeenCalledWith(
        'test:key',
        JSON.stringify(value),
        'EX',
        defaultConfig.ttl
      );
    });

    it('should set value with custom TTL', async () => {
      const value = { data: 'test' };
      const customTTL = 1800;
      await cacheManager.set('key', value, customTTL);

      expect(mockRedis.set).toHaveBeenCalledWith(
        'test:key',
        JSON.stringify(value),
        'EX',
        customTTL
      );
    });

    it('should throw CacheError on Redis error', async () => {
      mockRedis.set.mockRejectedValue(new Error('Redis error'));

      await expect(cacheManager.set('key', 'value')).rejects.toThrow(CacheError);
    });
  });

  describe('delete', () => {
    it('should delete key', async () => {
      await cacheManager.delete('key');
      expect(mockRedis.del).toHaveBeenCalledWith('test:key');
    });

    it('should throw CacheError on Redis error', async () => {
      mockRedis.del.mockRejectedValue(new Error('Redis error'));

      await expect(cacheManager.delete('key')).rejects.toThrow(CacheError);
    });
  });

  describe('has', () => {
    it('should return true when key exists', async () => {
      mockRedis.exists.mockResolvedValue(1);

      const result = await cacheManager.has('key');
      expect(result).toBe(true);
    });

    it('should return false when key does not exist', async () => {
      mockRedis.exists.mockResolvedValue(0);

      const result = await cacheManager.has('key');
      expect(result).toBe(false);
    });

    it('should throw CacheError on Redis error', async () => {
      mockRedis.exists.mockRejectedValue(new Error('Redis error'));

      await expect(cacheManager.has('key')).rejects.toThrow(CacheError);
    });
  });

  describe('clear', () => {
    it('should clear all keys with prefix', async () => {
      mockRedis.keys.mockResolvedValue(['test:key1', 'test:key2']);
      await cacheManager.clear();

      expect(mockRedis.del).toHaveBeenCalledWith('test:key1', 'test:key2');
    });

    it('should not call del when no keys exist', async () => {
      mockRedis.keys.mockResolvedValue([]);
      await cacheManager.clear();

      expect(mockRedis.del).not.toHaveBeenCalled();
    });

    it('should throw CacheError on Redis error', async () => {
      mockRedis.keys.mockRejectedValue(new Error('Redis error'));

      await expect(cacheManager.clear()).rejects.toThrow(CacheError);
    });
  });

  describe('getMultiple', () => {
    it('should return multiple values', async () => {
      const mockValues = [
        JSON.stringify({ data: 'test1' }),
        null,
        JSON.stringify({ data: 'test3' })
      ];
      mockRedis.mget.mockResolvedValue(mockValues);

      const result = await cacheManager.getMultiple(['key1', 'key2', 'key3']);
      expect(result).toEqual([
        { data: 'test1' },
        null,
        { data: 'test3' }
      ]);
    });

    it('should throw CacheError on Redis error', async () => {
      mockRedis.mget.mockRejectedValue(new Error('Redis error'));

      await expect(cacheManager.getMultiple(['key1', 'key2'])).rejects.toThrow(CacheError);
    });
  });

  describe('setMultiple', () => {
    it('should set multiple values', async () => {
      const entries = [
        { key: 'key1', value: { data: 'test1' } },
        { key: 'key2', value: { data: 'test2' }, ttl: 1800 }
      ];

      await cacheManager.setMultiple(entries);
      expect(mockRedis.pipeline).toHaveBeenCalled();
    });

    it('should throw CacheError on Redis error', async () => {
      mockRedis.pipeline.mockReturnValue({
        set: jest.fn(),
        exec: jest.fn().mockRejectedValue(new Error('Redis error'))
      });

      await expect(cacheManager.setMultiple([
        { key: 'key1', value: 'value1' }
      ])).rejects.toThrow(CacheError);
    });
  });

  describe('disconnect', () => {
    it('should quit Redis connection', async () => {
      await cacheManager.disconnect();
      expect(mockRedis.quit).toHaveBeenCalled();
    });

    it('should throw CacheError on Redis error', async () => {
      mockRedis.quit.mockRejectedValue(new Error('Redis error'));

      await expect(cacheManager.disconnect()).rejects.toThrow(CacheError);
    });
  });
}); 