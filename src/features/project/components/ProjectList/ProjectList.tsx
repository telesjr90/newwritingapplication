import { Project, SortField } from '@/features/project/types';
import { DragIndicator, Star, StarBorder } from '@mui/icons-material';
import {
  Box,
  Card,
  CardContent,
  Checkbox,
  FormControl,
  IconButton,
  InputLabel,
  LinearProgress,
  ListItem,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import clsx from 'clsx';
import React, { useCallback } from 'react';
import {
  DragDropContext,
  Draggable,
  DraggableProvided,
  Droppable,
  DroppableProvided,
  DropResult,
} from 'react-beautiful-dnd';
import { AutoSizer, ListRowProps, List as VirtualList } from 'react-virtualized';
import styles from './ProjectList.module.scss';

interface ProjectListProps {
  projects: Project[];
  selectedProjects: Set<string>;
  onSelect: (project: Project, isMultiSelect: boolean) => void;
  onToggleFavorite: (projectId: string) => void;
  onReorder?: (startIndex: number, endIndex: number) => void;
  onSort?: (field: SortField, order: 'asc' | 'desc') => void;
  onFilter?: (searchTerm: string) => void;
}

export const ProjectList: React.FC<ProjectListProps> = ({
  projects,
  selectedProjects,
  onSelect,
  onToggleFavorite,
  onReorder,
  onSort,
  onFilter,
}) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortField, setSortField] = React.useState<SortField>('lastModified');
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('desc');

  const handleSearchChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>): void => {
      const term = event.target.value;
      setSearchTerm(term);
      onFilter?.(term);
    },
    [onFilter]
  );

  const handleSortChange = useCallback(
    (event: React.ChangeEvent<{ value: unknown }>): void => {
      const field = event.target.value as SortField;
      setSortField(field);
      onSort?.(field, sortOrder);
    },
    [onSort, sortOrder]
  );

  const handleSortOrderChange = useCallback((): void => {
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newOrder);
    onSort?.(sortField, newOrder);
  }, [onSort, sortField, sortOrder]);

  const handleDragEnd = useCallback(
    (result: DropResult): void => {
      if (!result.destination || !onReorder) {
        return;
      }
      onReorder(result.source.index, result.destination.index);
    },
    [onReorder]
  );

  const renderProjectCard = useCallback(
    ({ index, style }: ListRowProps): React.ReactNode => {
      const project = projects[index];
      return (
        <Draggable key={project.id} draggableId={project.id} index={index}>
          {(provided: DraggableProvided) => (
            <ListItem
              ref={provided.innerRef}
              {...provided.draggableProps}
              style={{ ...style, ...provided.draggableProps.style }}
              className={clsx(styles['project-list__item'], {
                [styles['project-list__item--selected']]: selectedProjects.has(project.id),
              })}
            >
              <div {...provided.dragHandleProps} className={styles['project-list__drag-handle']}>
                <DragIndicator />
              </div>
              <Checkbox
                checked={selectedProjects.has(project.id)}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  e.stopPropagation();
                  onSelect(project, true);
                }}
                onClick={(e: React.MouseEvent) => e.stopPropagation()}
              />
              <Card
                className={styles['project-list__card']}
                onClick={() => onSelect(project, false)}
              >
                <CardContent className={styles['project-list__content']}>
                  <div className={styles['project-list__header']}>
                    <Typography variant="h6" className={styles['project-list__title']}>
                      {project.title}
                    </Typography>
                    <IconButton
                      className={styles['project-list__favorite-button']}
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                        onToggleFavorite(project.id);
                      }}
                      size="small"
                    >
                      {project.isFavorite ? <Star /> : <StarBorder />}
                    </IconButton>
                  </div>

                  <div className={styles['project-list__meta']}>
                    <Typography variant="body2" color="text.secondary">
                      Last modified: {new Date(project.updatedAt).toLocaleDateString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Type: {project.metadata.type}
                    </Typography>
                    {project.metadata.genre && (
                      <Typography variant="body2" color="text.secondary">
                        Genre: {project.metadata.genre}
                      </Typography>
                    )}
                  </div>

                  <div className={styles['project-list__progress']}>
                    <LinearProgress variant="determinate" value={project.progress} />
                  </div>

                  <div className={styles['project-list__stats']}>
                    <span>{project.wordCount} words</span>
                    {project.metadata.targetWordCount && (
                      <span>Target: {project.metadata.targetWordCount} words</span>
                    )}
                    <span>Status: {project.status || 'Draft'}</span>
                  </div>
                </CardContent>
              </Card>
            </ListItem>
          )}
        </Draggable>
      );
    },
    [onSelect, onToggleFavorite, projects, selectedProjects]
  );

  if (!projects.length) {
    return (
      <Box className={styles['project-list__empty-state']}>
        <Typography variant="body2" color="text.secondary">
          No projects found
        </Typography>
      </Box>
    );
  }

  return (
    <Box className={styles['project-list__container']}>
      <Box className={styles['project-list__controls']}>
        <TextField
          placeholder="Search projects..."
          value={searchTerm}
          onChange={handleSearchChange}
          variant="outlined"
          size="small"
          className={styles['project-list__search']}
        />
        <FormControl size="small" className={styles['project-list__sort']}>
          <InputLabel>Sort by</InputLabel>
          <Select value={sortField} onChange={handleSortChange}>
            <MenuItem value="name">Name</MenuItem>
            <MenuItem value="lastModified">Last Modified</MenuItem>
            <MenuItem value="wordCount">Word Count</MenuItem>
            <MenuItem value="progress">Progress</MenuItem>
            <MenuItem value="deadline">Deadline</MenuItem>
            <MenuItem value="createdAt">Created Date</MenuItem>
          </Select>
        </FormControl>
        <IconButton onClick={handleSortOrderChange}>{sortOrder === 'asc' ? '↑' : '↓'}</IconButton>
      </Box>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="project-list">
          {(provided: DroppableProvided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              style={{ height: 'calc(100vh - 200px)' }}
            >
              <AutoSizer>
                {({ width, height }: { width: number; height: number }) => (
                  <VirtualList
                    width={width}
                    height={height}
                    rowCount={projects.length}
                    rowHeight={150}
                    rowRenderer={renderProjectCard}
                  />
                )}
              </AutoSizer>
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </Box>
  );
};
