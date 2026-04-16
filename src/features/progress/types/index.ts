import { BaseEntity, Priority, TaskStatus } from '@/features/progress/types/types/common';
import { ProgressTracker } from '@/features/progress/types/services/ProgressTracker';

export interface ProgressItem extends BaseEntity {
  title: string;
  description: string;
  status: ProgressStatus;
  priority: Priority;
  progress: number;
  dependencies: string[];
  tags: string[];
}

export type ProgressStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'blocked'
  | 'cancelled';

export interface ProgressMetrics {
  timeSpent: number;
  estimatedTime: number;
  blockers: number;
  comments: number;
  revisions: number;
}

export interface ProgressFilter {
  status?: ProgressStatus[];
  priority?: ProgressItem['priority'][];
  assignee?: string[];
  tags?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  searchQuery?: string;
}

export interface ProgressSort {
  field: keyof ProgressItem;
  direction: 'asc' | 'desc';
}

export interface ProgressState {
  items: ProgressItem[];
  filters: ProgressFilter;
  sort: ProgressSort;
  selectedItem?: string;
}

export interface ProgressContextType {
  state: ProgressState;
  actions: {
    addItem: (
      item: Omit<ProgressItem, 'id' | 'createdAt' | 'updatedAt'>
    ) => void;
    updateItem: (id: string, updates: Partial<ProgressItem>) => void;
    deleteItem: (id: string) => void;
    setFilters: (filters: ProgressFilter) => void;
    setSort: (sort: ProgressSort) => void;
    selectItem: (id: string) => void;
  };
  progressTracker: ProgressTracker;
}

export interface GoalMetrics {
  dailyWordCount: {
    current: number;
    target: number;
  };
  chapterProgress: {
    current: number;
    total: number;
  };
  writingTime: {
    minutes: number;
    target: number;
  };
  weeklyGoals: {
    completed: number;
    total: number;
  };
}

export interface Phase {
  id: string;
  name: string;
  progress: number;
  tasks: string[];
  startDate: Date;
  targetDate: Date;
}

export interface Task {
  id: string;
  phaseId: string;
  name: string;
  status: TaskStatus;
  progress: number;
  subtasks: Map<string, Task>;
  targetDate: Date;
}

export interface Progress {
  timestamp: Date;
  taskId: string;
  progress: number;
  status: TaskStatus;
}

export interface ProgressStats {
  totalTasks: number;
  completedTasks: number;
  failedTasks: number;
  activeWorkers: number;
  averageProcessingTime: number;
  estimatedTimeRemaining: number;
  memoryUsage: any;
  taskDistribution: any;
}
