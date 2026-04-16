import { APIEvolutionManager, APIConfig, VersionConfig, EndpointConfig } from '../../api/APIEvolutionManager';

describe('APIEvolutionManager', () => {
  let manager: APIEvolutionManager;

  beforeEach(() => {
    manager = new APIEvolutionManager();
  });

  describe('API Configuration', () => {
    const testConfig: Omit<APIConfig, 'id' | 'created'> = {
      name: 'test-api',
      version: '1.0.0',
      status: 'active',
      base_path: '/api/v1',
      settings: {
        rate_limit: {
          enabled: true,
          requests_per_second: 100,
          burst: 50
        },
        cors: {
          enabled: true,
          allowed_origins: ['*'],
          allowed_methods: ['GET', 'POST', 'PUT', 'DELETE'],
          allowed_headers: ['Content-Type', 'Authorization'],
          expose_headers: ['X-Request-ID'],
          max_age: 86400
        },
        authentication: {
          type: 'jwt',
          settings: {
            token_expiry: 3600,
            refresh_token_expiry: 86400,
            issuer: 'api.example.com'
          }
        },
        caching: {
          enabled: true,
          ttl: 300,
          strategy: 'distributed',
          invalidation: 'event-based'
        },
        documentation: {
          format: 'openapi',
          version: '3.0.0',
          auto_generate: true
        }
      }
    };

    it('should create API configurations', () => {
      let configCreated = false;
      manager.on('apiConfigCreated', () => {
        configCreated = true;
      });

      const config = manager.createAPIConfig(testConfig);

      expect(config.id).toBeDefined();
      expect(config.created).toBeDefined();
      expect(config.status).toBe('active');
      expect(configCreated).toBe(true);
    });

    it('should update API settings', () => {
      const config = manager.createAPIConfig(testConfig);
      
      let settingsUpdated = false;
      manager.on('apiSettingsUpdated', () => {
        settingsUpdated = true;
      });

      const updates = {
        settings: {
          rate_limit: {
            requests_per_second: 200,
            burst: 100
          },
          caching: {
            ttl: 600
          }
        }
      };

      const updatedConfig = manager.updateAPISettings(config.id, updates);

      expect(updatedConfig.settings.rate_limit.requests_per_second).toBe(200);
      expect(updatedConfig.settings.caching.ttl).toBe(600);
      expect(settingsUpdated).toBe(true);
    });
  });

  describe('Version Management', () => {
    let config: APIConfig;

    beforeEach(() => {
      config = manager.createAPIConfig({
        name: 'test-api',
        version: '1.0.0',
        status: 'active',
        base_path: '/api/v1',
        settings: {
          rate_limit: {
            enabled: true,
            requests_per_second: 100,
            burst: 50
          },
          authentication: {
            type: 'jwt',
            settings: {
              token_expiry: 3600
            }
          }
        }
      });
    });

    it('should create API versions', () => {
      let versionCreated = false;
      manager.on('apiVersionCreated', () => {
        versionCreated = true;
      });

      const version = manager.createAPIVersion(config.id, {
        version: '2.0.0',
        description: 'Major version update with breaking changes',
        changes: [
          {
            type: 'breaking',
            description: 'Changed response format for user endpoints',
            migration_guide: 'Update client to handle new response format'
          }
        ],
        endpoints: [
          {
            path: '/users',
            method: 'GET',
            version: '2.0.0',
            deprecated: false,
            auth_required: true,
            rate_limit: {
              enabled: true,
              requests_per_minute: 60
            }
          }
        ],
        sunset_date: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString()
      });

      expect(version.id).toBeDefined();
      expect(version.status).toBe('draft');
      expect(versionCreated).toBe(true);
    });

    it('should manage version transitions', () => {
      const version = manager.createAPIVersion(config.id, {
        version: '2.0.0',
        description: 'Major version update',
        changes: [],
        endpoints: []
      });

      let transitionCreated = false;
      manager.on('versionTransitionCreated', () => {
        transitionCreated = true;
      });

      const transition = manager.createVersionTransition(config.id, {
        from_version: '1.0.0',
        to_version: '2.0.0',
        type: 'gradual',
        strategy: {
          type: 'percentage',
          start_percentage: 0,
          increment: 10,
          interval: 86400,
          max_percentage: 100
        },
        rollback_threshold: {
          error_rate: 5,
          latency_increase: 100
        }
      });

      expect(transition.id).toBeDefined();
      expect(transition.status).toBe('pending');
      expect(transitionCreated).toBe(true);
    });
  });

  describe('Endpoint Management', () => {
    let config: APIConfig;
    let version: VersionConfig;

    beforeEach(() => {
      config = manager.createAPIConfig({
        name: 'test-api',
        version: '1.0.0',
        status: 'active',
        base_path: '/api/v1',
        settings: {
          rate_limit: {
            enabled: true,
            requests_per_second: 100,
            burst: 50
          }
        }
      });

      version = manager.createAPIVersion(config.id, {
        version: '1.0.0',
        description: 'Initial version',
        changes: [],
        endpoints: []
      });
    });

    it('should create API endpoints', () => {
      let endpointCreated = false;
      manager.on('apiEndpointCreated', () => {
        endpointCreated = true;
      });

      const endpoint = manager.createEndpoint(config.id, version.id, {
        path: '/users/{id}',
        method: 'GET',
        version: '1.0.0',
        description: 'Get user by ID',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: {
              type: 'integer'
            }
          }
        ],
        responses: {
          '200': {
            description: 'User found',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    id: { type: 'integer' },
                    name: { type: 'string' },
                    email: { type: 'string' }
                  }
                }
              }
            }
          }
        },
        auth_required: true,
        rate_limit: {
          enabled: true,
          requests_per_minute: 60
        }
      });

      expect(endpoint.id).toBeDefined();
      expect(endpoint.status).toBe('active');
      expect(endpointCreated).toBe(true);
    });

    it('should track endpoint metrics', () => {
      const endpoint = manager.createEndpoint(config.id, version.id, {
        path: '/products',
        method: 'GET',
        version: '1.0.0',
        description: 'List products',
        parameters: [],
        responses: {},
        auth_required: false
      });

      // Simulate endpoint metrics
      manager.recordEndpointMetrics(config.id, endpoint.id, {
        timestamp: new Date().toISOString(),
        requests: 1000,
        success_rate: 99.5,
        avg_latency: 150,
        error_rate: 0.5,
        status_codes: {
          '200': 995,
          '400': 3,
          '500': 2
        }
      });

      const metrics = manager.getEndpointMetrics(config.id, endpoint.id, {
        period: {
          start: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString()
        }
      });

      expect(metrics.requests).toBeDefined();
      expect(metrics.success_rate).toBeDefined();
      expect(metrics.latency).toBeDefined();
      expect(metrics.error_rate).toBeDefined();
    });

    it('should manage endpoint deprecation', () => {
      const endpoint = manager.createEndpoint(config.id, version.id, {
        path: '/legacy/resource',
        method: 'POST',
        version: '1.0.0',
        description: 'Legacy endpoint',
        parameters: [],
        responses: {},
        auth_required: true
      });

      let deprecationCreated = false;
      manager.on('endpointDeprecationCreated', () => {
        deprecationCreated = true;
      });

      const deprecation = manager.deprecateEndpoint(config.id, endpoint.id, {
        reason: 'Replaced by new endpoint',
        alternative_endpoint: '/v2/resource',
        sunset_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        notification: {
          warning_header: true,
          documentation_url: 'https://api.example.com/docs/migrations/legacy-resource'
        }
      });

      expect(deprecation.id).toBeDefined();
      expect(deprecation.status).toBe('active');
      expect(deprecationCreated).toBe(true);
    });
  });

  describe('Documentation Management', () => {
    let config: APIConfig;

    beforeEach(() => {
      config = manager.createAPIConfig({
        name: 'test-api',
        version: '1.0.0',
        status: 'active',
        base_path: '/api/v1',
        settings: {
          documentation: {
            format: 'openapi',
            version: '3.0.0',
            auto_generate: true
          }
        }
      });
    });

    it('should generate API documentation', () => {
      const docs = manager.generateDocumentation(config.id, {
        format: 'openapi',
        version: '3.0.0',
        include: ['endpoints', 'schemas', 'security', 'examples']
      });

      expect(docs.spec).toBeDefined();
      expect(docs.endpoints).toBeDefined();
      expect(docs.schemas).toBeDefined();
      expect(docs.security).toBeDefined();
    });

    it('should validate documentation', () => {
      const validation = manager.validateDocumentation(config.id, {
        format: 'openapi',
        rules: ['endpoints', 'schemas', 'security', 'examples']
      });

      expect(validation.valid).toBeDefined();
      expect(validation.errors).toBeDefined();
      expect(validation.warnings).toBeDefined();
    });

    it('should manage documentation versions', () => {
      let versionCreated = false;
      manager.on('documentationVersionCreated', () => {
        versionCreated = true;
      });

      const version = manager.createDocumentationVersion(config.id, {
        version: '1.0.0',
        format: 'openapi',
        spec: {
          openapi: '3.0.0',
          info: {
            title: 'Test API',
            version: '1.0.0'
          },
          paths: {}
        },
        published: true
      });

      expect(version.id).toBeDefined();
      expect(version.status).toBe('published');
      expect(versionCreated).toBe(true);
    });
  });
}); 