import {
  Comment as CommentIcon,
  Add as CreateIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  ExpandMore as ExpandMoreIcon,
  GetApp as ExportIcon,
  Flag as MilestoneIcon,
  Share as ShareIcon,
  Update as UpdateIcon,
} from '@mui/icons-material';
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Collapse,
  IconButton,
  LinearProgress,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { format, formatDistanceToNow } from 'date-fns';
import React, { useState } from 'react';
import type { Activity, ActivityType } from '../types/activity';

interface ActivityItemProps {
  activity: Activity;
  showAvatar?: boolean;
  expanded?: boolean;
  onExpandChange?: (expanded: boolean) => void;
}

export const ActivityItem: React.FC<ActivityItemProps> = ({
  activity,
  showAvatar = true,
  expanded: controlledExpanded,
  onExpandChange,
}) => {
  const theme = useTheme();
  const [localExpanded, setLocalExpanded] = useState(false);
  const expanded = controlledExpanded ?? localExpanded;

  const handleExpandClick = (): void => {
    const newExpanded = !expanded;
    setLocalExpanded(newExpanded);
    onExpandChange?.(newExpanded);
  };

  const getActivityIcon = (type: ActivityType): React.ReactElement => {
    switch (type) {
      case 'create':
        return <CreateIcon fontSize="small" />;
      case 'update':
        return <UpdateIcon fontSize="small" />;
      case 'delete':
        return <DeleteIcon fontSize="small" />;
      case 'comment':
        return <CommentIcon fontSize="small" />;
      case 'share':
        return <ShareIcon fontSize="small" />;
      case 'export':
        return <ExportIcon fontSize="small" />;
      case 'milestone':
        return <MilestoneIcon fontSize="small" />;
      default:
        return <EditIcon fontSize="small" />;
    }
  };

  const getActivityColor = (type: ActivityType): string => {
    switch (type) {
      case 'create':
        return '#4caf50';
      case 'update':
        return '#2196f3';
      case 'delete':
        return '#f44336';
      case 'comment':
        return '#ff9800';
      case 'share':
        return '#9c27b0';
      case 'export':
        return '#795548';
      case 'milestone':
        return '#ffc107';
      default:
        return '#757575';
    }
  };

  const formatTimestamp = (date: Date): string => {
    const distance = formatDistanceToNow(date, { addSuffix: true });
    return distance.charAt(0).toUpperCase() + distance.slice(1);
  };

  return (
    <Card
      variant="outlined"
      sx={{
        mb: 1,
        borderColor: 'transparent',
        '&:hover': {
          borderColor: 'divider',
          bgcolor: theme.palette.action.hover,
        },
      }}
    >
      <CardContent sx={{ '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {showAvatar && (
            <Avatar
              src={activity.user.avatar}
              alt={activity.user.name}
              sx={{ width: 40, height: 40 }}
            />
          )}
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Typography variant="subtitle2" component="span">
                {activity.user.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" component="span">
                in
              </Typography>
              <Typography variant="subtitle2" color="primary" component="span">
                {activity.projectTitle}
              </Typography>
              <Tooltip title={format(activity.timestamp, 'PPpp')} placement="top">
                <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
                  {formatTimestamp(activity.timestamp)}
                </Typography>
              </Tooltip>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Chip
                icon={getActivityIcon(activity.type)}
                label={activity.type}
                size="small"
                sx={{
                  bgcolor: `${getActivityColor(activity.type)}20`,
                  color: getActivityColor(activity.type),
                  '& .MuiChip-icon': { color: 'inherit' },
                }}
              />
            </Box>

            <Typography variant="body2" color="text.secondary">
              {activity.description}
            </Typography>

            {activity.details && (
              <>
                <IconButton
                  size="small"
                  onClick={handleExpandClick}
                  sx={{
                    transform: expanded ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.2s',
                    mt: 1,
                  }}
                >
                  <ExpandMoreIcon />
                </IconButton>

                <Collapse in={expanded}>
                  <Box sx={{ mt: 2, pl: 2, borderLeft: `2px solid ${theme.palette.divider}` }}>
                    {activity.details.changes?.map((change, index) => (
                      <Typography key={index} variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Changed {change.field} from "{change.oldValue}" to "{change.newValue}"
                      </Typography>
                    ))}

                    {activity.type === 'milestone' && activity.details.milestone && (
                      <Box sx={{ mt: 2, mb: 2 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {activity.details.milestone.name}
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={activity.details.milestone.progress}
                          sx={{
                            height: 8,
                            borderRadius: 1,
                            bgcolor: `${getActivityColor(activity.type)}20`,
                            '& .MuiLinearProgress-bar': {
                              bgcolor: getActivityColor(activity.type),
                            },
                          }}
                        />
                      </Box>
                    )}

                    {activity.details.comments?.map((comment, index) => (
                      <Box key={index} sx={{ mt: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar
                            src={comment.user.avatar}
                            alt={comment.user.name}
                            sx={{ width: 24, height: 24 }}
                          />
                          <Typography variant="caption">{comment.user.name}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatTimestamp(comment.timestamp)}
                          </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ mt: 0.5, pl: 4 }}>
                          {comment.text}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Collapse>
              </>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};
