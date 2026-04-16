import { useState, useEffect, useCallback, useRef } from 'react';
import { useAnalytics } from '@/hooks/useAnalytics';

interface ProgressOptions {
  storageKey?: string;
  syncToServer?: boolean;
  serverEndpoint?: string;
  onProgressUpdate?: (progress: Progress) => void;
  onMilestoneReached?: (milestone: Milestone) => void;
  analyticsEnabled?: boolean;
}

interface Progress {
  currentStep: number;
  totalSteps: number;
  completedSteps: number[];
  milestones: Milestone[];
  lastUpdated: number;
  startTime: number;
  timeSpent: number;
  sessionCount: number;
}

interface Milestone {
  id: string;
  name: string;
  description: string;
  requiredSteps: number[];
  reward?: {
    type: string;
    value: number;
  };
  completedAt?: number;
}

interface ProgressUpdate {
  step: number;
  completed: boolean;
  timestamp: number;
  metadata?: Record<string, any>;
}

export function useProgress({
  storageKey = 'user_progress',
  syncToServer = false,
  serverEndpoint,
  onProgressUpdate,
  onMilestoneReached,
  analyticsEnabled = true,
}: ProgressOptions = {}) {
  const [progress, setProgress] = useState<Progress>({
    currentStep: 0,
    totalSteps: 0,
    completedSteps: [],
    milestones: [],
    lastUpdated: Date.now(),
    startTime: Date.now(),
    timeSpent: 0,
    sessionCount: 1,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const { trackEvent } = useAnalytics({ enabled: analyticsEnabled });
  const timeoutRef = useRef<NodeJS.Timeout>();
  const intervalRef = useRef<NodeJS.Timeout>();

  // Load progress from storage
  const loadProgress = useCallback(async () => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        setProgress((prev) => ({
          ...parsed,
          sessionCount: prev.sessionCount + 1,
        }));
      }
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load progress:', error);
      setError(error instanceof Error ? error : new Error(String(error)));
      setIsLoading(false);
    }
  }, [storageKey]);

  // Save progress to storage and optionally sync to server
  const saveProgress = useCallback(
    async (newProgress: Progress) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(newProgress));

        if (syncToServer && serverEndpoint) {
          setIsSyncing(true);
          await fetch(serverEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(newProgress),
          });
          setIsSyncing(false);
        }

        onProgressUpdate?.(newProgress);
      } catch (error) {
        console.error('Failed to save progress:', error);
        setError(error instanceof Error ? error : new Error(String(error)));
        setIsSyncing(false);
      }
    },
    [storageKey, syncToServer, serverEndpoint, onProgressUpdate]
  );

  // Initialize progress tracking
  const initializeProgress = useCallback(
    (totalSteps: number, milestones: Milestone[]) => {
      setProgress((prev) => {
        const newProgress = {
          ...prev,
          totalSteps,
          milestones,
          lastUpdated: Date.now(),
        };
        saveProgress(newProgress);
        return newProgress;
      });

      if (analyticsEnabled) {
        trackEvent({
          type: 'progress',
          category: 'progress_tracking',
          action: 'initialize',
          metadata: {
            totalSteps,
            milestoneCount: milestones.length,
          },
        });
      }
    },
    [saveProgress, analyticsEnabled, trackEvent]
  );

  // Update progress for a specific step
  const updateProgress = useCallback(
    (update: ProgressUpdate) => {
      setProgress((prev) => {
        const completedSteps = update.completed
          ? [...new Set([...prev.completedSteps, update.step])]
          : prev.completedSteps.filter((step) => step !== update.step);

        const newProgress = {
          ...prev,
          currentStep: update.step,
          completedSteps,
          lastUpdated: update.timestamp,
          timeSpent: prev.timeSpent + (update.timestamp - prev.lastUpdated),
        };

        // Check for newly completed milestones
        const newlyCompletedMilestones = prev.milestones
          .filter(
            (milestone) =>
              !milestone.completedAt &&
              milestone.requiredSteps.every((step) =>
                completedSteps.includes(step)
              )
          )
          .map((milestone) => ({
            ...milestone,
            completedAt: update.timestamp,
          }));

        if (newlyCompletedMilestones.length > 0) {
          newProgress.milestones = prev.milestones.map(
            (milestone) =>
              newlyCompletedMilestones.find((m) => m.id === milestone.id) ||
              milestone
          );

          newlyCompletedMilestones.forEach((milestone) => {
            onMilestoneReached?.(milestone);

            if (analyticsEnabled) {
              trackEvent({
                type: 'milestone',
                category: 'progress_tracking',
                action: 'milestone_reached',
                label: milestone.name,
                metadata: {
                  milestoneId: milestone.id,
                  reward: milestone.reward,
                },
              });
            }
          });
        }

        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
          saveProgress(newProgress);
        }, 1000);

        if (analyticsEnabled) {
          trackEvent({
            type: 'progress',
            category: 'progress_tracking',
            action: update.completed ? 'step_completed' : 'step_uncompleted',
            label: `Step ${update.step}`,
            metadata: {
              step: update.step,
              completedSteps: completedSteps.length,
              totalSteps: prev.totalSteps,
              ...update.metadata,
            },
          });
        }

        return newProgress;
      });
    },
    [saveProgress, onMilestoneReached, analyticsEnabled, trackEvent]
  );

  // Reset progress
  const resetProgress = useCallback(() => {
    setProgress((prev) => {
      const newProgress = {
        ...prev,
        currentStep: 0,
        completedSteps: [],
        lastUpdated: Date.now(),
        timeSpent: 0,
      };
      saveProgress(newProgress);
      return newProgress;
    });

    if (analyticsEnabled) {
      trackEvent({
        type: 'progress',
        category: 'progress_tracking',
        action: 'reset',
      });
    }
  }, [saveProgress, analyticsEnabled, trackEvent]);

  // Track time spent
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setProgress((prev) => ({
        ...prev,
        timeSpent: prev.timeSpent + 1000,
      }));
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Load progress on mount
  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    progress,
    isLoading,
    error,
    isSyncing,
    initializeProgress,
    updateProgress,
    resetProgress,
  };
}

// Helper HOC for components that need progress tracking
export function withProgress<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: ProgressOptions = {}
) {
  return function WithProgressWrapper(props: P) {
    const progress = useProgress(options);
    return <WrappedComponent {...props} progress={progress} />;
  };
} 