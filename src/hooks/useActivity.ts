import { useEffect, useState } from 'react';

export interface Activity {
  id: string;
  type: 'edit' | 'create' | 'delete' | 'comment';
  projectTitle: string;
  description: string;
  timestamp: string;
  user: string;
}

interface UseActivityResult {
  activities: Activity[];
  isLoading: boolean;
}

export function useActivity(): UseActivityResult {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async (): Promise<void> => {
      try {
        // TODO: Replace with actual API call
        const mockActivities: Activity[] = [
          {
            id: '1',
            type: 'edit',
            projectTitle: 'Project 1',
            description: 'Updated chapter 1',
            timestamp: new Date().toISOString(),
            user: 'John Doe',
          },
          {
            id: '2',
            type: 'create',
            projectTitle: 'Project 1',
            description: 'Created new character profile',
            timestamp: new Date().toISOString(),
            user: 'John Doe',
          },
        ];

        setActivities(mockActivities);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching activities:', error);
        setIsLoading(false);
      }
    };

    fetchActivities();
  }, []);

  return { activities, isLoading };
}
