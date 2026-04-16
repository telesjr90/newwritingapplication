import { useState, useEffect, useCallback, useRef } from 'react';
import { useAnalytics } from '@/hooks/useAnalytics';

interface AchievementOptions {
  achievements: Achievement[];
  enabled?: boolean;
  storageKey?: string;
  analyticsEnabled?: boolean;
  onAchievementUnlocked?: (achievement: Achievement) => void;
  onProgressUpdate?: (achievement: Achievement, progress: number) => void;
  syncToServer?: boolean;
  serverEndpoint?: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon?: string;
  points: number;
  category?: string;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  hidden?: boolean;
  secret?: boolean;
  requirements: AchievementRequirement[];
  rewards?: AchievementReward[];
  metadata?: Record<string, any>;
}

interface AchievementRequirement {
  type: 'action' | 'count' | 'time' | 'custom';
  target: string | number;
  current?: number;
  validator?: (state: any) => boolean | number;
  metadata?: Record<string, any>;
}

interface AchievementReward {
  type: string;
  value: any;
  metadata?: Record<string, any>;
}

interface AchievementProgress {
  id: string;
  progress: number;
  unlockedAt?: number;
  requirements: {
    type: string;
    current: number;
    target: number | string;
  }[];
}

interface AchievementState {
  progress: AchievementProgress[];
  lastUpdated: number;
}

export function useAchievements({
  achievements,
  enabled = true,
  storageKey = 'user_achievements',
  analyticsEnabled = true,
  onAchievementUnlocked,
  onProgressUpdate,
  syncToServer = false,
  serverEndpoint,
}: AchievementOptions) {
  const [state, setState] = useState<AchievementState>(() => {
    const stored = localStorage.getItem(storageKey);
    return stored
      ? JSON.parse(stored)
      : {
          progress: achievements.map((achievement) => ({
            id: achievement.id,
            progress: 0,
            requirements: achievement.requirements.map((req) => ({
              type: req.type,
              current: 0,
              target: req.target,
            })),
          })),
          lastUpdated: Date.now(),
        };
  });

  const { trackEvent } = useAnalytics({ enabled: analyticsEnabled });
  const syncTimeoutRef = useRef<NodeJS.Timeout>();

  // Save state to storage
  const saveState = useCallback(
    (newState: AchievementState) => {
      localStorage.setItem(storageKey, JSON.stringify(newState));

      if (syncToServer && serverEndpoint) {
        if (syncTimeoutRef.current) {
          clearTimeout(syncTimeoutRef.current);
        }

        syncTimeoutRef.current = setTimeout(async () => {
          try {
            await fetch(serverEndpoint, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(newState),
            });
          } catch (error) {
            console.error('Failed to sync achievements:', error);
          }
        }, 1000);
      }
    },
    [storageKey, syncToServer, serverEndpoint]
  );

  // Get achievement progress
  const getProgress = useCallback(
    (achievementId: string) => {
      return (
        state.progress.find((p) => p.id === achievementId) || {
          id: achievementId,
          progress: 0,
          requirements: [],
        }
      );
    },
    [state.progress]
  );

  // Check if achievement is unlocked
  const isUnlocked = useCallback(
    (achievementId: string) => {
      const progress = getProgress(achievementId);
      return progress.unlockedAt !== undefined;
    },
    [getProgress]
  );

  // Calculate achievement progress
  const calculateProgress = useCallback(
    (achievement: Achievement, requirementProgress: AchievementProgress['requirements']) => {
      const totalRequirements = achievement.requirements.length;
      const completedRequirements = requirementProgress.filter((req) => {
        if (typeof req.target === 'number') {
          return req.current >= req.target;
        }
        return req.current === req.target;
      }).length;

      return (completedRequirements / totalRequirements) * 100;
    },
    []
  );

  // Update achievement progress
  const updateProgress = useCallback(
    (achievementId: string, requirementType: string, value: number | string) => {
      if (!enabled) {return;}

      setState((prev) => {
        const achievement = achievements.find((a) => a.id === achievementId);
        if (!achievement) {return prev;}

        const progressIndex = prev.progress.findIndex((p) => p.id === achievementId);
        if (progressIndex === -1) {return prev;}

        const currentProgress = { ...prev.progress[progressIndex] };
        const requirementIndex = currentProgress.requirements.findIndex(
          (r) => r.type === requirementType
        );

        if (requirementIndex === -1) {return prev;}

        const requirement = currentProgress.requirements[requirementIndex];
        const newCurrent =
          typeof value === 'number' && typeof requirement.current === 'number'
            ? requirement.current + value
            : value;

        const updatedRequirements = [...currentProgress.requirements];
        updatedRequirements[requirementIndex] = {
          ...requirement,
          current: newCurrent,
        };

        const newProgress = calculateProgress(achievement, updatedRequirements);
        const wasUnlocked = currentProgress.unlockedAt !== undefined;
        const isNowUnlocked = newProgress >= 100;

        const updatedProgress = {
          ...currentProgress,
          progress: newProgress,
          requirements: updatedRequirements,
          unlockedAt: isNowUnlocked && !wasUnlocked ? Date.now() : currentProgress.unlockedAt,
        };

        const newState = {
          ...prev,
          progress: [
            ...prev.progress.slice(0, progressIndex),
            updatedProgress,
            ...prev.progress.slice(progressIndex + 1),
          ],
          lastUpdated: Date.now(),
        };

        saveState(newState);

        if (isNowUnlocked && !wasUnlocked) {
          onAchievementUnlocked?.(achievement);

          if (analyticsEnabled) {
            trackEvent({
              type: 'achievement',
              category: 'user_achievements',
              action: 'unlock',
              label: achievement.title,
              metadata: {
                achievementId,
                category: achievement.category,
                points: achievement.points,
                rarity: achievement.rarity,
                ...achievement.metadata,
              },
            });
          }

          // Grant rewards
          achievement.rewards?.forEach((reward) => {
            // Implement reward granting logic here
            console.log('Granting reward:', reward);
          });
        }

        onProgressUpdate?.(achievement, newProgress);

        return newState;
      });
    },
    [
      enabled,
      achievements,
      calculateProgress,
      saveState,
      onAchievementUnlocked,
      onProgressUpdate,
      analyticsEnabled,
      trackEvent,
    ]
  );

  // Reset achievement progress
  const resetProgress = useCallback(
    (achievementId?: string) => {
      setState((prev) => {
        const newProgress = achievementId
          ? prev.progress.map((p) =>
              p.id === achievementId
                ? {
                    ...p,
                    progress: 0,
                    unlockedAt: undefined,
                    requirements: p.requirements.map((r) => ({ ...r, current: 0 })),
                  }
                : p
            )
          : achievements.map((achievement) => ({
              id: achievement.id,
              progress: 0,
              requirements: achievement.requirements.map((req) => ({
                type: req.type,
                current: 0,
                target: req.target,
              })),
            }));

        const newState = {
          progress: newProgress,
          lastUpdated: Date.now(),
        };

        saveState(newState);

        if (analyticsEnabled) {
          trackEvent({
            type: 'achievement',
            category: 'user_achievements',
            action: 'reset',
            label: achievementId || 'all',
          });
        }

        return newState;
      });
    },
    [achievements, saveState, analyticsEnabled, trackEvent]
  );

  // Get filtered achievements
  const getAchievements = useCallback(
    (filter?: {
      category?: string;
      rarity?: Achievement['rarity'];
      hidden?: boolean;
      unlocked?: boolean;
    }) => {
      return achievements.filter((achievement) => {
        if (filter?.category && achievement.category !== filter.category) {return false;}
        if (filter?.rarity && achievement.rarity !== filter.rarity) {return false;}
        if (filter?.hidden !== undefined && achievement.hidden !== filter.hidden) {return false;}
        if (filter?.unlocked !== undefined && isUnlocked(achievement.id) !== filter.unlocked)
          {return false;}
        return true;
      });
    },
    [achievements, isUnlocked]
  );

  // Get total points
  const getTotalPoints = useCallback(() => {
    return state.progress.reduce((total, progress) => {
      const achievement = achievements.find((a) => a.id === progress.id);
      return total + (progress.unlockedAt && achievement ? achievement.points : 0);
    }, 0);
  }, [achievements, state.progress]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, []);

  return {
    achievements,
    progress: state.progress,
    getProgress,
    isUnlocked,
    updateProgress,
    resetProgress,
    getAchievements,
    getTotalPoints,
  };
}

// Helper HOC for components that need achievements
export function withAchievements<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: AchievementOptions
) {
  return function WithAchievementsWrapper(props: P) {
    const achievements = useAchievements(options);
    return <WrappedComponent {...props} achievements={achievements} />;
  };
} 