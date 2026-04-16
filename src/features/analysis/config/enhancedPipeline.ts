export interface EnhancedPipelineTask {
  name: string;
  id: string;
  priority: 'high' | 'medium' | 'low';
  timeout?: number;
  dependencies?: string[];
}

export interface EnhancedPipelineStage {
  name: string;
  id: string;
  tasks: EnhancedPipelineTask[];
}

export interface EnhancedPipelineConfig {
  stages: EnhancedPipelineStage[];
  timeouts?: {
    [key: string]: number;
  };
  maxMemoryUsage?: number;
  concurrentTasks?: number;
}

export const enhancedPipeline: EnhancedPipelineConfig = {
  stages: [
    {
      name: 'Pre-Implementation Analysis',
      id: 'pre_implementation',
      tasks: [
        {
          name: 'Codebase impact analysis',
          id: 'impact_analysis',
          priority: 'high',
          timeout: 300,
        },
        {
          name: 'Dependency conflict check',
          id: 'dependency_check',
          priority: 'high',
          timeout: 200,
          dependencies: ['impact_analysis'],
        },
        {
          name: 'License compliance verification',
          id: 'license_check',
          priority: 'medium',
          timeout: 200,
        },
      ],
    },
    {
      name: 'AI Implementation',
      id: 'ai_implementation',
      tasks: [
        {
          name: 'Cursor AI code generation',
          id: 'code_generation',
          priority: 'high',
          timeout: 500,
          dependencies: ['impact_analysis', 'dependency_check'],
        },
        {
          name: 'Claude 3.5 code review',
          id: 'code_review',
          priority: 'high',
          timeout: 400,
          dependencies: ['code_generation'],
        },
        {
          name: 'Security vulnerability scan',
          id: 'security_scan',
          priority: 'high',
          timeout: 300,
          dependencies: ['code_generation'],
        },
      ],
    },
    {
      name: 'Post-Implementation',
      id: 'post_implementation',
      tasks: [
        {
          name: 'Automated performance profiling',
          id: 'performance_profile',
          priority: 'medium',
          timeout: 400,
          dependencies: ['code_generation', 'code_review'],
        },
        {
          name: 'Cost analysis report',
          id: 'cost_analysis',
          priority: 'low',
          timeout: 200,
          dependencies: ['performance_profile'],
        },
        {
          name: 'Technical debt assessment',
          id: 'tech_debt',
          priority: 'medium',
          timeout: 300,
          dependencies: ['code_review', 'performance_profile'],
        },
      ],
    },
  ],
  timeouts: {
    pre_implementation: 1000,
    ai_implementation: 1500,
    post_implementation: 1000,
  },
  maxMemoryUsage: 256 * 1024 * 1024, // 256MB
  concurrentTasks: 2,
};
