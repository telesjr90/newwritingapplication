import { ProjectCard } from '@/components/cards/ProjectCard';
import { RecentActivityCard } from '@/components/cards/RecentActivityCard';
import { StatsCard } from '@/components/cards/StatsCard';
import { NewProjectModal } from '@/features/project/components/ProjectCreation';
import { useProject } from '@/features/project/hooks/useProject';
import { useActivity } from '@/hooks/useActivity';
import { Box, Button } from '@mui/material';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import React, { forwardRef, useState } from 'react';
import { DashboardFilters } from '../components/DashboardFilters';
import { ExportDialog } from '../components/ExportDialog';
import { useDashboard } from '../hooks/useDashboard';
import styles from './DashboardPage.module.scss';

const Alert = forwardRef<HTMLDivElement, AlertProps>((props, ref) => (
  <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />
));

interface DashboardPageProps {
  onProjectSelect: (projectId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onProjectSelect }) => {
  const { state, filteredProjects, isLoading, updateFilters, exportDashboardData, setError } =
    useDashboard();
  const { activities, isLoading: activitiesLoading } = useActivity();
  const { createProject, createProjectFromTemplate } = useProject();

  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);

  // Get unique tags from all projects for the filter
  const availableTags = React.useMemo(() => {
    const tagSet = new Set<string>();
    filteredProjects.forEach(project => {
      project.tags?.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet);
  }, [filteredProjects]);

  const handleNewProject = async (projectData: any, templateId?: string) => {
    try {
      const newProject = templateId
        ? await createProjectFromTemplate(templateId, projectData)
        : await createProject(projectData);

      setIsNewProjectModalOpen(false);
      onProjectSelect(newProject.id);
    } catch (error) {
      setError(error as Error);
    }
  };

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <h1 className={styles.title}>Dashboard</h1>
        <div className={styles.headerButtons}>
          <Button variant="outlined" onClick={() => setIsExportDialogOpen(true)} sx={{ mr: 2 }}>
            Export Data
          </Button>
          <Button
            variant="contained"
            onClick={() => setIsNewProjectModalOpen(true)}
            className={styles.newProjectButton}
          >
            New Project
          </Button>
        </div>
      </header>

      <DashboardFilters
        filters={state.filters}
        onFilterChange={updateFilters}
        availableTags={availableTags}
      />

      <div className={styles.content}>
        <section className={styles.statsSection}>
          <h2 className={styles.sectionTitle}>Overview</h2>
          <div className={styles.statsGrid}>
            {isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>Loading stats...</Box>
            ) : (
              <>
                <StatsCard
                  title="Total Projects"
                  value={filteredProjects.length}
                  icon="folder"
                  comparison={{
                    currentValue: filteredProjects.length,
                    previousValue: state.previousStats?.totalProjects || 0,
                    percentageChange: state.previousStats?.totalProjects
                      ? ((filteredProjects.length - state.previousStats.totalProjects) /
                          state.previousStats.totalProjects) *
                        100
                      : 0,
                    trend:
                      state.previousStats?.totalProjects &&
                      filteredProjects.length > state.previousStats.totalProjects
                        ? 'up'
                        : state.previousStats?.totalProjects &&
                          filteredProjects.length < state.previousStats.totalProjects
                        ? 'down'
                        : 'stable',
                  }}
                  trendData={[]}
                />
                <StatsCard
                  title="Active Projects"
                  value={filteredProjects.filter(p => p.status === 'active').length}
                  icon="edit"
                  comparison={{
                    currentValue: filteredProjects.filter(p => p.status === 'active').length,
                    previousValue: state.previousStats?.activeProjects || 0,
                    percentageChange: state.previousStats?.activeProjects
                      ? ((filteredProjects.filter(p => p.status === 'active').length -
                          state.previousStats.activeProjects) /
                          state.previousStats.activeProjects) *
                        100
                      : 0,
                    trend:
                      state.previousStats?.activeProjects &&
                      filteredProjects.filter(p => p.status === 'active').length >
                        state.previousStats.activeProjects
                        ? 'up'
                        : state.previousStats?.activeProjects &&
                          filteredProjects.filter(p => p.status === 'active').length <
                            state.previousStats.activeProjects
                        ? 'down'
                        : 'stable',
                  }}
                  trendData={[]}
                />
                <StatsCard
                  title="Completed Projects"
                  value={filteredProjects.filter(p => p.status === 'completed').length}
                  icon="check"
                  comparison={{
                    currentValue: filteredProjects.filter(p => p.status === 'completed').length,
                    previousValue: state.previousStats?.completedProjects || 0,
                    percentageChange: state.previousStats?.completedProjects
                      ? ((filteredProjects.filter(p => p.status === 'completed').length -
                          state.previousStats.completedProjects) /
                          state.previousStats.completedProjects) *
                        100
                      : 0,
                    trend:
                      state.previousStats?.completedProjects &&
                      filteredProjects.filter(p => p.status === 'completed').length >
                        state.previousStats.completedProjects
                        ? 'up'
                        : state.previousStats?.completedProjects &&
                          filteredProjects.filter(p => p.status === 'completed').length <
                            state.previousStats.completedProjects
                        ? 'down'
                        : 'stable',
                  }}
                  trendData={[]}
                />
                <StatsCard
                  title="Words Written"
                  value={filteredProjects.reduce((sum, p) => sum + (p.wordCount || 0), 0)}
                  icon="description"
                  comparison={{
                    currentValue: filteredProjects.reduce((sum, p) => sum + (p.wordCount || 0), 0),
                    previousValue: state.previousStats?.totalWords || 0,
                    percentageChange: state.previousStats?.totalWords
                      ? ((filteredProjects.reduce((sum, p) => sum + (p.wordCount || 0), 0) -
                          state.previousStats.totalWords) /
                          state.previousStats.totalWords) *
                        100
                      : 0,
                    trend:
                      state.previousStats?.totalWords &&
                      filteredProjects.reduce((sum, p) => sum + (p.wordCount || 0), 0) >
                        state.previousStats.totalWords
                        ? 'up'
                        : state.previousStats?.totalWords &&
                          filteredProjects.reduce((sum, p) => sum + (p.wordCount || 0), 0) <
                            state.previousStats.totalWords
                        ? 'down'
                        : 'stable',
                  }}
                  trendData={[]}
                />
              </>
            )}
          </div>
        </section>

        <div className={styles.mainGrid}>
          <section className={styles.projectsSection}>
            <h2 className={styles.sectionTitle}>Projects</h2>
            <div className={styles.projectsGrid}>
              {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                  Loading projects...
                </Box>
              ) : filteredProjects.length === 0 ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                  No projects found matching the current filters.
                </Box>
              ) : (
                filteredProjects.map(project => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onClick={() => onProjectSelect(project.id)}
                  />
                ))
              )}
            </div>
          </section>

          <section className={styles.activitySection}>
            <h2 className={styles.sectionTitle}>Recent Activity</h2>
            <div className={styles.activityList}>
              {isLoading || activitiesLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                  Loading activity...
                </Box>
              ) : (
                <RecentActivityCard
                  activities={activities.map(activity => ({
                    ...activity,
                    timestamp: new Date(activity.timestamp),
                    user: {
                      id: '1', // TODO: Replace with actual user ID
                      name: activity.user,
                      avatar: '', // TODO: Add user avatar if available
                    },
                  }))}
                />
              )}
            </div>
          </section>
        </div>
      </div>

      <ExportDialog
        open={isExportDialogOpen}
        onClose={() => setIsExportDialogOpen(false)}
        onExport={exportDashboardData}
        isExporting={state.isExporting}
      />

      <NewProjectModal
        isOpen={isNewProjectModalOpen}
        onClose={() => setIsNewProjectModalOpen(false)}
        onSubmit={handleNewProject}
      />

      <Snackbar open={!!state.error} autoHideDuration={6000} onClose={() => setError(null)}>
        <Alert severity="error" onClose={() => setError(null)}>
          {state.error?.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default DashboardPage;
