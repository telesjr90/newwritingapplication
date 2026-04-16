import { VerticalScalingManager, ResourceLimits, ResourceUtilization } from '../../scalability/VerticalScalingManager';

describe('VerticalScalingManager', () => {
  let manager: VerticalScalingManager;
  const initialLimits: ResourceLimits = {
    cpu: {
      min: 1,
      max: 8,
      current: 2
    },
    memory: {
      min: 1024,
      max: 8192,
      current: 2048
    },
    storage: {
      min: 10240,
      max: 102400,
      current: 20480
    },
    network: {
      bandwidth: 1000,
      iops: 1000
    }
  };

  beforeEach(() => {
    manager = new VerticalScalingManager(initialLimits);
  });

  describe('Resource Management', () => {
    it('should initialize with correct resource limits', () => {
      const limits = manager.getResourceLimits();
      expect(limits).toEqual(initialLimits);
    });

    it('should update resource limits', () => {
      const newLimits: Partial<ResourceLimits> = {
        cpu: {
          min: 2,
          max: 16,
          current: 4
        }
      };

      let limitsUpdated = false;
      manager.on('limitsUpdated', () => {
        limitsUpdated = true;
      });

      manager.setResourceLimits(newLimits);
      const limits = manager.getResourceLimits();

      expect(limits.cpu).toEqual(newLimits.cpu);
      expect(limitsUpdated).toBe(true);
    });

    it('should track current utilization', () => {
      const utilization: ResourceUtilization = {
        cpu: 75,
        memory: 80,
        storage: 60,
        network: {
          inbound: 500,
          outbound: 300,
          iops: 800
        }
      };

      let utilizationUpdated = false;
      manager.on('utilizationUpdated', () => {
        utilizationUpdated = true;
      });

      manager.updateUtilization(utilization);
      const currentUtilization = manager.getCurrentUtilization();

      expect(currentUtilization).toEqual(utilization);
      expect(utilizationUpdated).toBe(true);
    });
  });

  describe('Optimization Rules', () => {
    it('should add new optimization rules', () => {
      const rule = {
        resource: 'cpu' as const,
        threshold: {
          high: 85,
          low: 25
        },
        stepSize: {
          up: 2,
          down: 1
        },
        cooldown: 300000
      };

      let ruleAdded = false;
      manager.on('ruleAdded', () => {
        ruleAdded = true;
      });

      manager.addRule(rule);
      const rules = manager.getRules();

      expect(rules).toContainEqual(rule);
      expect(ruleAdded).toBe(true);
    });

    it('should remove optimization rules', () => {
      const rule = {
        resource: 'memory' as const,
        threshold: {
          high: 85,
          low: 25
        },
        stepSize: {
          up: 512,
          down: 256
        },
        cooldown: 300000
      };

      let ruleRemoved = false;
      manager.on('ruleRemoved', () => {
        ruleRemoved = true;
      });

      manager.addRule(rule);
      manager.removeRule('memory');
      const rules = manager.getRules();

      expect(rules).not.toContainEqual(rule);
      expect(ruleRemoved).toBe(true);
    });
  });

  describe('Resource Optimization', () => {
    it('should scale up resources when utilization is high', () => {
      let resourceScaled = false;
      manager.on('resourceScaled', ({ action, resource, value }) => {
        if (action === 'scale_up' && resource === 'cpu') {
          resourceScaled = true;
        }
      });

      manager.updateUtilization({
        cpu: 90,
        memory: 60,
        storage: 50,
        network: {
          inbound: 500,
          outbound: 300,
          iops: 800
        }
      });

      expect(resourceScaled).toBe(true);
      const limits = manager.getResourceLimits();
      expect(limits.cpu.current).toBeGreaterThan(initialLimits.cpu.current);
    });

    it('should scale down resources when utilization is low', () => {
      // First set a higher current value
      manager.setResourceLimits({
        cpu: {
          ...initialLimits.cpu,
          current: 6
        }
      });

      let resourceScaled = false;
      manager.on('resourceScaled', ({ action, resource, value }) => {
        if (action === 'scale_down' && resource === 'cpu') {
          resourceScaled = true;
        }
      });

      manager.updateUtilization({
        cpu: 15,
        memory: 60,
        storage: 50,
        network: {
          inbound: 500,
          outbound: 300,
          iops: 800
        }
      });

      expect(resourceScaled).toBe(true);
      const limits = manager.getResourceLimits();
      expect(limits.cpu.current).toBeLessThan(6);
    });

    it('should respect resource limits when scaling', () => {
      // Try to scale beyond max limit
      manager.updateUtilization({
        cpu: 95,
        memory: 95,
        storage: 95,
        network: {
          inbound: 950,
          outbound: 950,
          iops: 950
        }
      });

      const limits = manager.getResourceLimits();
      expect(limits.cpu.current).toBeLessThanOrEqual(limits.cpu.max);
      expect(limits.memory.current).toBeLessThanOrEqual(limits.memory.max);
      expect(limits.storage.current).toBeLessThanOrEqual(limits.storage.max);
    });
  });

  describe('Resource Trends', () => {
    it('should calculate resource trends correctly', () => {
      // Add utilization data points
      for (let i = 0; i < 10; i++) {
        manager.updateUtilization({
          cpu: 50 + i * 5, // Increasing trend
          memory: 80 - i * 2, // Decreasing trend
          storage: 60, // Stable trend
          network: {
            inbound: 500,
            outbound: 300,
            iops: 800
          }
        });
      }

      const trends = manager.getResourceTrends();

      expect(trends.cpu.trend).toBe('increasing');
      expect(trends.memory.trend).toBe('decreasing');
      expect(trends.storage.trend).toBe('stable');
    });

    it('should maintain utilization history', () => {
      for (let i = 0; i < 20; i++) {
        manager.updateUtilization({
          cpu: 50 + i,
          memory: 60 + i,
          storage: 70 + i,
          network: {
            inbound: 500 + i * 10,
            outbound: 300 + i * 10,
            iops: 800 + i * 10
          }
        });
      }

      const history = manager.getUtilizationHistory();
      expect(history.length).toBeLessThanOrEqual(100);
      expect(history[history.length - 1].cpu).toBeGreaterThan(history[0].cpu);
    });
  });
}); 