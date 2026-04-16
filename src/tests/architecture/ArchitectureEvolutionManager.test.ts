import { ArchitectureEvolutionManager, ServiceConfig, MigrationPlan, ServiceMetrics } from '../../architecture/ArchitectureEvolutionManager';

describe('ArchitectureEvolutionManager', () => {
  let manager: ArchitectureEvolutionManager;

  beforeEach(() => {
    manager = new ArchitectureEvolutionManager();
  });

  describe('Service Management', () => {
    const testService: Omit<ServiceConfig, 'id' | 'created'> = {
      name: 'test-service',
      type: 'microservice',
      status: 'active',
      version: '1.0.0',
      dependencies: [],
      config: {
        runtime: 'node',
        version: '16.x',
        memory: 512,
        cpu: 1,
        scaling: {
          min: 1,
          max: 5,
          target: 'cpu',
          threshold: 70
        }
      },
      endpoints: [
        {
          path: '/api/test',
          method: 'GET',
          auth: true,
          rate_limit: 1000
        }
      ],
      metrics: {
        performance: {
          latency: 0,
          throughput: 0,
          error_rate: 0
        },
        resources: {
          cpu_usage: 0,
          memory_usage: 0,
          network_io: 0
        },
        dependencies: {
          count: 0,
          health: 100
        }
      }
    };

    it('should register new services', () => {
      let serviceRegistered = false;
      manager.on('serviceRegistered', () => {
        serviceRegistered = true;
      });

      const service = manager.registerService(testService);

      expect(service.id).toBeDefined();
      expect(service.created).toBeDefined();
      expect(service.status).toBe('active');
      expect(serviceRegistered).toBe(true);
    });

    it('should update service configuration', () => {
      const service = manager.registerService(testService);
      
      let configUpdated = false;
      manager.on('serviceConfigUpdated', () => {
        configUpdated = true;
      });

      const updates = {
        config: {
          ...service.config,
          memory: 1024,
          cpu: 2,
          scaling: {
            min: 2,
            max: 8,
            target: 'cpu',
            threshold: 60
          }
        }
      };

      const updatedService = manager.updateServiceConfig(service.id, updates);

      expect(updatedService.config.memory).toBe(1024);
      expect(updatedService.config.cpu).toBe(2);
      expect(updatedService.config.scaling.max).toBe(8);
      expect(configUpdated).toBe(true);
    });

    it('should track service metrics', () => {
      const service = manager.registerService(testService);
      
      let metricsUpdated = false;
      manager.on('serviceMetricsUpdated', () => {
        metricsUpdated = true;
      });

      const metrics: ServiceMetrics = {
        performance: {
          latency: 150,
          throughput: 1000,
          error_rate: 0.1
        },
        resources: {
          cpu_usage: 45,
          memory_usage: 380,
          network_io: 5000
        },
        dependencies: {
          count: 3,
          health: 98
        }
      };

      const updatedService = manager.updateServiceMetrics(service.id, metrics);

      expect(updatedService.metrics).toEqual(metrics);
      expect(metricsUpdated).toBe(true);
    });
  });

  describe('Migration Management', () => {
    let service: ServiceConfig;

    beforeEach(() => {
      service = manager.registerService({
        name: 'test-service',
        type: 'monolith',
        status: 'active',
        version: '1.0.0',
        dependencies: [],
        config: {
          runtime: 'node',
          version: '14.x',
          memory: 1024,
          cpu: 2,
          scaling: {
            min: 1,
            max: 3,
            target: 'cpu',
            threshold: 80
          }
        },
        endpoints: [
          {
            path: '/api/test',
            method: 'GET',
            auth: true,
            rate_limit: 1000
          }
        ],
        metrics: {
          performance: { latency: 0, throughput: 0, error_rate: 0 },
          resources: { cpu_usage: 0, memory_usage: 0, network_io: 0 },
          dependencies: { count: 0, health: 100 }
        }
      });
    });

    it('should create migration plans', () => {
      let planCreated = false;
      manager.on('migrationPlanCreated', () => {
        planCreated = true;
      });

      const plan = manager.createMigrationPlan(service.id, {
        target: 'microservices',
        phases: [
          {
            name: 'Service Decomposition',
            tasks: [
              {
                name: 'Identify Service Boundaries',
                status: 'pending',
                dependencies: []
              },
              {
                name: 'Design API Contracts',
                status: 'pending',
                dependencies: ['Identify Service Boundaries']
              }
            ]
          },
          {
            name: 'Infrastructure Setup',
            tasks: [
              {
                name: 'Setup Kubernetes Cluster',
                status: 'pending',
                dependencies: []
              },
              {
                name: 'Configure Service Mesh',
                status: 'pending',
                dependencies: ['Setup Kubernetes Cluster']
              }
            ]
          }
        ],
        timeline: {
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
        }
      });

      expect(plan.id).toBeDefined();
      expect(plan.status).toBe('draft');
      expect(plan.phases).toHaveLength(2);
      expect(planCreated).toBe(true);
    });

    it('should update migration progress', () => {
      const plan = manager.createMigrationPlan(service.id, {
        target: 'microservices',
        phases: [
          {
            name: 'Initial Phase',
            tasks: [
              {
                name: 'Task 1',
                status: 'pending',
                dependencies: []
              }
            ]
          }
        ],
        timeline: {
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        }
      });

      let progressUpdated = false;
      manager.on('migrationProgressUpdated', () => {
        progressUpdated = true;
      });

      const updatedPlan = manager.updateMigrationProgress(service.id, plan.id, {
        phase: 'Initial Phase',
        task: 'Task 1',
        status: 'completed',
        notes: 'Successfully completed task'
      });

      expect(updatedPlan.phases[0].tasks[0].status).toBe('completed');
      expect(progressUpdated).toBe(true);
    });
  });

  describe('Modernization Analysis', () => {
    let service: ServiceConfig;

    beforeEach(() => {
      service = manager.registerService({
        name: 'legacy-service',
        type: 'monolith',
        status: 'active',
        version: '1.0.0',
        dependencies: [],
        config: {
          runtime: 'java',
          version: '8',
          memory: 2048,
          cpu: 4,
          scaling: {
            min: 1,
            max: 2,
            target: 'cpu',
            threshold: 85
          }
        },
        endpoints: [
          {
            path: '/api/legacy',
            method: 'POST',
            auth: true,
            rate_limit: 500
          }
        ],
        metrics: {
          performance: { latency: 300, throughput: 500, error_rate: 0.5 },
          resources: { cpu_usage: 75, memory_usage: 1800, network_io: 8000 },
          dependencies: { count: 5, health: 90 }
        }
      });
    });

    it('should analyze modernization opportunities', () => {
      const analysis = manager.analyzeModernizationOpportunities(service.id);

      expect(analysis.recommendations).toBeDefined();
      expect(analysis.impact).toBeDefined();
      expect(analysis.risks).toBeDefined();
      expect(analysis.recommendations.length).toBeGreaterThan(0);
    });

    it('should estimate modernization costs', () => {
      const estimate = manager.estimateModernizationCosts(service.id, {
        target: 'microservices',
        timeline: 90,
        team_size: 5
      });

      expect(estimate.development).toBeDefined();
      expect(estimate.infrastructure).toBeDefined();
      expect(estimate.training).toBeDefined();
      expect(estimate.total).toBeGreaterThan(0);
    });

    it('should assess technical debt', () => {
      const assessment = manager.assessTechnicalDebt(service.id);

      expect(assessment.code_quality).toBeDefined();
      expect(assessment.architecture).toBeDefined();
      expect(assessment.infrastructure).toBeDefined();
      expect(assessment.total_score).toBeLessThanOrEqual(100);
      expect(assessment.recommendations).toBeDefined();
    });
  });

  describe('Integration Management', () => {
    let serviceA: ServiceConfig;
    let serviceB: ServiceConfig;

    beforeEach(() => {
      serviceA = manager.registerService({
        name: 'service-a',
        type: 'microservice',
        status: 'active',
        version: '1.0.0',
        dependencies: [],
        config: {
          runtime: 'node',
          version: '16.x',
          memory: 512,
          cpu: 1,
          scaling: {
            min: 1,
            max: 3,
            target: 'cpu',
            threshold: 70
          }
        },
        endpoints: [
          {
            path: '/api/a',
            method: 'GET',
            auth: true,
            rate_limit: 1000
          }
        ],
        metrics: {
          performance: { latency: 0, throughput: 0, error_rate: 0 },
          resources: { cpu_usage: 0, memory_usage: 0, network_io: 0 },
          dependencies: { count: 0, health: 100 }
        }
      });

      serviceB = manager.registerService({
        name: 'service-b',
        type: 'microservice',
        status: 'active',
        version: '1.0.0',
        dependencies: [],
        config: {
          runtime: 'python',
          version: '3.9',
          memory: 512,
          cpu: 1,
          scaling: {
            min: 1,
            max: 3,
            target: 'cpu',
            threshold: 70
          }
        },
        endpoints: [
          {
            path: '/api/b',
            method: 'POST',
            auth: true,
            rate_limit: 1000
          }
        ],
        metrics: {
          performance: { latency: 0, throughput: 0, error_rate: 0 },
          resources: { cpu_usage: 0, memory_usage: 0, network_io: 0 },
          dependencies: { count: 0, health: 100 }
        }
      });
    });

    it('should manage service dependencies', () => {
      let dependencyAdded = false;
      manager.on('serviceDependencyAdded', () => {
        dependencyAdded = true;
      });

      const dependency = manager.addServiceDependency(serviceA.id, serviceB.id, {
        type: 'http',
        direction: 'outbound',
        config: {
          endpoint: '/api/b',
          timeout: 5000,
          retry: {
            attempts: 3,
            backoff: 'exponential'
          }
        }
      });

      expect(dependency.source).toBe(serviceA.id);
      expect(dependency.target).toBe(serviceB.id);
      expect(dependencyAdded).toBe(true);

      const updatedServiceA = manager.getService(serviceA.id);
      expect(updatedServiceA?.dependencies).toContainEqual(expect.objectContaining({
        service_id: serviceB.id
      }));
    });

    it('should validate integration compatibility', () => {
      const validation = manager.validateIntegration(serviceA.id, serviceB.id);

      expect(validation.compatible).toBeDefined();
      expect(validation.issues).toBeDefined();
      if (!validation.compatible) {
        expect(validation.issues.length).toBeGreaterThan(0);
      }
    });

    it('should monitor integration health', () => {
      manager.addServiceDependency(serviceA.id, serviceB.id, {
        type: 'http',
        direction: 'outbound',
        config: {
          endpoint: '/api/b',
          timeout: 5000,
          retry: {
            attempts: 3,
            backoff: 'exponential'
          }
        }
      });

      const health = manager.checkIntegrationHealth(serviceA.id, serviceB.id);

      expect(health.status).toBeDefined();
      expect(health.metrics).toBeDefined();
      expect(health.lastCheck).toBeDefined();
    });
  });
}); 