import { ResourceManager } from '../../performance/ResourceManager';
import os from 'os';

jest.mock('os', () => ({
  totalmem: jest.fn(() => 16000000000), // 16GB
  freemem: jest.fn(() => 8000000000),   // 8GB
  cpus: jest.fn(() => Array(4).fill({ speed: 2500 })), // 4 cores
  uptime: jest.fn(() => 3600), // 1 hour
}));

jest.mock('../../utils/logger', () => ({
  createLogger: () => ({
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  }),
}));

describe('ResourceManager', () => {
  let manager: ResourceManager;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    manager = new ResourceManager();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('initialization', () => {
    it('should initialize with system metrics', () => {
      const metrics = manager.getResourceMetrics();
      expect(metrics).toMatchObject({
        cpuUsage: expect.any(Number),
        memoryUsage: expect.any(Number),
        totalMemory: expect.any(Number),
        freeMemory: expect.any(Number),
        uptime: expect.any(Number),
      });
    });

    it('should start monitoring on initialization', () => {
      expect(setInterval).toHaveBeenCalled();
      expect(setInterval).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Number)
      );
    });
  });

  describe('resource monitoring', () => {
    it('should update CPU usage metrics', async () => {
      const initialMetrics = manager.getResourceMetrics();
      
      // Mock CPU usage change
      jest.spyOn(process, 'cpuUsage').mockReturnValue({
        user: 500000,
        system: 500000,
      });
      
      jest.advanceTimersByTime(1000); // Advance past update interval
      await manager['updateResourceMetrics']();
      
      const updatedMetrics = manager.getResourceMetrics();
      expect(updatedMetrics.cpuUsage).not.toBe(initialMetrics.cpuUsage);
    });

    it('should update memory metrics', async () => {
      const initialMetrics = manager.getResourceMetrics();
      
      // Mock memory change
      (os.freemem as jest.Mock).mockReturnValue(4000000000); // 4GB free
      
      jest.advanceTimersByTime(1000);
      await manager['updateResourceMetrics']();
      
      const updatedMetrics = manager.getResourceMetrics();
      expect(updatedMetrics.freeMemory).toBe(4000000000);
      expect(updatedMetrics.memoryUsage).not.toBe(initialMetrics.memoryUsage);
    });

    it('should calculate memory usage percentage correctly', async () => {
      (os.totalmem as jest.Mock).mockReturnValue(16000000000); // 16GB total
      (os.freemem as jest.Mock).mockReturnValue(8000000000);  // 8GB free
      
      await manager['updateResourceMetrics']();
      const metrics = manager.getResourceMetrics();
      
      // Memory usage should be 50%
      expect(metrics.memoryUsage).toBe(50);
    });
  });

  describe('resource checking', () => {
    it('should check minimum free memory requirement', async () => {
      (os.freemem as jest.Mock).mockReturnValue(4000000000); // 4GB free
      
      const result = await manager.checkResources({
        minFreeMem: 8000000000, // Require 8GB free
      });
      
      expect(result).toBe(false);
    });

    it('should check maximum CPU usage requirement', async () => {
      jest.spyOn(manager as any, 'calculateCPUUsage')
        .mockResolvedValue(90); // 90% CPU usage
      
      const result = await manager.checkResources({
        maxCpuUsage: 80, // Max 80% CPU usage
      });
      
      expect(result).toBe(false);
    });

    it('should pass when resources are within limits', async () => {
      (os.freemem as jest.Mock).mockReturnValue(9000000000); // 9GB free
      jest.spyOn(manager as any, 'calculateCPUUsage')
        .mockResolvedValue(50); // 50% CPU usage
      
      const result = await manager.checkResources({
        minFreeMem: 8000000000, // Require 8GB free
        maxCpuUsage: 80, // Max 80% CPU usage
      });
      
      expect(result).toBe(true);
    });
  });

  describe('error handling', () => {
    it('should handle CPU calculation errors', async () => {
      jest.spyOn(process, 'cpuUsage').mockImplementation(() => {
        throw new Error('CPU usage error');
      });

      await manager['updateResourceMetrics']();
      const metrics = manager.getResourceMetrics();
      
      expect(metrics.cpuUsage).toBe(0);
    });

    it('should handle memory info errors', async () => {
      (os.freemem as jest.Mock).mockImplementation(() => {
        throw new Error('Memory info error');
      });

      await manager['updateResourceMetrics']();
      const metrics = manager.getResourceMetrics();
      
      expect(metrics.memoryUsage).toBeGreaterThanOrEqual(0);
      expect(metrics.freeMemory).toBeGreaterThanOrEqual(0);
    });

    it('should handle resource check errors gracefully', async () => {
      jest.spyOn(manager as any, 'updateResourceMetrics')
        .mockRejectedValue(new Error('Update failed'));

      const result = await manager.checkResources({
        minFreeMem: 8000000000,
        maxCpuUsage: 80,
      });
      
      expect(result).toBe(false);
    });
  });

  describe('cleanup', () => {
    it('should perform cleanup successfully', async () => {
      await expect(manager.cleanup()).resolves.not.toThrow();
    });

    it('should handle cleanup errors gracefully', async () => {
      // Simulate an error during cleanup
      jest.spyOn(manager as any, 'logger').mockImplementation(() => {
        throw new Error('Cleanup error');
      });

      await expect(manager.cleanup()).rejects.toThrow('Cleanup error');
    });
  });
}); 