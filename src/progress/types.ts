export interface WritingGoal {
  id: string;
  title: string;
  description?: string;
  wordCount: number;
  deadline?: Date;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface WritingSession {
  id: string;
  projectId: string;
  goalIds: string[];
  startTime: Date;
  endTime?: Date;
  pausedAt?: Date;
  wordCount: number;
}

export interface WritingMetrics {
  dailyWordCount: {
    target: number;
    current: number;
    history: Array<{
      date: Date;
      count: number;
    }>;
  };
  weeklyProgress: {
    target: number;
    current: number;
    completedGoals: number;
    totalGoals: number;
  };
  focusTime: {
    daily: number;
    weekly: number;
    average: number;
  };
  consistency: {
    streakDays: number;
    daysActive: number;
    totalDays: number;
  };
}

export interface ProgressSnapshot {
  timestamp: Date;
  metrics: WritingMetrics;
  activeGoals: WritingGoal[];
  recentSessions: WritingSession[];
}

export type GoalUpdateEvent = {
  type: 'created' | 'updated' | 'completed' | 'deleted';
  goalId: string;
  timestamp: Date;
  changes?: Partial<WritingGoal>;
};

export type SessionUpdateEvent = {
  type: 'started' | 'updated' | 'paused' | 'resumed' | 'ended';
  sessionId: string;
  timestamp: Date;
  wordCount?: number;
  goalIds?: string[];
  duration?: number;
};
