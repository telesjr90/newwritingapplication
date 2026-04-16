import { HorizontalScalingManager, ScalingMetrics, Instance } from '../../scalability/HorizontalScalingManager';

describe('HorizontalScalingManager', () => {
  let manager: HorizontalScalingManager;

  beforeEach(() => {
    manager = new HorizontalScalingManager();
  });

  describe('Instance Management', () => {
    it('should add new instances', () => {
      const instance: Omit<Instance, 'lastUpdated'> = {
        id: 'test-instance-1',
        status: 'running',
        metrics: {
          cpu: 0,
          memory: 0,
          requests: 0,
          latency: 0,
          errors: 0
        },
        region: 'us-east-1',
        version: '1.0.0'
      };

      let instanceAdded = false;
      manager.on('instanceAdded', () => {
        instanceAdded = true;
      });

      manager.addInstance(instance);
      const instances = manager.getInstances();

      expect(instances).toHaveLength(1);
      expect(instances[0].id).toBe('test-instance-1');
      expect(instanceAdded).toBe(true);
    });

    it('should update instance metrics', () => {
      const instance: Omit<Instance, 'lastUpdated'> = {
        id: 'test-instance-1',
        status: 'running',
        metrics: {
          cpu: 0,
          memory: 0,
          requests: 0,
          latency: 0,
          errors: 0
        },
        region: 'us-east-1',
        version: '1.0.0'
      };

      manager.addInstance(instance);

      const newMetrics: ScalingMetrics = {
        cpu: 75,
        memory: 80,
        requests: 1000,
        latency: 100,
        errors: 0
      };

      manager.updateInstanceMetrics('test-instance-1', newMetrics);
      const instances = manager.getInstances();

      expect(instances[0].metrics).toEqual(newMetrics);
    });

    it('should throw error when updating non-existent instance', () => {
      const newMetrics: ScalingMetrics = {
        cpu: 75,
        memory: 80,
        requests: 1000,
        latency: 100,
        errors: 0
      };

      expect(() => {
        manager.updateInstanceMetrics('non-existent', newMetrics);
      }).toThrow('Instance non-existent not found');
    });
  });

  describe('Scaling Rules', () => {
    it('should add new scaling rules', () => {
      const rule = {
        metric: 'cpu' as const,
        threshold: 90,
        action: 'scale_up' as const,
        cooldown: 300000,
        minInstances: 2,
        maxInstances: 10,
        stepSize: 1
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

    it('should remove scaling rules', () => {
      const rule = {
        metric: 'cpu' as const,
        threshold: 90,
        action: 'scale_up' as const,
        cooldown: 300000,
        minInstances: 2,
        maxInstances: 10,
        stepSize: 1
      };

      let ruleRemoved = false;
      manager.on('ruleRemoved', () => {
        ruleRemoved = true;
      });

      manager.addRule(rule);
      manager.removeRule('cpu', 'scale_up');
      const rules = manager.getRules();

      expect(rules).not.toContainEqual(rule);
      expect(ruleRemoved).toBe(true);
    });
  });

  describe('Metrics History', () => {
    it('should maintain metrics history for instances', () => {
      const instance: Omit<Instance, 'lastUpdated'> = {
        id: 'test-instance-1',
        status: 'running',
        metrics: {
          cpu: 0,
          memory: 0,
          requests: 0,
          latency: 0,
          errors: 0
        },
        region: 'us-east-1',
        version: '1.0.0'
      };

      manager.addInstance(instance);

      const metrics1: ScalingMetrics = {
        cpu: 75,
        memory: 80,
        requests: 1000,
        latency: 100,
        errors: 0
      };

      const metrics2: ScalingMetrics = {
        cpu: 85,
        memory: 85,
        requests: 1200,
        latency: 120,
        errors: 0
      };

      manager.updateInstanceMetrics('test-instance-1', metrics1);
      manager.updateInstanceMetrics('test-instance-1', metrics2);

      const history = manager.getMetricsHistory('test-instance-1');
      expect(history).toHaveLength(2);
      expect(history[0]).toEqual(metrics1);
      expect(history[1]).toEqual(metrics2);
    });

    it('should limit metrics history size', () => {
      const instance: Omit<Instance, 'lastUpdated'> = {
        id: 'test-instance-1',
        status: 'running',
        metrics: {
          cpu: 0,
          memory: 0,
          requests: 0,
          latency: 0,
          errors: 0
        },
        region: 'us-east-1',
        version: '1.0.0'
      };

      manager.addInstance(instance);

      // Add 150 metrics updates
      for (let i = 0; i < 150; i++) {
        manager.updateInstanceMetrics('test-instance-1', {
          cpu: i,
          memory: i,
          requests: i,
          latency: i,
          errors: 0
        });
      }

      const history = manager.getMetricsHistory('test-instance-1');
      expect(history.length).toBeLessThanOrEqual(100);
    });
  });

  describe('Auto Scaling', () => {
    it('should trigger scale up when threshold is exceeded', (done) => {
      const instance: Omit<Instance, 'lastUpdated'> = {
        id: 'test-instance-1',
        status: 'running',
        metrics: {
          cpu: 0,
          memory: 0,
          requests: 0,
          latency: 0,
          errors: 0
        },
        region: 'us-east-1',
        version: '1.0.0'
      };

      manager.addInstance(instance);

      let scalingTriggered = false;
      manager.on('scaling', ({ action }) => {
        if (action === 'scale_up') {
          scalingTriggered = true;
        }
      });

      manager.updateInstanceMetrics('test-instance-1', {
        cpu: 90,
        memory: 85,
        requests: 1500,
        latency: 150,
        errors: 0
      });

      // Wait for scaling action to complete
      setTimeout(() => {
        expect(scalingTriggered).toBe(true);
        const instances = manager.getInstances();
        expect(instances.length).toBeGreaterThan(1);
        done();
      }, 100);
    });

    it('should trigger scale down when utilization is low', (done) => {
      // Add multiple instances
      for (let i = 0; i < 5; i++) {
        const instance: Omit<Instance, 'lastUpdated'> = {
          id: `test-instance-${i}`,
          status: 'running',
          metrics: {
            cpu: 20,
            memory: 20,
            requests: 100,
            latency: 50,
            errors: 0
          },
          region: 'us-east-1',
          version: '1.0.0'
        };
        manager.addInstance(instance);
      }

      let scalingTriggered = false;
      manager.on('scaling', ({ action }) => {
        if (action === 'scale_down') {
          scalingTriggered = true;
        }
      });

      // Update metrics to trigger scale down
      manager.getInstances().forEach(instance => {
        manager.updateInstanceMetrics(instance.id, {
          cpu: 20,
          memory: 20,
          requests: 100,
          latency: 50,
          errors: 0
        });
      });

      // Wait for scaling action to complete
      setTimeout(() => {
        expect(scalingTriggered).toBe(true);
        const instances = manager.getInstances();
        expect(instances.length).toBeLessThan(5);
        done();
      }, 100);
    });
  });
}); 