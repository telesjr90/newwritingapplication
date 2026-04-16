import { FeatureManager, Feature, ABTest, UserFeedback } from '../../features/FeatureManager';

describe('FeatureManager', () => {
  let manager: FeatureManager;

  beforeEach(() => {
    manager = new FeatureManager();
  });

  describe('Feature Management', () => {
    const testFeature: Omit<Feature, 'created' | 'updated'> = {
      id: 'test-feature',
      name: 'Test Feature',
      description: 'A test feature',
      status: 'active',
      version: '1.0.0',
      metrics: {
        usage: {
          daily: 0,
          weekly: 0,
          monthly: 0
        },
        performance: {
          latency: 0,
          errors: 0,
          successRate: 100
        },
        feedback: {
          rating: 0,
          comments: 0,
          issues: 0
        }
      },
      flags: {
        enabled: true,
        beta: false,
        allowlist: [],
        percentage: 100,
        conditions: {}
      },
      experiments: []
    };

    it('should create new features', () => {
      let featureCreated = false;
      manager.on('featureCreated', () => {
        featureCreated = true;
      });

      const feature = manager.createFeature(testFeature);

      expect(feature.id).toBe('test-feature');
      expect(feature.created).toBeDefined();
      expect(feature.updated).toBeDefined();
      expect(featureCreated).toBe(true);
    });

    it('should update features', () => {
      const feature = manager.createFeature(testFeature);
      const updates = {
        description: 'Updated description',
        version: '1.1.0'
      };

      let featureUpdated = false;
      manager.on('featureUpdated', () => {
        featureUpdated = true;
      });

      const updatedFeature = manager.updateFeature(feature.id, updates);

      expect(updatedFeature.description).toBe('Updated description');
      expect(updatedFeature.version).toBe('1.1.0');
      expect(updatedFeature.updated).not.toBe(feature.updated);
      expect(featureUpdated).toBe(true);
    });

    it('should deprecate features', () => {
      const feature = manager.createFeature(testFeature);
      const endOfLife = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

      let featureDeprecated = false;
      manager.on('featureDeprecated', () => {
        featureDeprecated = true;
      });

      const deprecatedFeature = manager.deprecateFeature(feature.id, endOfLife);

      expect(deprecatedFeature.status).toBe('deprecated');
      expect(deprecatedFeature.deprecationDate).toBeDefined();
      expect(deprecatedFeature.endOfLife).toBe(endOfLife);
      expect(featureDeprecated).toBe(true);
    });
  });

  describe('A/B Testing', () => {
    let feature: Feature;

    beforeEach(() => {
      feature = manager.createFeature({
        id: 'test-feature',
        name: 'Test Feature',
        description: 'A test feature',
        status: 'active',
        version: '1.0.0',
        metrics: {
          usage: { daily: 0, weekly: 0, monthly: 0 },
          performance: { latency: 0, errors: 0, successRate: 100 },
          feedback: { rating: 0, comments: 0, issues: 0 }
        },
        flags: {
          enabled: true,
          beta: false,
          allowlist: [],
          percentage: 100,
          conditions: {}
        },
        experiments: []
      });
    });

    it('should create A/B tests', () => {
      const testData: Omit<ABTest, 'id' | 'status' | 'startDate'> = {
        name: 'Button Color Test',
        description: 'Testing different button colors',
        variants: [
          {
            id: 'control',
            name: 'Control',
            description: 'Blue button',
            weight: 50,
            metrics: {
              impressions: 0,
              conversions: 0,
              revenue: 0,
              errors: 0
            }
          },
          {
            id: 'variant-a',
            name: 'Variant A',
            description: 'Green button',
            weight: 50,
            metrics: {
              impressions: 0,
              conversions: 0,
              revenue: 0,
              errors: 0
            }
          }
        ],
        targetAudience: {
          percentage: 50,
          criteria: {
            country: 'US'
          }
        },
        metrics: {
          primaryGoal: 'conversions',
          secondaryGoals: ['revenue'],
          customMetrics: {}
        }
      };

      let testCreated = false;
      manager.on('testCreated', () => {
        testCreated = true;
      });

      const test = manager.createABTest(feature.id, testData);

      expect(test.id).toBeDefined();
      expect(test.status).toBe('draft');
      expect(test.startDate).toBeDefined();
      expect(test.variants).toHaveLength(2);
      expect(testCreated).toBe(true);
    });

    it('should update A/B tests', () => {
      const test = manager.createABTest(feature.id, {
        name: 'Initial Test',
        description: 'Initial description',
        variants: [],
        targetAudience: { percentage: 50, criteria: {} },
        metrics: { primaryGoal: 'conversions', secondaryGoals: [], customMetrics: {} }
      });

      let testUpdated = false;
      manager.on('testUpdated', () => {
        testUpdated = true;
      });

      const updatedTest = manager.updateABTest(feature.id, test.id, {
        status: 'running',
        description: 'Updated description'
      });

      expect(updatedTest.status).toBe('running');
      expect(updatedTest.description).toBe('Updated description');
      expect(testUpdated).toBe(true);
    });
  });

  describe('Feature Flags', () => {
    let feature: Feature;

    beforeEach(() => {
      feature = manager.createFeature({
        id: 'test-feature',
        name: 'Test Feature',
        description: 'A test feature',
        status: 'active',
        version: '1.0.0',
        metrics: {
          usage: { daily: 0, weekly: 0, monthly: 0 },
          performance: { latency: 0, errors: 0, successRate: 100 },
          feedback: { rating: 0, comments: 0, issues: 0 }
        },
        flags: {
          enabled: true,
          beta: false,
          allowlist: [],
          percentage: 100,
          conditions: {}
        },
        experiments: []
      });
    });

    it('should update feature flags', () => {
      let flagsUpdated = false;
      manager.on('flagsUpdated', () => {
        flagsUpdated = true;
      });

      const updatedFlags = manager.updateFeatureFlags(feature.id, {
        beta: true,
        allowlist: ['user1', 'user2'],
        percentage: 50
      });

      expect(updatedFlags.beta).toBe(true);
      expect(updatedFlags.allowlist).toContain('user1');
      expect(updatedFlags.percentage).toBe(50);
      expect(flagsUpdated).toBe(true);
    });

    it('should check feature enablement based on flags', () => {
      // Test beta access
      manager.updateFeatureFlags(feature.id, {
        beta: true,
        allowlist: ['user1']
      });

      expect(manager.isFeatureEnabled(feature.id, { userId: 'user1' })).toBe(true);
      expect(manager.isFeatureEnabled(feature.id, { userId: 'user2' })).toBe(false);

      // Test percentage rollout
      manager.updateFeatureFlags(feature.id, {
        beta: false,
        percentage: 50
      });

      const results = new Array(100).fill(0).map((_, i) => 
        manager.isFeatureEnabled(feature.id, { userId: `user${i}` })
      );
      const enabledCount = results.filter(r => r).length;
      expect(enabledCount).toBeGreaterThan(0);
      expect(enabledCount).toBeLessThan(100);

      // Test conditions
      manager.updateFeatureFlags(feature.id, {
        percentage: 100,
        conditions: {
          country: 'US',
          plan: 'premium'
        }
      });

      expect(manager.isFeatureEnabled(feature.id, {
        userId: 'user1',
        country: 'US',
        plan: 'premium'
      })).toBe(true);

      expect(manager.isFeatureEnabled(feature.id, {
        userId: 'user1',
        country: 'UK',
        plan: 'premium'
      })).toBe(false);
    });
  });

  describe('User Feedback', () => {
    let feature: Feature;

    beforeEach(() => {
      feature = manager.createFeature({
        id: 'test-feature',
        name: 'Test Feature',
        description: 'A test feature',
        status: 'active',
        version: '1.0.0',
        metrics: {
          usage: { daily: 0, weekly: 0, monthly: 0 },
          performance: { latency: 0, errors: 0, successRate: 100 },
          feedback: { rating: 0, comments: 0, issues: 0 }
        },
        flags: {
          enabled: true,
          beta: false,
          allowlist: [],
          percentage: 100,
          conditions: {}
        },
        experiments: []
      });
    });

    it('should add user feedback', () => {
      let feedbackAdded = false;
      manager.on('feedbackAdded', () => {
        feedbackAdded = true;
      });

      const feedback = manager.addFeedback({
        featureId: feature.id,
        userId: 'user1',
        type: 'rating',
        content: 'Great feature!',
        rating: 5,
        tags: ['positive']
      });

      expect(feedback.id).toBeDefined();
      expect(feedback.status).toBe('new');
      expect(feedback.created).toBeDefined();
      expect(feedbackAdded).toBe(true);

      const updatedFeature = manager.getFeature(feature.id);
      expect(updatedFeature?.metrics.feedback.rating).toBe(5);
    });

    it('should update feedback status', () => {
      const feedback = manager.addFeedback({
        featureId: feature.id,
        userId: 'user1',
        type: 'issue',
        content: 'Found a bug',
        tags: ['bug']
      });

      let feedbackUpdated = false;
      manager.on('feedbackUpdated', () => {
        feedbackUpdated = true;
      });

      const updatedFeedback = manager.updateFeedbackStatus(
        feature.id,
        feedback.id,
        'addressed',
        'Fixed in version 1.1.0'
      );

      expect(updatedFeedback.status).toBe('addressed');
      expect(updatedFeedback.resolution).toBe('Fixed in version 1.1.0');
      expect(feedbackUpdated).toBe(true);
    });

    it('should filter feedback by type and status', () => {
      // Add multiple feedback items
      manager.addFeedback({
        featureId: feature.id,
        userId: 'user1',
        type: 'rating',
        content: 'Love it!',
        rating: 5,
        tags: ['positive']
      });

      manager.addFeedback({
        featureId: feature.id,
        userId: 'user2',
        type: 'issue',
        content: 'Found a bug',
        tags: ['bug']
      });

      manager.addFeedback({
        featureId: feature.id,
        userId: 'user3',
        type: 'suggestion',
        content: 'Would be nice to have...',
        tags: ['enhancement']
      });

      const ratings = manager.getFeedback(feature.id, { type: 'rating' });
      expect(ratings).toHaveLength(1);
      expect(ratings[0].type).toBe('rating');

      const newIssues = manager.getFeedback(feature.id, {
        type: 'issue',
        status: 'new'
      });
      expect(newIssues).toHaveLength(1);
      expect(newIssues[0].type).toBe('issue');
      expect(newIssues[0].status).toBe('new');
    });
  });
}); 