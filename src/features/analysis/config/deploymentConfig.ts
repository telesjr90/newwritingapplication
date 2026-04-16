export interface DeploymentStage {
  name: string;
  percentage: number;
  minDuration: number;
  metrics: {
    errorRate: number;
    latency: number;
    cpuUsage: number;
    memoryUsage: number;
  };
}

export interface QualityGate {
  id: string;
  name: string;
  tool: string;
  threshold: number;
  blocking: boolean;
  timeout: number;
}

export interface CircuitBreaker {
  endpoint: string;
  errorThreshold: number;
  requestVolume: number;
  timeoutMs: number;
  resetTimeMs: number;
}

export interface MonitoringConfig {
  provider: 'newrelic';
  apiKey: string;
  applicationId: string;
  metrics: {
    response_time: string;
    error_rate: string;
    throughput: string;
    apdex_score: string;
    cpu_usage: string;
    memory_usage: string;
    request_rate: string;
    saturation: string;
    database_latency: string;
    cache_hit_rate: string;
    network_latency: string;
    error_distribution: string;
    user_satisfaction: string;
    business_metrics: string;
  };
  alerts: {
    response_time_threshold: number;
    error_rate_threshold: number;
    apdex_threshold: number;
    cpu_threshold: number;
    memory_threshold: number;
    saturation_threshold: number;
    database_latency_threshold: number;
    cache_hit_rate_threshold: number;
    network_latency_threshold: number;
  };
  aggregationPeriod: number;
  retentionPeriod: number;
  samplingRate: number;
  customDashboards: {
    deployment: string;
    performance: string;
    business: string;
  };
}

export interface ABTest {
  id: string;
  name: string;
  variants: {
    id: string;
    name: string;
    weight: number;
  }[];
  metrics: string[];
  duration: number;
  minimumSampleSize: number;
}

export interface ResourceLimits {
  cpu: {
    min: number;
    max: number;
    targetUtilization: number;
  };
  memory: {
    min: number;
    max: number;
    targetUtilization: number;
  };
  scaling: {
    minReplicas: number;
    maxReplicas: number;
    targetConcurrency: number;
  };
}

export interface DeploymentConfig {
  stages: DeploymentStage[];
  qualityGates: QualityGate[];
  monitoring: MonitoringConfig;
  circuitBreakers: CircuitBreaker[];
  abTesting: ABTest[];
  resources: ResourceLimits;
  featureToggles: {
    [key: string]: {
      enabled: boolean;
      override: boolean;
      rolloutPercentage: number;
      description: string;
      owner: string;
      dependencies: string[];
      metrics: string[];
      rollbackThreshold: {
        [key: string]: number;
      };
    };
  };
}

export const deploymentConfig: DeploymentConfig = {
  stages: [
    {
      name: 'smoke_test',
      percentage: 1,
      minDuration: 300, // 5 minutes
      metrics: {
        errorRate: 0.01, // 0.01%
        latency: 100, // 100ms
        cpuUsage: 60,
        memoryUsage: 70,
      },
    },
    {
      name: 'canary',
      percentage: 5,
      minDuration: 900, // 15 minutes
      metrics: {
        errorRate: 0.1,
        latency: 200,
        cpuUsage: 70,
        memoryUsage: 80,
      },
    },
    {
      name: 'early_adopters',
      percentage: 20,
      minDuration: 1800, // 30 minutes
      metrics: {
        errorRate: 0.3,
        latency: 250,
        cpuUsage: 75,
        memoryUsage: 85,
      },
    },
    {
      name: 'beta_users',
      percentage: 40,
      minDuration: 2700, // 45 minutes
      metrics: {
        errorRate: 0.5,
        latency: 300,
        cpuUsage: 80,
        memoryUsage: 85,
      },
    },
    {
      name: 'general_release',
      percentage: 80,
      minDuration: 3600, // 1 hour
      metrics: {
        errorRate: 0.8,
        latency: 400,
        cpuUsage: 85,
        memoryUsage: 90,
      },
    },
    {
      name: 'full_rollout',
      percentage: 100,
      minDuration: 7200, // 2 hours
      metrics: {
        errorRate: 1,
        latency: 500,
        cpuUsage: 90,
        memoryUsage: 95,
      },
    },
  ],
  qualityGates: [
    {
      id: 'static_analysis',
      name: 'Static Code Analysis',
      tool: 'sonarqube',
      threshold: 85,
      blocking: true,
      timeout: 300,
    },
    {
      id: 'dependency_audit',
      name: 'OWASP Dependency Check',
      tool: 'owasp_dc',
      threshold: 0,
      blocking: true,
      timeout: 600,
    },
    {
      id: 'license_compliance',
      name: 'FOSSA License Scan',
      tool: 'fossa',
      threshold: 100,
      blocking: true,
      timeout: 900,
    },
    {
      id: 'performance_budget',
      name: 'Performance Budget Check',
      tool: 'lighthouse',
      threshold: 90,
      blocking: false,
      timeout: 300,
    },
    {
      id: 'security_scan',
      name: 'Dynamic Security Scan',
      tool: 'zap',
      threshold: 0,
      blocking: true,
      timeout: 1200,
    },
    {
      id: 'api_contract',
      name: 'API Contract Testing',
      tool: 'dredd',
      threshold: 100,
      blocking: true,
      timeout: 300,
    },
    {
      id: 'e2e_tests',
      name: 'End-to-End Tests',
      tool: 'cypress',
      threshold: 100,
      blocking: true,
      timeout: 900,
    },
    {
      id: 'accessibility',
      name: 'Accessibility Compliance',
      tool: 'axe',
      threshold: 95,
      blocking: false,
      timeout: 300,
    },
    {
      id: 'load_test',
      name: 'Load Test Verification',
      tool: 'k6',
      threshold: 95,
      blocking: true,
      timeout: 1800,
    },
  ],
  monitoring: {
    provider: 'newrelic',
    apiKey: process.env.NEWRELIC_API_KEY || '',
    applicationId: process.env.NEWRELIC_APP_ID || '',
    metrics: {
      response_time: 'average_response_time',
      error_rate: 'error_rate',
      throughput: 'throughput',
      apdex_score: 'apdex_score',
      cpu_usage: 'cpu_usage_percent',
      memory_usage: 'memory_usage_percent',
      request_rate: 'requests_per_minute',
      saturation: 'system_saturation',
      database_latency: 'db_response_time',
      cache_hit_rate: 'cache_hit_ratio',
      network_latency: 'network_latency_ms',
      error_distribution: 'error_types_distribution',
      user_satisfaction: 'user_satisfaction_score',
      business_metrics: 'conversion_rate',
    },
    alerts: {
      response_time_threshold: 500,
      error_rate_threshold: 1,
      apdex_threshold: 0.9,
      cpu_threshold: 85,
      memory_threshold: 90,
      saturation_threshold: 80,
      database_latency_threshold: 100,
      cache_hit_rate_threshold: 85,
      network_latency_threshold: 50,
    },
    aggregationPeriod: 60, // 1 minute
    retentionPeriod: 86400, // 24 hours
    samplingRate: 100, // 100%
    customDashboards: {
      deployment: 'deployment_metrics_dashboard',
      performance: 'performance_metrics_dashboard',
      business: 'business_impact_dashboard',
    },
  },
  circuitBreakers: [
    {
      endpoint: '/api/v1/*',
      errorThreshold: 50,
      requestVolume: 20,
      timeoutMs: 1000,
      resetTimeMs: 30000,
    },
    {
      endpoint: '/api/v2/*',
      errorThreshold: 25,
      requestVolume: 10,
      timeoutMs: 2000,
      resetTimeMs: 60000,
    },
    {
      endpoint: '/auth/*',
      errorThreshold: 10,
      requestVolume: 5,
      timeoutMs: 500,
      resetTimeMs: 15000,
    },
    {
      endpoint: '/payments/*',
      errorThreshold: 5,
      requestVolume: 3,
      timeoutMs: 3000,
      resetTimeMs: 120000,
    },
    {
      endpoint: '/search/*',
      errorThreshold: 30,
      requestVolume: 50,
      timeoutMs: 5000,
      resetTimeMs: 45000,
    },
    {
      endpoint: '/media/*',
      errorThreshold: 40,
      requestVolume: 30,
      timeoutMs: 10000,
      resetTimeMs: 90000,
    },
    {
      endpoint: '/websocket/*',
      errorThreshold: 20,
      requestVolume: 100,
      timeoutMs: 1000,
      resetTimeMs: 30000,
    },
  ],
  abTesting: [
    {
      id: 'new_feature_test',
      name: 'New Feature Implementation',
      variants: [
        { id: 'control', name: 'Control', weight: 50 },
        { id: 'variant_a', name: 'Variant A', weight: 25 },
        { id: 'variant_b', name: 'Variant B', weight: 25 },
      ],
      metrics: ['conversion_rate', 'engagement_time', 'error_rate'],
      duration: 604800, // 1 week
      minimumSampleSize: 10000,
    },
  ],
  resources: {
    cpu: {
      min: 0.5,
      max: 4,
      targetUtilization: 75,
    },
    memory: {
      min: 512,
      max: 4096,
      targetUtilization: 80,
    },
    scaling: {
      minReplicas: 2,
      maxReplicas: 10,
      targetConcurrency: 100,
    },
  },
  featureToggles: {
    newFeature: {
      enabled: true,
      override: false,
      rolloutPercentage: 0,
      description: 'New feature implementation',
      owner: 'feature-team',
      dependencies: [],
      metrics: ['user_satisfaction', 'error_rate', 'usage_rate'],
      rollbackThreshold: {
        error_rate: 1,
        user_satisfaction: 80,
      },
    },
    experimentalUI: {
      enabled: false,
      override: true,
      rolloutPercentage: 10,
      description: 'Experimental UI components',
      owner: 'ui-team',
      dependencies: ['newFeature'],
      metrics: ['engagement_time', 'conversion_rate'],
      rollbackThreshold: {
        engagement_time: -10, // max 10% decrease
        conversion_rate: -5, // max 5% decrease
      },
    },
    betaAPI: {
      enabled: true,
      override: false,
      rolloutPercentage: 5,
      description: 'Beta API endpoints',
      owner: 'api-team',
      dependencies: [],
      metrics: ['api_latency', 'error_rate', 'usage_rate'],
      rollbackThreshold: {
        api_latency: 200,
        error_rate: 0.5,
      },
    },
    performanceOptimization: {
      enabled: true,
      override: false,
      rolloutPercentage: 50,
      description: 'Performance optimization features',
      owner: 'performance-team',
      dependencies: [],
      metrics: ['response_time', 'cpu_usage', 'memory_usage'],
      rollbackThreshold: {
        response_time: 300,
        cpu_usage: 80,
        memory_usage: 85,
      },
    },
  },
};
