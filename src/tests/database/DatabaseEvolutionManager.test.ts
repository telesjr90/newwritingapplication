import { DatabaseEvolutionManager, DatabaseConfig, MigrationConfig, IndexConfig } from '../../database/DatabaseEvolutionManager';

describe('DatabaseEvolutionManager', () => {
  let manager: DatabaseEvolutionManager;

  beforeEach(() => {
    manager = new DatabaseEvolutionManager();
  });

  describe('Database Configuration', () => {
    const testConfig: Omit<DatabaseConfig, 'id' | 'created'> = {
      name: 'test-database',
      type: 'postgresql',
      version: '13.4',
      status: 'active',
      connection: {
        host: 'localhost',
        port: 5432,
        database: 'test_db',
        schema: 'public',
        ssl: true,
        pool: {
          min: 2,
          max: 10,
          idle_timeout: 10000
        }
      },
      settings: {
        timezone: 'UTC',
        character_set: 'UTF8',
        collation: 'en_US.UTF8'
      },
      performance: {
        max_connections: 100,
        shared_buffers: '256MB',
        effective_cache_size: '1GB',
        maintenance_work_mem: '64MB',
        checkpoint_completion_target: 0.9,
        wal_buffers: '16MB',
        default_statistics_target: 100,
        random_page_cost: 1.1,
        effective_io_concurrency: 200,
        work_mem: '4MB',
        min_wal_size: '1GB',
        max_wal_size: '4GB'
      }
    };

    it('should create database configurations', () => {
      let configCreated = false;
      manager.on('databaseConfigCreated', () => {
        configCreated = true;
      });

      const config = manager.createDatabaseConfig(testConfig);

      expect(config.id).toBeDefined();
      expect(config.created).toBeDefined();
      expect(config.status).toBe('active');
      expect(configCreated).toBe(true);
    });

    it('should update performance settings', () => {
      const config = manager.createDatabaseConfig(testConfig);
      
      let settingsUpdated = false;
      manager.on('performanceSettingsUpdated', () => {
        settingsUpdated = true;
      });

      const updates = {
        performance: {
          shared_buffers: '512MB',
          effective_cache_size: '2GB',
          work_mem: '8MB'
        }
      };

      const updatedConfig = manager.updatePerformanceSettings(config.id, updates);

      expect(updatedConfig.performance.shared_buffers).toBe('512MB');
      expect(updatedConfig.performance.effective_cache_size).toBe('2GB');
      expect(updatedConfig.performance.work_mem).toBe('8MB');
      expect(settingsUpdated).toBe(true);
    });
  });

  describe('Schema Management', () => {
    let config: DatabaseConfig;

    beforeEach(() => {
      config = manager.createDatabaseConfig({
        name: 'test-database',
        type: 'postgresql',
        version: '13.4',
        status: 'active',
        connection: {
          host: 'localhost',
          port: 5432,
          database: 'test_db',
          schema: 'public',
          ssl: true,
          pool: {
            min: 2,
            max: 10,
            idle_timeout: 10000
          }
        },
        settings: {
          timezone: 'UTC',
          character_set: 'UTF8',
          collation: 'en_US.UTF8'
        },
        performance: {
          max_connections: 100,
          shared_buffers: '256MB',
          effective_cache_size: '1GB'
        }
      });
    });

    it('should create schema migrations', () => {
      let migrationCreated = false;
      manager.on('schemaMigrationCreated', () => {
        migrationCreated = true;
      });

      const migration = manager.createSchemaMigration(config.id, {
        name: 'add_user_preferences',
        version: '1.0.0',
        description: 'Add user preferences table',
        up: `
          CREATE TABLE user_preferences (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id),
            preference_key VARCHAR(50) NOT NULL,
            preference_value JSONB NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
          );
          
          CREATE INDEX idx_user_preferences_user_id ON user_preferences(user_id);
          CREATE UNIQUE INDEX idx_user_preferences_user_key ON user_preferences(user_id, preference_key);
        `,
        down: `
          DROP TABLE IF EXISTS user_preferences;
        `
      });

      expect(migration.id).toBeDefined();
      expect(migration.status).toBe('pending');
      expect(migrationCreated).toBe(true);
    });

    it('should execute migrations', () => {
      const migration = manager.createSchemaMigration(config.id, {
        name: 'add_email_verification',
        version: '1.1.0',
        description: 'Add email verification fields',
        up: `
          ALTER TABLE users
          ADD COLUMN email_verified BOOLEAN DEFAULT FALSE,
          ADD COLUMN verification_token VARCHAR(100),
          ADD COLUMN verification_expires_at TIMESTAMP WITH TIME ZONE;
          
          CREATE INDEX idx_users_verification_token ON users(verification_token);
        `,
        down: `
          ALTER TABLE users
          DROP COLUMN IF EXISTS email_verified,
          DROP COLUMN IF EXISTS verification_token,
          DROP COLUMN IF EXISTS verification_expires_at;
        `
      });

      let migrationExecuted = false;
      manager.on('schemaMigrationExecuted', () => {
        migrationExecuted = true;
      });

      const result = manager.executeMigration(config.id, migration.id, {
        direction: 'up',
        dry_run: false
      });

      expect(result.success).toBe(true);
      expect(result.execution_time).toBeDefined();
      expect(migrationExecuted).toBe(true);
    });
  });

  describe('Index Management', () => {
    let config: DatabaseConfig;

    beforeEach(() => {
      config = manager.createDatabaseConfig({
        name: 'test-database',
        type: 'postgresql',
        version: '13.4',
        status: 'active',
        connection: {
          host: 'localhost',
          port: 5432,
          database: 'test_db',
          schema: 'public',
          ssl: true,
          pool: {
            min: 2,
            max: 10,
            idle_timeout: 10000
          }
        },
        settings: {
          timezone: 'UTC',
          character_set: 'UTF8',
          collation: 'en_US.UTF8'
        },
        performance: {
          max_connections: 100,
          shared_buffers: '256MB',
          effective_cache_size: '1GB'
        }
      });
    });

    it('should analyze index usage', () => {
      const analysis = manager.analyzeIndexUsage(config.id, {
        tables: ['users', 'orders', 'products'],
        period: {
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString()
        }
      });

      expect(analysis.unused_indexes).toBeDefined();
      expect(analysis.duplicate_indexes).toBeDefined();
      expect(analysis.missing_indexes).toBeDefined();
      expect(analysis.recommendations).toBeDefined();
    });

    it('should create optimized indexes', () => {
      let indexCreated = false;
      manager.on('indexCreated', () => {
        indexCreated = true;
      });

      const index = manager.createIndex(config.id, {
        table: 'orders',
        name: 'idx_orders_user_status_date',
        columns: ['user_id', 'status', 'created_at'],
        type: 'btree',
        unique: false,
        partial: "WHERE status != 'cancelled'",
        concurrent: true
      });

      expect(index.id).toBeDefined();
      expect(index.status).toBe('creating');
      expect(indexCreated).toBe(true);
    });

    it('should monitor index health', () => {
      const health = manager.checkIndexHealth(config.id, {
        tables: ['users', 'orders', 'products'],
        metrics: ['size', 'fragmentation', 'usage_stats']
      });

      expect(health.indexes).toBeDefined();
      expect(health.fragmentation_stats).toBeDefined();
      expect(health.usage_stats).toBeDefined();
      expect(health.recommendations).toBeDefined();
    });
  });

  describe('Query Optimization', () => {
    let config: DatabaseConfig;

    beforeEach(() => {
      config = manager.createDatabaseConfig({
        name: 'test-database',
        type: 'postgresql',
        version: '13.4',
        status: 'active',
        connection: {
          host: 'localhost',
          port: 5432,
          database: 'test_db',
          schema: 'public',
          ssl: true,
          pool: {
            min: 2,
            max: 10,
            idle_timeout: 10000
          }
        },
        settings: {
          timezone: 'UTC',
          character_set: 'UTF8',
          collation: 'en_US.UTF8'
        },
        performance: {
          max_connections: 100,
          shared_buffers: '256MB',
          effective_cache_size: '1GB'
        }
      });
    });

    it('should analyze query performance', () => {
      const analysis = manager.analyzeQueryPerformance(config.id, {
        query: `
          SELECT o.*, u.email, p.name
          FROM orders o
          JOIN users u ON o.user_id = u.id
          JOIN products p ON o.product_id = p.id
          WHERE o.status = 'pending'
          AND o.created_at >= NOW() - INTERVAL '30 days'
          ORDER BY o.created_at DESC;
        `,
        explain: true,
        analyze: true
      });

      expect(analysis.execution_plan).toBeDefined();
      expect(analysis.bottlenecks).toBeDefined();
      expect(analysis.recommendations).toBeDefined();
    });

    it('should optimize query plans', () => {
      const optimization = manager.optimizeQueryPlan(config.id, {
        query: `
          SELECT o.*, u.email, p.name
          FROM orders o
          JOIN users u ON o.user_id = u.id
          JOIN products p ON o.product_id = p.id
          WHERE o.status = 'pending'
          AND o.created_at >= NOW() - INTERVAL '30 days'
          ORDER BY o.created_at DESC;
        `,
        options: {
          rewrite: true,
          suggest_indexes: true,
          materialized_views: true
        }
      });

      expect(optimization.optimized_query).toBeDefined();
      expect(optimization.suggested_indexes).toBeDefined();
      expect(optimization.performance_impact).toBeDefined();
    });

    it('should track query statistics', () => {
      const stats = manager.trackQueryStatistics(config.id, {
        period: {
          start: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString()
        },
        metrics: ['execution_time', 'rows_processed', 'cache_hits']
      });

      expect(stats.slow_queries).toBeDefined();
      expect(stats.frequent_queries).toBeDefined();
      expect(stats.cache_statistics).toBeDefined();
      expect(stats.trends).toBeDefined();
    });
  });
}); 