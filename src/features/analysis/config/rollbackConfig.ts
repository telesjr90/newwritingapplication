export interface RollbackTrigger {
  id: string;
  name: string;
  condition: string;
  threshold: number;
  unit?: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
}

export interface RollbackProcedure {
  id: string;
  name: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  requiresApproval: boolean;
  timeout?: number;
}

export interface RollbackConfig {
  triggers: RollbackTrigger[];
  procedures: RollbackProcedure[];
  options: {
    automaticRollback: boolean;
    requireAllTriggers: boolean;
    maxRetries: number;
    retryDelay: number;
    notificationChannels?: string[];
  };
}

export const rollbackConfig: RollbackConfig = {
  triggers: [
    {
      id: 'test_coverage',
      name: 'Test Coverage Threshold',
      condition: 'coverage < threshold',
      threshold: 85,
      unit: '%',
      priority: 'high',
    },
    {
      id: 'performance_regression',
      name: 'Performance Regression',
      condition: 'regression > threshold',
      threshold: 20,
      unit: '%',
      priority: 'high',
    },
    {
      id: 'security_findings',
      name: 'Critical Security Findings',
      condition: 'severity === critical',
      threshold: 0,
      priority: 'critical',
    },
  ],
  procedures: [
    {
      id: 'git_revert',
      name: 'Automated git revert',
      description: 'Automatically revert the last commit that triggered the rollback',
      priority: 'high',
      requiresApproval: true,
      timeout: 300,
    },
    {
      id: 'db_restore',
      name: 'Database snapshot restoration',
      description: 'Restore the database to the last known good state',
      priority: 'critical',
      requiresApproval: true,
      timeout: 600,
    },
    {
      id: 'feature_flag',
      name: 'Feature flag disablement',
      description: 'Disable feature flags associated with the problematic changes',
      priority: 'high',
      requiresApproval: false,
      timeout: 100,
    },
  ],
  options: {
    automaticRollback: true,
    requireAllTriggers: false,
    maxRetries: 3,
    retryDelay: 1000,
    notificationChannels: ['slack', 'email'],
  },
};
