import { ErrorBoundary } from '@/components/ErrorBoundary';
import { NewProjectModal } from '@/features/project/components/ProjectCreation/NewProjectModal';
import { ProjectFilters } from '@/features/project/components/ProjectFilters/ProjectFilters';
import { ProjectList } from '@/features/project/components/ProjectList/ProjectList';
import { ProjectStats } from '@/features/project/components/ProjectStats/ProjectStats';
import { useProjectManagement } from '@/features/project/hooks/useProjectManagement';
import { ProjectService } from '@/features/project/services/projectService';
import type { Project } from '@/features/project/types';
import {
  Add as AddIcon,
  Archive as ArchiveIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  GetApp as ExportIcon,
  FilterList as FilterListIcon,
} from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Drawer,
  Grid,
  IconButton,
  Menu,
  MenuItem,
  Snackbar,
  Typography,
  useTheme,
} from '@mui/material';
import { useCallback, useState } from 'react';
import styles from './ProjectManagement.module.scss';

export const ProjectManagement = () => {
  const theme = useTheme();
  const {
    projects,
    filteredProjects,
    selectedProjects,
    statistics,
    filters,
    loading,
    error,
    setFilters,
    setSelectedProjects,
    createProject,
    deleteProjects,
    archiveProjects,
    duplicateProjects,
    toggleFavorite,
    exportProjects,
  } = useProjectManagement();

  const [showFilters, setShowFilters] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [bulkMenuAnchor, setBulkMenuAnchor] = useState<null | HTMLElement>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const projectService = ProjectService.getInstance();

  // Handle bulk operations
  const handleBulkOperation = useCallback(
    async (operation: 'delete' | 'archive' | 'duplicate' | 'export', format?: string) => {
      try {
        const ids = Array.from(selectedProjects);
        let result;

        switch (operation) {
          case 'delete':
            result = await deleteProjects(ids);
            break;
          case 'archive':
            result = await archiveProjects(ids);
            break;
          case 'duplicate':
            result = await duplicateProjects(ids);
            break;
          case 'export':
            result = await exportProjects(ids, format || 'pdf');
            break;
        }

        setSnackbar({
          open: true,
          message: `Successfully ${operation}d ${result.successful.length} projects`,
          severity: 'success',
        });

        if (result.failed.length > 0) {
          console.error('Failed operations:', result.failed);
          setSnackbar({
            open: true,
            message: `Failed to ${operation} ${result.failed.length} projects`,
            severity: 'error',
          });
        }

        setSelectedProjects(new Set());
        setBulkMenuAnchor(null);
      } catch (err) {
        setSnackbar({
          open: true,
          message: `Error performing bulk ${operation}: ${err.message}`,
          severity: 'error',
        });
      }
    },
    [selectedProjects, deleteProjects, archiveProjects, duplicateProjects, exportProjects]
  );

  const handleProjectSelect = useCallback((project: Project, isMultiSelect: boolean) => {
    setSelectedProjects(prev => {
      const newSelection = new Set(prev);
      if (isMultiSelect) {
        if (newSelection.has(project.id)) {
          newSelection.delete(project.id);
        } else {
          newSelection.add(project.id);
        }
      } else {
        if (newSelection.has(project.id)) {
          newSelection.clear();
        } else {
          newSelection.clear();
          newSelection.add(project.id);
        }
      }
      return newSelection;
    });
  }, []);

  const handleCreateProject = useCallback(
    async (project: Project) => {
      try {
        await createProject({
          title: project.title,
          synopsis: project.synopsis,
          type: project.type,
          metadata: project.metadata,
        });
        setShowCreateModal(false);
        setSnackbar({
          open: true,
          message: 'Project created successfully',
          severity: 'success',
        });
      } catch (error) {
        console.error('Failed to create project:', error);
        setSnackbar({
          open: true,
          message: error instanceof Error ? error.message : 'Failed to create project',
          severity: 'error',
        });
      }
    },
    [createProject]
  );

  if (loading) {
    return (
      <Box className={styles.loadingContainer}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <ErrorBoundary>
      <Container maxWidth="xl" className={styles.container}>
        <Box className={styles.header}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs>
              <Typography variant="h4" component="h1">
                Projects
              </Typography>
              <Typography variant="subtitle1" color="text.secondary">
                {selectedProjects.size > 0
                  ? `${selectedProjects.size} projects selected`
                  : `${filteredProjects.length} projects`}
              </Typography>
            </Grid>
            <Grid item>
              <Box className={styles.actions}>
                {selectedProjects.size > 0 ? (
                  <>
                    <IconButton onClick={e => setBulkMenuAnchor(e.currentTarget)} color="primary">
                      <EditIcon />
                    </IconButton>
                    <Menu
                      anchorEl={bulkMenuAnchor}
                      open={Boolean(bulkMenuAnchor)}
                      onClose={() => setBulkMenuAnchor(null)}
                    >
                      <MenuItem onClick={() => handleBulkOperation('delete')}>
                        <DeleteIcon fontSize="small" sx={{ mr: 1 }} /> Delete Selected
                      </MenuItem>
                      <MenuItem onClick={() => handleBulkOperation('archive')}>
                        <ArchiveIcon fontSize="small" sx={{ mr: 1 }} /> Archive Selected
                      </MenuItem>
                      <MenuItem onClick={() => handleBulkOperation('duplicate')}>
                        <EditIcon fontSize="small" sx={{ mr: 1 }} /> Duplicate Selected
                      </MenuItem>
                      <MenuItem onClick={() => handleBulkOperation('export', 'pdf')}>
                        <ExportIcon fontSize="small" sx={{ mr: 1 }} /> Export Selected
                      </MenuItem>
                    </Menu>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outlined"
                      startIcon={<FilterListIcon />}
                      onClick={() => setShowFilters(true)}
                      sx={{ mr: 1 }}
                    >
                      Filters
                      {Object.values(filters).flat().filter(Boolean).length > 0 && (
                        <Box className={styles.filterBadge}>
                          {Object.values(filters).flat().filter(Boolean).length}
                        </Box>
                      )}
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => setShowCreateModal(true)}
                    >
                      New Project
                    </Button>
                  </>
                )}
              </Box>
            </Grid>
          </Grid>
        </Box>

        <Grid container spacing={4}>
          <Grid item xs={12} md={8}>
            <ProjectList
              projects={filteredProjects}
              selectedProjects={selectedProjects}
              onSelect={handleProjectSelect}
              onToggleFavorite={toggleFavorite}
              loading={loading}
              error={error}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <ProjectStats
              total={statistics.total}
              byType={statistics.byType}
              byGenre={statistics.byGenre}
              totalWordCount={statistics.totalWordCount}
              averageProgress={statistics.averageProgress}
              selectedCount={selectedProjects.size}
            />
          </Grid>
        </Grid>

        <Drawer
          anchor="right"
          open={showFilters}
          onClose={() => setShowFilters(false)}
          PaperProps={{
            sx: { width: { xs: '100%', sm: 400 } },
          }}
        >
          <ProjectFilters
            filters={filters}
            availableGenres={Object.keys(statistics.byGenre)}
            onFilterChange={setFilters}
            onClear={() =>
              setFilters({
                sortBy: 'lastModified',
                sortDirection: 'desc',
                search: '',
                favoritesOnly: false,
                status: [],
                type: [],
                genre: [],
                dateRange: null,
                tags: [],
              })
            }
          />
        </Drawer>

        <NewProjectModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateProject}
        />

        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        >
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </ErrorBoundary>
  );
};
