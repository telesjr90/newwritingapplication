import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout';
import { AppRoutes } from '@/providers/routes';
import { Page } from '@/providers/types/navigation';

interface Project {
  id: string;
  title: string;
  lastModified: Date;
}

export const RouteProvider: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [projectTitle, setProjectTitle] = useState<string>('');
  const [recentProjects] = useState<Project[]>([
    { id: '1', title: 'Project 1', lastModified: new Date() },
    { id: '2', title: 'Project 2', lastModified: new Date() },
  ]);

  // Convert path to page type
  const getActivePage = (path: string): Page => {
    const pathSegment = path.split('/')[1] || 'dashboard';
    return pathSegment as Page;
  };

  // Handle page navigation
  const handlePageChange = (page: Page) => {
    navigate(`/${page}`);
  };

  // Handle project changes
  const handleProjectChange = (title: string) => {
    setProjectTitle(title);
  };

  const handleProjectSelect = (projectId: string) => {
    const project = recentProjects.find(p => p.id === projectId);
    if (project) {
      setProjectTitle(project.title);
    }
  };

  return (
    <AppLayout
      activePage={getActivePage(location.pathname)}
      onPageChange={handlePageChange}
      projectTitle={projectTitle}
      onProjectChange={handleProjectChange}
      recentProjects={recentProjects}
      onProjectSelect={handleProjectSelect}
    >
      <AppRoutes />
    </AppLayout>
  );
};
