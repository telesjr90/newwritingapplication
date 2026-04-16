export interface Phase {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  progress: number;
  milestones: Milestone[];
  status: 'not_started' | 'in_progress' | 'completed' | 'blocked';
}

export interface Milestone {
  id: string;
  name: string;
  description: string;
  dueDate: Date;
  completedDate?: Date;
  progress: number;
  phase: string; // Reference to parent phase ID
  dependencies: string[]; // Array of milestone IDs
  tasks: Task[];
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'completed' | 'blocked';
  assignee?: string;
  dueDate: Date;
  completedDate?: Date;
  effort: number; // Estimated hours
  progress: number;
}

export interface ProgressMetric {
  date: string;
  tasks_completed: number;
  hours_spent: number;
  progress: number;
  milestone_progress: Record<string, number>;
  phase_progress: Record<string, number>;
}

export interface HeatmapData {
  date: string;
  value: number;
  tasks: number;
  details: {
    completed: number;
    in_progress: number;
    blocked: number;
  };
}

export interface TrendData {
  date: string;
  progress: number;
  velocity: number; // Tasks completed per day
  effort: number; // Hours spent
}

export interface ProgressDashboardProps {
  phases: Phase[];
  loading?: boolean;
  error?: Error | null;
  onPhaseClick?: (phaseId: string) => void;
  onMilestoneClick?: (milestoneId: string) => void;
  onTaskClick?: (taskId: string) => void;
  timeRange?: 'week' | 'month' | 'quarter' | 'year';
  showEffort?: boolean;
  showVelocity?: boolean;
  className?: string;
}
