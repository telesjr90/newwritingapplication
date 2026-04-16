import { InnovationPipeline, Prototype, ExperimentMetrics, UserFeedback } from '../../features/InnovationPipeline';

describe('InnovationPipeline', () => {
  let pipeline: InnovationPipeline;

  beforeEach(() => {
    pipeline = new InnovationPipeline();
  });

  describe('Prototype Management', () => {
    const testPrototype: Omit<Prototype, 'id' | 'created' | 'updated'> = {
      name: 'New Feature Prototype',
      description: 'A prototype for testing new features',
      status: 'draft',
      type: 'feature',
      goals: ['Improve user experience', 'Increase engagement'],
      metrics: {
        success: {
          engagement: 0,
          satisfaction: 0,
          adoption: 0
        },
        performance: {
          latency: 0,
          errors: 0,
          load: 0
        },
        business: {
          revenue: 0,
          costs: 0,
          roi: 0
        }
      },
      feedback: [],
      experiments: []
    };

    it('should create new prototypes', () => {
      let prototypeCreated = false;
      pipeline.on('prototypeCreated', () => {
        prototypeCreated = true;
      });

      const prototype = pipeline.createPrototype(testPrototype);

      expect(prototype.id).toBeDefined();
      expect(prototype.created).toBeDefined();
      expect(prototype.updated).toBeDefined();
      expect(prototype.status).toBe('draft');
      expect(prototypeCreated).toBe(true);
    });

    it('should update prototype status', () => {
      const prototype = pipeline.createPrototype(testPrototype);
      
      let statusUpdated = false;
      pipeline.on('prototypeStatusUpdated', () => {
        statusUpdated = true;
      });

      const updatedPrototype = pipeline.updatePrototypeStatus(
        prototype.id,
        'in_development',
        'Moving to development phase'
      );

      expect(updatedPrototype.status).toBe('in_development');
      expect(updatedPrototype.statusHistory).toHaveLength(2);
      expect(statusUpdated).toBe(true);
    });

    it('should track prototype metrics', () => {
      const prototype = pipeline.createPrototype(testPrototype);
      
      let metricsUpdated = false;
      pipeline.on('prototypeMetricsUpdated', () => {
        metricsUpdated = true;
      });

      const metrics = {
        success: {
          engagement: 75,
          satisfaction: 4.5,
          adoption: 0.3
        },
        performance: {
          latency: 150,
          errors: 2,
          load: 0.6
        },
        business: {
          revenue: 10000,
          costs: 5000,
          roi: 1.0
        }
      };

      const updatedPrototype = pipeline.updatePrototypeMetrics(prototype.id, metrics);

      expect(updatedPrototype.metrics).toEqual(metrics);
      expect(metricsUpdated).toBe(true);
    });
  });

  describe('Experimentation', () => {
    let prototype: Prototype;

    beforeEach(() => {
      prototype = pipeline.createPrototype({
        name: 'Test Prototype',
        description: 'A test prototype',
        status: 'draft',
        type: 'feature',
        goals: ['Test goal'],
        metrics: {
          success: { engagement: 0, satisfaction: 0, adoption: 0 },
          performance: { latency: 0, errors: 0, load: 0 },
          business: { revenue: 0, costs: 0, roi: 0 }
        },
        feedback: [],
        experiments: []
      });
    });

    it('should create experiments', () => {
      let experimentCreated = false;
      pipeline.on('experimentCreated', () => {
        experimentCreated = true;
      });

      const experiment = pipeline.createExperiment(prototype.id, {
        name: 'User Flow Test',
        description: 'Testing different user flows',
        hypothesis: 'New flow will improve conversion',
        metrics: {
          primary: 'conversion_rate',
          secondary: ['time_on_page', 'bounce_rate'],
          custom: {
            user_satisfaction: 'survey_results'
          }
        },
        variants: [
          {
            name: 'Control',
            description: 'Current flow',
            weight: 50
          },
          {
            name: 'Test',
            description: 'New flow',
            weight: 50
          }
        ],
        targetUsers: {
          percentage: 20,
          criteria: {
            country: ['US', 'UK'],
            userType: 'new'
          }
        }
      });

      expect(experiment.id).toBeDefined();
      expect(experiment.status).toBe('draft');
      expect(experiment.variants).toHaveLength(2);
      expect(experimentCreated).toBe(true);
    });

    it('should update experiment status', () => {
      const experiment = pipeline.createExperiment(prototype.id, {
        name: 'Test Experiment',
        description: 'Test',
        hypothesis: 'Test hypothesis',
        metrics: { primary: 'test', secondary: [], custom: {} },
        variants: [],
        targetUsers: { percentage: 100, criteria: {} }
      });

      let statusUpdated = false;
      pipeline.on('experimentStatusUpdated', () => {
        statusUpdated = true;
      });

      const updatedExperiment = pipeline.updateExperimentStatus(
        prototype.id,
        experiment.id,
        'running',
        'Starting experiment'
      );

      expect(updatedExperiment.status).toBe('running');
      expect(updatedExperiment.statusHistory).toBeDefined();
      expect(statusUpdated).toBe(true);
    });

    it('should record experiment metrics', () => {
      const experiment = pipeline.createExperiment(prototype.id, {
        name: 'Test Experiment',
        description: 'Test',
        hypothesis: 'Test hypothesis',
        metrics: { primary: 'test', secondary: [], custom: {} },
        variants: [
          { name: 'Control', description: 'Control', weight: 50 },
          { name: 'Test', description: 'Test', weight: 50 }
        ],
        targetUsers: { percentage: 100, criteria: {} }
      });

      let metricsRecorded = false;
      pipeline.on('experimentMetricsRecorded', () => {
        metricsRecorded = true;
      });

      const metrics: ExperimentMetrics = {
        startDate: new Date().toISOString(),
        endDate: null,
        sampleSize: 1000,
        variants: {
          Control: {
            users: 500,
            conversions: 50,
            metrics: {
              conversion_rate: 0.1,
              time_on_page: 120,
              bounce_rate: 0.3
            }
          },
          Test: {
            users: 500,
            conversions: 75,
            metrics: {
              conversion_rate: 0.15,
              time_on_page: 180,
              bounce_rate: 0.25
            }
          }
        },
        significance: {
          pValue: 0.02,
          confidenceInterval: [0.02, 0.08]
        }
      };

      const updatedExperiment = pipeline.recordExperimentMetrics(
        prototype.id,
        experiment.id,
        metrics
      );

      expect(updatedExperiment.metrics).toBeDefined();
      expect(updatedExperiment.metrics?.variants.Test.conversions).toBe(75);
      expect(metricsRecorded).toBe(true);
    });
  });

  describe('User Feedback', () => {
    let prototype: Prototype;

    beforeEach(() => {
      prototype = pipeline.createPrototype({
        name: 'Test Prototype',
        description: 'A test prototype',
        status: 'draft',
        type: 'feature',
        goals: ['Test goal'],
        metrics: {
          success: { engagement: 0, satisfaction: 0, adoption: 0 },
          performance: { latency: 0, errors: 0, load: 0 },
          business: { revenue: 0, costs: 0, roi: 0 }
        },
        feedback: [],
        experiments: []
      });
    });

    it('should collect user feedback', () => {
      let feedbackCollected = false;
      pipeline.on('feedbackCollected', () => {
        feedbackCollected = true;
      });

      const feedback = pipeline.collectFeedback(prototype.id, {
        userId: 'user1',
        type: 'usability',
        rating: 4,
        comment: 'Easy to use but could be faster',
        tags: ['ux', 'performance'],
        metadata: {
          userType: 'beta',
          device: 'mobile'
        }
      });

      expect(feedback.id).toBeDefined();
      expect(feedback.created).toBeDefined();
      expect(feedback.status).toBe('new');
      expect(feedbackCollected).toBe(true);

      const updatedPrototype = pipeline.getPrototype(prototype.id);
      expect(updatedPrototype?.feedback).toHaveLength(1);
    });

    it('should analyze feedback sentiment', () => {
      pipeline.collectFeedback(prototype.id, {
        userId: 'user1',
        type: 'usability',
        rating: 4,
        comment: 'Great feature, very intuitive!',
        tags: ['ux'],
        metadata: { userType: 'new' }
      });

      pipeline.collectFeedback(prototype.id, {
        userId: 'user2',
        type: 'bug',
        rating: 2,
        comment: 'Found a critical issue',
        tags: ['bug'],
        metadata: { userType: 'existing' }
      });

      const analysis = pipeline.analyzeFeedbackSentiment(prototype.id);

      expect(analysis.averageRating).toBeDefined();
      expect(analysis.sentimentBreakdown).toBeDefined();
      expect(analysis.commonThemes).toBeDefined();
    });

    it('should categorize feedback', () => {
      pipeline.collectFeedback(prototype.id, {
        userId: 'user1',
        type: 'feature_request',
        comment: 'Would love to see dark mode',
        tags: ['enhancement'],
        metadata: { userType: 'premium' }
      });

      pipeline.collectFeedback(prototype.id, {
        userId: 'user2',
        type: 'bug',
        comment: 'App crashes on startup',
        tags: ['critical'],
        metadata: { userType: 'free' }
      });

      const categories = pipeline.categorizeFeedback(prototype.id);

      expect(categories.bugs).toBeDefined();
      expect(categories.featureRequests).toBeDefined();
      expect(categories.usability).toBeDefined();
      expect(categories.performance).toBeDefined();
    });
  });
}); 