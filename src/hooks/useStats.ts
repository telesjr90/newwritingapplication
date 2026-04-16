import { useEffect, useState } from 'react';

export interface Stats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalWords: number;
}

interface UseStatsResult {
  stats: Stats;
  previousStats: Stats | null;
  isLoading: boolean;
}

export function useStats(): UseStatsResult {
  const [stats, setStats] = useState<Stats>({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalWords: 0,
  });
  const [previousStats, setPreviousStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async (): Promise<void> => {
      try {
        // TODO: Replace with actual API call
        const mockStats: Stats = {
          totalProjects: 10,
          activeProjects: 4,
          completedProjects: 6,
          totalWords: 50000,
        };

        // Store current stats as previous before updating
        setPreviousStats(stats);
        setStats(mockStats);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching stats:', error);
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [stats]); // Add stats as dependency to track changes

  return { stats, previousStats, isLoading };
}
