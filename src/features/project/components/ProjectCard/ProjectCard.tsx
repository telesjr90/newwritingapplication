import { Project } from '@/features/project/types';
import {
  Archive as ArchiveIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Group as GroupIcon,
  MoreVert as MoreVertIcon,
  Share as ShareIcon,
  StarBorder as StarBorderIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Grid,
  IconButton,
  LinearProgress,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import React, { useState } from 'react';
import { Draggable } from 'react-beautiful-dnd';
import { Line } from 'react-chartjs-2';
import styles from './ProjectCard.module.scss';

interface ProjectCardProps {
  project: Project;
  index: number;
  onEdit?: (project: Project) => void;
  onDelete?: (project: Project) => void;
  onShare?: (project: Project) => void;
  onArchive?: (project: Project) => void;
  onToggleFavorite?: (project: Project) => void;
  onSelect?: (project: Project) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index,
  onEdit,
  onDelete,
  onShare,
  onArchive,
  onToggleFavorite,
  onSelect,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [contextMenuAnchor, setContextMenuAnchor] = useState<{
    mouseX: number;
    mouseY: number;
  } | null>(null);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setMenuAnchor(event.currentTarget);
  };

  const handleContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    setContextMenuAnchor({
      mouseX: event.clientX,
      mouseY: event.clientY,
    });
  };

  const handleClose = () => {
    setMenuAnchor(null);
    setContextMenuAnchor(null);
  };

  const handleAction = (action: (project: Project) => void) => {
    action(project);
    handleClose();
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 75) {
      return 'success';
    }
    if (progress >= 50) {
      return 'info';
    }
    if (progress >= 25) {
      return 'warning';
    }
    return 'error';
  };

  const chartData = {
    labels: project.progressHistory?.map(h => new Date(h.date).toLocaleDateString()) || [],
    datasets: [
      {
        label: 'Progress',
        data: project.progressHistory?.map(h => h.progress) || [],
        fill: false,
        borderColor: theme.palette.primary.main,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      x: {
        display: false,
      },
      y: {
        display: false,
        min: 0,
        max: 100,
      },
    },
  };

  return (
    <Draggable draggableId={project.id} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={styles.card}
          onClick={() => onSelect?.(project)}
          onContextMenu={handleContextMenu}
          elevation={snapshot.isDragging ? 8 : 1}
        >
          <CardHeader
            action={
              <Box className={styles.actions}>
                <IconButton
                  size="small"
                  onClick={e => {
                    e.stopPropagation();
                    onToggleFavorite?.(project);
                  }}
                >
                  {project.isFavorite ? <StarIcon color="warning" /> : <StarBorderIcon />}
                </IconButton>
                <IconButton size="small" onClick={handleMenuClick}>
                  <MoreVertIcon />
                </IconButton>
              </Box>
            }
            title={
              <Typography variant="h6" className={styles.title}>
                {project.title}
              </Typography>
            }
            subheader={
              <Box className={styles.metadata}>
                <Typography variant="caption" color="text.secondary">
                  Last modified: {new Date(project.lastModified).toLocaleDateString()}
                </Typography>
                {project.collaborators && (
                  <Tooltip
                    title={
                      <Box>
                        {project.collaborators.map(c => (
                          <Typography key={c.id} variant="caption">
                            {c.name}
                          </Typography>
                        ))}
                      </Box>
                    }
                  >
                    <Chip
                      icon={<GroupIcon />}
                      size="small"
                      label={`${project.collaborators.length} collaborators`}
                      className={styles.chip}
                    />
                  </Tooltip>
                )}
              </Box>
            }
          />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Box className={styles.progress}>
                  <Box className={styles.progressHeader}>
                    <Typography variant="body2">Progress</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {project.progress}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={project.progress}
                    color={getProgressColor(project.progress)}
                  />
                </Box>
              </Grid>
              {!isMobile && (
                <Grid item xs={12}>
                  <Box className={styles.chart}>
                    <Line data={chartData} options={chartOptions} height={50} />
                  </Box>
                </Grid>
              )}
              <Grid item xs={12}>
                <Box className={styles.stats}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Words
                    </Typography>
                    <Typography variant="body2">{project.wordCount}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Chapters
                    </Typography>
                    <Typography variant="body2">{project.chapterCount}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Characters
                    </Typography>
                    <Typography variant="body2">{project.characterCount}</Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </CardContent>

          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={handleClose}
            onClick={e => e.stopPropagation()}
          >
            <MenuItem onClick={() => handleAction(onEdit!)}>
              <EditIcon className={styles.menuIcon} /> Edit
            </MenuItem>
            <MenuItem onClick={() => handleAction(onShare!)}>
              <ShareIcon className={styles.menuIcon} /> Share
            </MenuItem>
            <MenuItem onClick={() => handleAction(onArchive!)}>
              <ArchiveIcon className={styles.menuIcon} /> Archive
            </MenuItem>
            <MenuItem onClick={() => handleAction(onDelete!)} className={styles.deleteMenuItem}>
              <DeleteIcon className={styles.menuIcon} /> Delete
            </MenuItem>
          </Menu>

          <Menu
            open={Boolean(contextMenuAnchor)}
            onClose={handleClose}
            anchorReference="anchorPosition"
            anchorPosition={
              contextMenuAnchor
                ? { top: contextMenuAnchor.mouseY, left: contextMenuAnchor.mouseX }
                : undefined
            }
            onClick={e => e.stopPropagation()}
          >
            <MenuItem onClick={() => handleAction(onEdit!)}>
              <EditIcon className={styles.menuIcon} /> Edit
            </MenuItem>
            <MenuItem onClick={() => handleAction(onShare!)}>
              <ShareIcon className={styles.menuIcon} /> Share
            </MenuItem>
            <MenuItem onClick={() => handleAction(onArchive!)}>
              <ArchiveIcon className={styles.menuIcon} /> Archive
            </MenuItem>
            <MenuItem onClick={() => handleAction(onDelete!)} className={styles.deleteMenuItem}>
              <DeleteIcon className={styles.menuIcon} /> Delete
            </MenuItem>
          </Menu>
        </Card>
      )}
    </Draggable>
  );
};
