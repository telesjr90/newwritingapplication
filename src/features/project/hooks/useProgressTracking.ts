import { useMemo } from 'react';
import type { HeatmapData, Phase, ProgressMetric, TrendData } from '../types/progress';

interface UseProgressTrackingProps {
  phases: Phase[];
  timeRange: 'week' | 'month' | 'quarter' | 'year';
}

interface UseProgressTrackingReturn {
  overallProgress: number;
  heatmapData: HeatmapData[];
  trendData: TrendData[];
  metrics: ProgressMetric[];
  phaseProgress: Record<string, number>;
  milestoneProgress: Record<string, number>;
  taskCompletion: {
    total: number;
    completed: number;
    in_progress: number;
    blocked: number;
    todo: number;
  };
  velocity: number;
  effort: {
    total: number;
    remaining: number;
    spent: number;
  };
}

export const useProgressTracking = ({
  phases,
  timeRange,
}: UseProgressTrackingProps): UseProgressTrackingReturn => {
  // Calculate overall progress across all phases
  const overallProgress = useMemo(() => {
    if (!phases.length) {
      return 0;
    }
    return phases.reduce((acc, phase) => acc + phase.progress, 0) / phases.length;
  }, [phases]);

  // Calculate progress for each phase and milestone
  const { phaseProgress, milestoneProgress } = useMemo(() => {
    const phaseMap: Record<string, number> = {};
    const milestoneMap: Record<string, number> = {};

    phases.forEach(phase => {
      phaseMap[phase.id] = phase.progress;
      phase.milestones.forEach(milestone => {
        milestoneMap[milestone.id] = milestone.progress;
      });
    });

    return { phaseProgress: phaseMap, milestoneProgress: milestoneMap };
  }, [phases]);

  // Calculate task completion statistics
  const taskCompletion = useMemo(() => {
    const stats = {
      total: 0,
      completed: 0,
      in_progress: 0,
      blocked: 0,
      todo: 0,
    };

    phases.forEach(phase => {
      phase.milestones.forEach(milestone => {
        milestone.tasks.forEach(task => {
          stats.total++;
          stats[task.status]++;
        });
      });
    });

    return stats;
  }, [phases]);

  // Generate heatmap data
  const heatmapData = useMemo(() => {
    const data: HeatmapData[] = [];
    const now = new Date();
    const days =
      timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : timeRange === 'quarter' ? 90 : 365;

    for (let i = 0; i < days; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const dayStats = {
        completed: 0,
        in_progress: 0,
        blocked: 0,
      };

      phases.forEach(phase => {
        phase.milestones.forEach(milestone => {
          milestone.tasks.forEach(task => {
            if (task.completedDate?.toISOString().split('T')[0] === dateStr) {
              dayStats.completed++;
            } else if (task.status === 'blocked') {
              dayStats.blocked++;
            } else if (task.status === 'in_progress') {
              dayStats.in_progress++;
            }
          });
        });
      });

      data.unshift({
        date: dateStr,
        value: dayStats.completed + dayStats.in_progress * 0.5,
        tasks: dayStats.completed + dayStats.in_progress + dayStats.blocked,
        details: dayStats,
      });
    }

    return data;
  }, [phases, timeRange]);

  // Generate trend data
  const trendData = useMemo(() => {
    const data: TrendData[] = [];
    const metrics = heatmapData.map(day => ({
      date: day.date,
      completed: day.details.completed,
      effort: phases.reduce(
        (acc, phase) =>
          acc +
          phase.milestones.reduce(
            (macc, milestone) =>
              macc +
              milestone.tasks.reduce(
                (tacc, task) =>
                  task.completedDate?.toISOString().split('T')[0] === day.date
                    ? tacc + task.effort
                    : tacc,
                0
              ),
            0
          ),
        0
      ),
    }));

    // Calculate 7-day moving averages
    for (let i = 6; i < metrics.length; i++) {
      const window = metrics.slice(i - 6, i + 1);
      const velocity = window.reduce((acc, day) => acc + day.completed, 0) / 7;
      const effort = window.reduce((acc, day) => acc + day.effort, 0) / 7;

      data.push({
        date: metrics[i].date,
        progress: overallProgress,
        velocity,
        effort,
      });
    }

    return data;
  }, [heatmapData, phases, overallProgress]);

  // Calculate effort statistics
  const effort = useMemo(() => {
    let total = 0;
    let spent = 0;

    phases.forEach(phase => {
      phase.milestones.forEach(milestone => {
        milestone.tasks.forEach(task => {
          total += task.effort;
          if (task.status === 'completed') {
            spent += task.effort;
          }
        });
      });
    });

    return {
      total,
      spent,
      remaining: total - spent,
    };
  }, [phases]);

  // Calculate velocity (tasks completed per day)
  const velocity = useMemo(() => {
    if (trendData.length === 0) {
      return 0;
    }
    return trendData.reduce((acc, day) => acc + day.velocity, 0) / trendData.length;
  }, [trendData]);

  // Generate metrics for the timeline
  const metrics = useMemo(() => {
    return heatmapData.map(day => ({
      date: day.date,
      tasks_completed: day.details.completed,
      hours_spent: phases.reduce(
        (acc, phase) =>
          acc +
          phase.milestones.reduce(
            (macc, milestone) =>
              macc +
              milestone.tasks.reduce(
                (tacc, task) =>
                  task.completedDate?.toISOString().split('T')[0] === day.date
                    ? tacc + task.effort
                    : tacc,
                0
              ),
            0
          ),
        0
      ),
      progress: overallProgress,
      milestone_progress: milestoneProgress,
      phase_progress: phaseProgress,
    }));
  }, [heatmapData, phases, overallProgress, milestoneProgress, phaseProgress]);

  return {
    overallProgress,
    heatmapData,
    trendData,
    metrics,
    phaseProgress,
    milestoneProgress,
    taskCompletion,
    velocity,
    effort,
  };
};
