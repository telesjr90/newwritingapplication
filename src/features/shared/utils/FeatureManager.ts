import { EventEmitter } from 'events';

export interface Feature {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'beta' | 'deprecated' | 'disabled';
  version: string;
  created: string;
  updated: string;
  deprecationDate?: string;
  endOfLife?: string;
  owner?: string;
  metrics: FeatureMetrics;
  flags: FeatureFlags;
  experiments: ABTest[];
}

export interface FeatureMetrics {
  usage: {
    daily: number;
    weekly: number;
    monthly: number;
  };
  performance: {
    latency: number;
    errors: number;
    successRate: number;
  };
  feedback: {
    rating: number;
    comments: number;
    issues: number;
  };
}

export interface FeatureFlags {
  enabled: boolean;
  beta: boolean;
  allowlist: string[];
  percentage: number;
  conditions: {
    [key: string]: any;
  };
}

export interface ABTest {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'running' | 'completed' | 'cancelled';
  startDate: string;
  endDate?: string;
  variants: {
    id: string;
    name: string;
    description: string;
    weight: number;
    metrics: {
      impressions: number;
      conversions: number;
      revenue: number;
      errors: number;
    };
  }[];
  targetAudience: {
    percentage: number;
    criteria: {
      [key: string]: any;
    };
  };
  metrics: {
    primaryGoal: string;
    secondaryGoals: string[];
    customMetrics: {
      [key: string]: number;
    };
  };
}

export interface UserFeedback {
  id: string;
  featureId: string;
  userId: string;
  type: 'rating' | 'comment' | 'issue' | 'suggestion';
  content: string;
  rating?: number;
  created: string;
  status: 'new' | 'reviewed' | 'addressed' | 'closed';
  tags: string[];
  resolution?: string;
}

export class FeatureManager extends EventEmitter {
  private features: Map<string, Feature> = new Map();
  private feedback: Map<string, UserFeedback[]> = new Map();
  private readonly metricsWindow = 90 * 24 * 60 * 60 * 1000; // 90 days

  constructor() {
    super();
  }

  createFeature(feature: Omit<Feature, 'created' | 'updated'>): Feature {
    const now = new Date().toISOString();
    const newFeature: Feature = {
      ...feature,
      created: now,
      updated: now
    };

    this.features.set(feature.id, newFeature);
    this.feedback.set(feature.id, []);
    this.emit('featureCreated', newFeature);
    return newFeature;
  }

  updateFeature(id: string, updates: Partial<Feature>): Feature {
    const feature = this.features.get(id);
    if (!feature) {
      throw new Error(`Feature ${id} not found`);
    }

    const updatedFeature: Feature = {
      ...feature,
      ...updates,
      updated: new Date().toISOString()
    };

    this.features.set(id, updatedFeature);
    this.emit('featureUpdated', updatedFeature);
    return updatedFeature;
  }

  deprecateFeature(id: string, endOfLife: string): Feature {
    const feature = this.features.get(id);
    if (!feature) {
      throw new Error(`Feature ${id} not found`);
    }

    const deprecatedFeature = this.updateFeature(id, {
      status: 'deprecated',
      deprecationDate: new Date().toISOString(),
      endOfLife
    });

    this.emit('featureDeprecated', deprecatedFeature);
    return deprecatedFeature;
  }

  createABTest(featureId: string, test: Omit<ABTest, 'id' | 'status' | 'startDate'>): ABTest {
    const feature = this.features.get(featureId);
    if (!feature) {
      throw new Error(`Feature ${featureId} not found`);
    }

    const newTest: ABTest = {
      id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      status: 'draft',
      startDate: new Date().toISOString(),
      ...test
    };

    feature.experiments.push(newTest);
    this.features.set(featureId, feature);
    this.emit('testCreated', { featureId, test: newTest });
    return newTest;
  }

  updateABTest(featureId: string, testId: string, updates: Partial<ABTest>): ABTest {
    const feature = this.features.get(featureId);
    if (!feature) {
      throw new Error(`Feature ${featureId} not found`);
    }

    const testIndex = feature.experiments.findIndex(t => t.id === testId);
    if (testIndex === -1) {
      throw new Error(`Test ${testId} not found`);
    }

    const updatedTest: ABTest = {
      ...feature.experiments[testIndex],
      ...updates
    };

    feature.experiments[testIndex] = updatedTest;
    this.features.set(featureId, feature);
    this.emit('testUpdated', { featureId, test: updatedTest });
    return updatedTest;
  }

  updateFeatureFlags(id: string, flags: Partial<FeatureFlags>): FeatureFlags {
    const feature = this.features.get(id);
    if (!feature) {
      throw new Error(`Feature ${id} not found`);
    }

    const updatedFlags: FeatureFlags = {
      ...feature.flags,
      ...flags
    };

    feature.flags = updatedFlags;
    this.features.set(id, feature);
    this.emit('flagsUpdated', { featureId: id, flags: updatedFlags });
    return updatedFlags;
  }

  addFeedback(feedback: Omit<UserFeedback, 'id' | 'created' | 'status'>): UserFeedback {
    const feature = this.features.get(feedback.featureId);
    if (!feature) {
      throw new Error(`Feature ${feedback.featureId} not found`);
    }

    const newFeedback: UserFeedback = {
      id: `feedback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      created: new Date().toISOString(),
      status: 'new',
      ...feedback
    };

    const feedbackList = this.feedback.get(feedback.featureId) || [];
    feedbackList.push(newFeedback);
    this.feedback.set(feedback.featureId, feedbackList);

    // Update feature metrics
    feature.metrics.feedback = {
      rating: this.calculateAverageRating(feedbackList),
      comments: feedbackList.filter(f => f.type === 'comment').length,
      issues: feedbackList.filter(f => f.type === 'issue').length
    };

    this.features.set(feedback.featureId, feature);
    this.emit('feedbackAdded', newFeedback);
    return newFeedback;
  }

  private calculateAverageRating(feedbackList: UserFeedback[]): number {
    const ratings = feedbackList
      .filter(f => f.type === 'rating' && typeof f.rating === 'number')
      .map(f => f.rating as number);

    if (ratings.length === 0) {return 0;}
    return ratings.reduce((a, b) => a + b, 0) / ratings.length;
  }

  updateFeedbackStatus(
    featureId: string,
    feedbackId: string,
    status: UserFeedback['status'],
    resolution?: string
  ): UserFeedback {
    const feedbackList = this.feedback.get(featureId);
    if (!feedbackList) {
      throw new Error(`Feature ${featureId} not found`);
    }

    const feedbackIndex = feedbackList.findIndex(f => f.id === feedbackId);
    if (feedbackIndex === -1) {
      throw new Error(`Feedback ${feedbackId} not found`);
    }

    const updatedFeedback: UserFeedback = {
      ...feedbackList[feedbackIndex],
      status,
      resolution
    };

    feedbackList[feedbackIndex] = updatedFeedback;
    this.feedback.set(featureId, feedbackList);
    this.emit('feedbackUpdated', updatedFeedback);
    return updatedFeedback;
  }

  getFeature(id: string): Feature | undefined {
    return this.features.get(id);
  }

  getFeatures(filters?: {
    status?: Feature['status'];
    version?: string;
    owner?: string;
  }): Feature[] {
    let features = Array.from(this.features.values());

    if (filters) {
      if (filters.status) {
        features = features.filter(f => f.status === filters.status);
      }
      if (filters.version) {
        features = features.filter(f => f.version === filters.version);
      }
      if (filters.owner) {
        features = features.filter(f => f.owner === filters.owner);
      }
    }

    return features;
  }

  getFeedback(
    featureId: string,
    filters?: {
      type?: UserFeedback['type'];
      status?: UserFeedback['status'];
      userId?: string;
    }
  ): UserFeedback[] {
    let feedbackList = this.feedback.get(featureId) || [];

    if (filters) {
      if (filters.type) {
        feedbackList = feedbackList.filter(f => f.type === filters.type);
      }
      if (filters.status) {
        feedbackList = feedbackList.filter(f => f.status === filters.status);
      }
      if (filters.userId) {
        feedbackList = feedbackList.filter(f => f.userId === filters.userId);
      }
    }

    return feedbackList;
  }

  getABTests(
    featureId: string,
    filters?: {
      status?: ABTest['status'];
    }
  ): ABTest[] {
    const feature = this.features.get(featureId);
    if (!feature) {
      throw new Error(`Feature ${featureId} not found`);
    }

    let tests = feature.experiments;

    if (filters?.status) {
      tests = tests.filter(t => t.status === filters.status);
    }

    return tests;
  }

  isFeatureEnabled(featureId: string, context: { userId?: string; [key: string]: any }): boolean {
    const feature = this.features.get(featureId);
    if (!feature) {
      return false;
    }

    const flags = feature.flags;
    if (!flags.enabled) {
      return false;
    }

    // Check if feature is in beta and user is in allowlist
    if (flags.beta && context.userId) {
      return flags.allowlist.includes(context.userId);
    }

    // Check percentage rollout
    if (flags.percentage < 100 && context.userId) {
      const hash = this.hashString(context.userId + featureId);
      const normalized = (hash % 100) + 1;
      if (normalized > flags.percentage) {
        return false;
      }
    }

    // Check custom conditions
    for (const [key, value] of Object.entries(flags.conditions)) {
      if (context[key] !== value) {
        return false;
      }
    }

    return true;
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
} 