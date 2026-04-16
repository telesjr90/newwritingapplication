import { useEffect, useState } from 'react';

export interface Project {
  id: string;
  title: string;
  description: string;
  progress: number;
  wordCount: number;
  lastModified: string;
  status: 'active' | 'completed' | 'archived';
}

interface UseProjectsResult {
  projects: Project[];
  isLoading: boolean;
}

export function useProjects(): UseProjectsResult {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async (): Promise<void> => {
      try {
        // TODO: Replace with actual API call
        const mockProjects: Project[] = [
          {
            id: '1',
            title: 'Project 1',
            description: 'A sample project description',
            progress: 75,
            wordCount: 15000,
            lastModified: new Date().toISOString(),
            status: 'active',
          },
          {
            id: '2',
            title: 'Project 2',
            description: 'Another project description',
            progress: 30,
            wordCount: 5000,
            lastModified: new Date().toISOString(),
            status: 'active',
          },
        ];

        setProjects(mockProjects);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching projects:', error);
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return { projects, isLoading };
}
