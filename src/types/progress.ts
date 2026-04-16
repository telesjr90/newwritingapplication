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
  subtasks: Map<string, SubTask>;
}

export interface SubTask {
  id: string;
  name: string;
  status: TaskStatus;
  progress: number;
}

export interface Progress {
  timestamp: Date;
  taskId: string;
  progress: number;
  status: TaskStatus;
}

export enum TaskStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  BLOCKED = 'BLOCKED',
  UNDER_REVIEW = 'UNDER_REVIEW'
}

export interface ProgressItem {
  id: string;
  title: string;
  description: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progress: number;
  priority: 'low' | 'medium' | 'high';
  dueDate?: Date;
  assignee?: string;
  tags: string[];
  dependencies: string[];
  subtasks: ProgressSubtask[];
  metrics: ProgressMetrics;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProgressSubtask {
  id: string;
  title: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progress: number;
  assignee?: string;
}

export interface ProgressMetrics {
  timeSpent: number;
  estimatedTime: number;
  blockers: number;
  comments: number;
  revisions: number;
}

export interface ProgressFilter {
  status?: ProgressItem['status'][];
  priority?: ProgressItem['priority'][];
  assignee?: string[];
  tags?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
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
    addItem: (item: Omit<ProgressItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
    updateItem: (id: string, updates: Partial<ProgressItem>) => void;
    deleteItem: (id: string) => void;
    setFilters: (filters: ProgressFilter) => void;
    setSort: (sort: ProgressSort) => void;
    selectItem: (id: string) => void;
  };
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
