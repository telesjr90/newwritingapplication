import { useCallback, useEffect, useState } from 'react';

export interface Metric {
  target: number;
  current: number;
}

export interface WeeklyGoals {
  total: number;
  completed: number;
}

export interface Metrics {
  wordCount: number;
  writingTime: number;
  dailyWordCount: Metric;
  weeklyGoals: WeeklyGoals;
}

export interface MetricTargets {
  dailyWordCount: number;
  writingTime: number;
  weeklyGoals: number;
}

const DEFAULT_METRICS: Metrics = {
  wordCount: 0,
  writingTime: 0,
  dailyWordCount: { target: 1000, current: 0 },
  weeklyGoals: { total: 5, completed: 0 },
};

const STORAGE_KEY = 'writing_metrics';

export const useMetrics = () => {
  const [metrics, setMetrics] = useState<Metrics>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_METRICS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(metrics));
  }, [metrics]);

  const setTargets = useCallback((targets: MetricTargets) => {
    setMetrics(prev => ({
      ...prev,
      dailyWordCount: {
        ...prev.dailyWordCount,
        target: targets.dailyWordCount,
      },
      writingTime: targets.writingTime,
      weeklyGoals: { ...prev.weeklyGoals, total: targets.weeklyGoals },
    }));
  }, []);

  const updateWordCount = useCallback((count: number) => {
    setMetrics(prev => ({
      ...prev,
      dailyWordCount: { ...prev.dailyWordCount, current: count },
    }));
  }, []);

  const updateWritingTime = useCallback((minutes: number) => {
    setMetrics(prev => ({
      ...prev,
      writingTime: minutes,
    }));
  }, []);

  const completeWeeklyGoal = useCallback(() => {
    setMetrics(prev => ({
      ...prev,
      weeklyGoals: {
        ...prev.weeklyGoals,
        completed: Math.min(
          prev.weeklyGoals.completed + 1,
          prev.weeklyGoals.total
        ),
      },
    }));
  }, []);

  const resetDaily = useCallback(() => {
    setMetrics(prev => ({
      ...prev,
      dailyWordCount: { ...prev.dailyWordCount, current: 0 },
      writingTime: 0,
    }));
  }, []);

  const resetWeekly = useCallback(() => {
    setMetrics(prev => ({
      ...prev,
      weeklyGoals: { ...prev.weeklyGoals, completed: 0 },
    }));
  }, []);

  return {
    metrics,
    setTargets,
    updateWordCount,
    updateWritingTime,
    completeWeeklyGoal,
    resetDaily,
    resetWeekly,
  };
};
