import { AnalysisConfig, AnalysisFeature, StageTimeouts } from './types';

export class AnalysisConfigFactory {
  static createDefaultConfig(): AnalysisConfig {
    return {
      maxMemoryUsage: 100 * 1024 * 1024, // 100MB
      batchSize: 5,
      concurrentFeatures: 3,
      timeouts: {
        initial: 100, // 100ms
        standard: 500, // 500ms
        deep: 2000, // 2s
      },
      priorities: ['high', 'medium', 'low'],
      features: AnalysisConfigFactory.createDefaultFeatures(),
    };
  }

  static createTestConfig(sampleText: string): AnalysisConfig {
    return {
      maxMemoryUsage: 50 * 1024 * 1024, // 50MB for testing
      batchSize: 3,
      concurrentFeatures: 2,
      timeouts: {
        initial: 100,
        standard: 300,
        deep: 1000,
      },
      priorities: ['high', 'medium', 'low'],
      features: AnalysisConfigFactory.createTestFeatures(),
    };
  }

  private static createDefaultFeatures(): AnalysisFeature[] {
    return [
      // Initial Stage Features
      {
        id: 'wordCount',
        name: 'Word Count Analysis',
        stage: 'initial',
        priority: 'high',
        timeout: 50,
      },
      {
        id: 'basicMetrics',
        name: 'Basic Text Metrics',
        stage: 'initial',
        priority: 'high',
        timeout: 50,
      },

      // Standard Stage Features
      {
        id: 'characterDetection',
        name: 'Character Detection',
        stage: 'standard',
        priority: 'high',
        timeout: 200,
        dependencies: ['wordCount'],
      },
      {
        id: 'themeAnalysis',
        name: 'Theme Analysis',
        stage: 'standard',
        priority: 'medium',
        timeout: 200,
      },
      {
        id: 'sentiment',
        name: 'Sentiment Analysis',
        stage: 'standard',
        priority: 'medium',
        timeout: 150,
      },

      // Deep Stage Features
      {
        id: 'plotStructure',
        name: 'Plot Structure Analysis',
        stage: 'deep',
        priority: 'medium',
        timeout: 500,
        dependencies: ['characterDetection', 'themeAnalysis'],
      },
      {
        id: 'styleMetrics',
        name: 'Writing Style Analysis',
        stage: 'deep',
        priority: 'low',
        timeout: 400,
      },
    ];
  }

  private static createTestFeatures(): AnalysisFeature[] {
    return [
      {
        id: 'wordCount',
        name: 'Word Count Analysis',
        stage: 'initial',
        priority: 'high',
        timeout: 25,
      },
      {
        id: 'basicMetrics',
        name: 'Basic Text Metrics',
        stage: 'initial',
        priority: 'high',
        timeout: 25,
      },
      {
        id: 'characterDetection',
        name: 'Character Detection',
        stage: 'standard',
        priority: 'high',
        timeout: 100,
        dependencies: ['wordCount'],
      },
      {
        id: 'themeAnalysis',
        name: 'Theme Analysis',
        stage: 'standard',
        priority: 'medium',
        timeout: 100,
      },
    ];
  }

  static adjustTimeouts(
    config: AnalysisConfig,
    factor: number
  ): AnalysisConfig {
    const adjustedTimeouts: StageTimeouts = {
      initial: Math.round(config.timeouts.initial * factor),
      standard: Math.round(config.timeouts.standard * factor),
      deep: Math.round(config.timeouts.deep * factor),
    };

    return {
      ...config,
      timeouts: adjustedTimeouts,
      features: config.features.map(feature => ({
        ...feature,
        timeout: Math.round(feature.timeout * factor),
      })),
    };
  }

  static optimizeForMemory(
    config: AnalysisConfig,
    maxMemory: number
  ): AnalysisConfig {
    const memoryFactor = maxMemory / config.maxMemoryUsage;
    const adjustedConfig = {
      ...config,
      maxMemoryUsage: maxMemory,
      batchSize: Math.max(1, Math.floor(config.batchSize * memoryFactor)),
      concurrentFeatures: Math.max(
        1,
        Math.floor(config.concurrentFeatures * memoryFactor)
      ),
    };

    return adjustedConfig;
  }

  static createCustomConfig(options: {
    maxMemory?: number;
    timeoutFactor?: number;
    features?: string[];
    priorities?: string[];
  }): AnalysisConfig {
    let config = this.createDefaultConfig();

    if (options.maxMemory) {
      config = this.optimizeForMemory(config, options.maxMemory);
    }

    if (options.timeoutFactor) {
      config = this.adjustTimeouts(config, options.timeoutFactor);
    }

    if (options.features) {
      config.features = config.features.filter(f =>
        options.features!.includes(f.id)
      );
    }

    if (options.priorities) {
      config.priorities = options.priorities as any[];
    }

    return config;
  }
}
