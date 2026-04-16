import { SystemScalabilityManager, ScalingMetrics, ScalingRule, Instance } from '../../scalability/SystemScalabilityManager';

describe('SystemScalabilityManager', () => {
  let manager: SystemScalabilityManager;

  beforeEach(() => {
    manager = new SystemScalabilityManager();
  });

  describe('Horizontal Scaling', () => {
    const testInstance: Omit<Instance, 'id' | 'created'> = {
      name: 'test-instance',
      type: 'application',
      status: 'running',
      metrics: {
        cpu: {
          usage: 0,
          limit: 100
        },
        memory: {
          usage: 0,
          limit: 1024
        },
        network: {
          ingress: 0,
          egress: 0
        }
      },
      config: {
        size: 'medium',
        region: 'us-east-1',
        zone: 'us-east-1a'
      }
    };

    it('should add instances', () => {
      let instanceAdded = false;
      manager.on('instanceAdded', () => {
        instanceAdded = true;
      });

      const instance = manager.addInstance(testInstance);

      expect(instance.id).toBeDefined();
      expect(instance.created).toBeDefined();
      expect(instance.status).toBe('running');
      expect(instanceAdded).toBe(true);
    });

    it('should update instance metrics', () => {
      const instance = manager.addInstance(testInstance);
      
      let metricsUpdated = false;
      manager.on('instanceMetricsUpdated', () => {
        metricsUpdated = true;
      });

      const metrics = {
        cpu: {
          usage: 75,
          limit: 100
        },
        memory: {
          usage: 512,
          limit: 1024
        },
        network: {
          ingress: 1000,
          egress: 500
        }
      };

      const updatedInstance = manager.updateInstanceMetrics(instance.id, metrics);

      expect(updatedInstance.metrics).toEqual(metrics);
      expect(metricsUpdated).toBe(true);
    });

    it('should check scaling rules', () => {
      const instance = manager.addInstance(testInstance);
      
      const rule: ScalingRule = {
        metric: 'cpu',
        condition: 'greater_than',
        threshold: 80,
        duration: 300,
        action: 'scale_out',
        cooldown: 600
      };

      manager.addScalingRule(rule);

      // Update metrics to trigger scaling
      manager.updateInstanceMetrics(instance.id, {
        cpu: {
          usage: 85,
          limit: 100
        },
        memory: {
          usage: 512,
          limit: 1024
        },
        network: {
          ingress: 1000,
          egress: 500
        }
      });

      const scalingDecision = manager.checkScalingRules();

      expect(scalingDecision.shouldScale).toBe(true);
      expect(scalingDecision.action).toBe('scale_out');
      expect(scalingDecision.reason).toContain('CPU usage');
    });
  });

  describe('Vertical Scaling', () => {
    const testInstance: Omit<Instance, 'id' | 'created'> = {
      name: 'test-instance',
      type: 'application',
      status: 'running',
      metrics: {
        cpu: {
          usage: 0,
          limit: 100
        },
        memory: {
          usage: 0,
          limit: 1024
        },
        network: {
          ingress: 0,
          egress: 0
        }
      },
      config: {
        size: 'medium',
        region: 'us-east-1',
        zone: 'us-east-1a'
      }
    };

    it('should resize instances', () => {
      const instance = manager.addInstance(testInstance);
      
      let instanceResized = false;
      manager.on('instanceResized', () => {
        instanceResized = true;
      });

      const resizedInstance = manager.resizeInstance(instance.id, {
        size: 'large',
        cpu: {
          limit: 200
        },
        memory: {
          limit: 2048
        }
      });

      expect(resizedInstance.config.size).toBe('large');
      expect(resizedInstance.metrics.cpu.limit).toBe(200);
      expect(resizedInstance.metrics.memory.limit).toBe(2048);
      expect(instanceResized).toBe(true);
    });

    it('should optimize resource allocation', () => {
      const instance = manager.addInstance(testInstance);
      
      // Update metrics to show underutilization
      manager.updateInstanceMetrics(instance.id, {
        cpu: {
          usage: 20,
          limit: 100
        },
        memory: {
          usage: 256,
          limit: 1024
        },
        network: {
          ingress: 100,
          egress: 50
        }
      });

      const optimization = manager.optimizeResources();

      expect(optimization.recommendations).toBeDefined();
      expect(optimization.potentialSavings).toBeDefined();
      expect(optimization.recommendations[0].action).toBe('resize_down');
    });
  });

  describe('Load Balancing', () => {
    beforeEach(() => {
      // Add multiple instances
      ['instance1', 'instance2', 'instance3'].forEach(name => {
        manager.addInstance({
          name,
          type: 'application',
          status: 'running',
          metrics: {
            cpu: { usage: 0, limit: 100 },
            memory: { usage: 0, limit: 1024 },
            network: { ingress: 0, egress: 0 }
          },
          config: {
            size: 'medium',
            region: 'us-east-1',
            zone: 'us-east-1a'
          }
        });
      });
    });

    it('should distribute load evenly', () => {
      const distribution = manager.distributeLoad({
        totalRequests: 3000,
        requestType: 'http',
        distribution: 'round_robin'
      });

      expect(distribution.allocations).toHaveLength(3);
      expect(distribution.allocations[0].requests).toBe(1000);
      expect(distribution.allocations[1].requests).toBe(1000);
      expect(distribution.allocations[2].requests).toBe(1000);
    });

    it('should handle weighted distribution', () => {
      // Update instance capacities
      const instances = manager.getInstances();
      manager.updateInstanceMetrics(instances[0].id, {
        cpu: { usage: 20, limit: 100 },
        memory: { usage: 256, limit: 1024 },
        network: { ingress: 100, egress: 50 }
      });
      manager.updateInstanceMetrics(instances[1].id, {
        cpu: { usage: 40, limit: 100 },
        memory: { usage: 512, limit: 1024 },
        network: { ingress: 200, egress: 100 }
      });
      manager.updateInstanceMetrics(instances[2].id, {
        cpu: { usage: 60, limit: 100 },
        memory: { usage: 768, limit: 1024 },
        network: { ingress: 300, egress: 150 }
      });

      const distribution = manager.distributeLoad({
        totalRequests: 3000,
        requestType: 'http',
        distribution: 'weighted'
      });

      expect(distribution.allocations).toHaveLength(3);
      expect(distribution.allocations[0].requests).toBeGreaterThan(distribution.allocations[1].requests);
      expect(distribution.allocations[1].requests).toBeGreaterThan(distribution.allocations[2].requests);
    });
  });

  describe('Resource Management', () => {
    beforeEach(() => {
      // Add instances with different configurations
      manager.addInstance({
        name: 'web-1',
        type: 'web',
        status: 'running',
        metrics: {
          cpu: { usage: 0, limit: 100 },
          memory: { usage: 0, limit: 1024 },
          network: { ingress: 0, egress: 0 }
        },
        config: {
          size: 'small',
          region: 'us-east-1',
          zone: 'us-east-1a'
        }
      });

      manager.addInstance({
        name: 'api-1',
        type: 'api',
        status: 'running',
        metrics: {
          cpu: { usage: 0, limit: 200 },
          memory: { usage: 0, limit: 2048 },
          network: { ingress: 0, egress: 0 }
        },
        config: {
          size: 'medium',
          region: 'us-east-1',
          zone: 'us-east-1b'
        }
      });
    });

    it('should calculate resource utilization', () => {
      const instances = manager.getInstances();
      
      // Update metrics
      manager.updateInstanceMetrics(instances[0].id, {
        cpu: { usage: 60, limit: 100 },
        memory: { usage: 512, limit: 1024 },
        network: { ingress: 1000, egress: 500 }
      });

      manager.updateInstanceMetrics(instances[1].id, {
        cpu: { usage: 120, limit: 200 },
        memory: { usage: 1536, limit: 2048 },
        network: { ingress: 2000, egress: 1000 }
      });

      const utilization = manager.calculateResourceUtilization();

      expect(utilization.overall).toBeDefined();
      expect(utilization.byType).toBeDefined();
      expect(utilization.byRegion).toBeDefined();
      expect(utilization.overall.cpu).toBe(60); // (60% + 60%) / 2
      expect(utilization.byType.web.memory).toBe(50); // 512/1024 * 100
      expect(utilization.byType.api.memory).toBe(75); // 1536/2048 * 100
    });

    it('should identify resource bottlenecks', () => {
      const instances = manager.getInstances();
      
      // Update metrics to show high utilization
      manager.updateInstanceMetrics(instances[0].id, {
        cpu: { usage: 90, limit: 100 },
        memory: { usage: 922, limit: 1024 }, // 90%
        network: { ingress: 1000, egress: 500 }
      });

      manager.updateInstanceMetrics(instances[1].id, {
        cpu: { usage: 180, limit: 200 }, // 90%
        memory: { usage: 1024, limit: 2048 },
        network: { ingress: 2000, egress: 1000 }
      });

      const bottlenecks = manager.identifyBottlenecks({
        thresholds: {
          cpu: 85,
          memory: 85,
          network: 85
        }
      });

      expect(bottlenecks).toHaveLength(2);
      expect(bottlenecks[0].resource).toBe('cpu');
      expect(bottlenecks[0].instances).toContain(instances[0].id);
      expect(bottlenecks[1].resource).toBe('memory');
      expect(bottlenecks[1].instances).toContain(instances[0].id);
    });
  });
}); 