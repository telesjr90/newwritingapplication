import FilterListIcon from '@mui/icons-material/FilterList';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Divider,
  IconButton,
  Typography,
  useTheme,
} from '@mui/material';
import { format } from 'date-fns';
import React, { useState } from 'react';
import { ActivityFilters } from './components/ActivityFilters';
import { ActivityItem } from './components/ActivityItem';
import { useActivityData } from './hooks/useActivityData';
import type { Activity, ActivityFilter, RecentActivityCardProps } from './types/activity';

const initialFilter: ActivityFilter = {
  types: [],
  dateRange: null,
  users: [],
  projects: [],
  search: '',
};

export const RecentActivityCard: React.FC<RecentActivityCardProps> = ({
  activities,
  onFilterChange,
  filter = initialFilter,
  maxItems = 10,
  groupBy = 'date',
  showUserAvatars = true,
  expandedByDefault = false,
}) => {
  const theme = useTheme();
  const [showFilters, setShowFilters] = useState(expandedByDefault);

  const { groupedActivities, totalCount } = useActivityData(activities, filter, groupBy, maxItems);

  // Get unique users and projects for filters
  const availableUsers = React.useMemo(() => {
    const userMap = new Map();
    activities.forEach(activity => {
      if (!userMap.has(activity.user.id)) {
        userMap.set(activity.user.id, activity.user);
      }
    });
    return Array.from(userMap.values());
  }, [activities]);

  const availableProjects = React.useMemo(() => {
    const projectMap = new Map();
    activities.forEach(activity => {
      if (!projectMap.has(activity.projectId)) {
        projectMap.set(activity.projectId, {
          id: activity.projectId,
          title: activity.projectTitle,
        });
      }
    });
    return Array.from(projectMap.values());
  }, [activities]);

  const handleFilterChange = (newFilter: Partial<ActivityFilter>) => {
    onFilterChange?.({
      ...filter,
      ...newFilter,
    });
  };

  const renderGroupHeader = (key: string, activities: Activity[]) => {
    switch (groupBy) {
      case 'date':
        return format(new Date(key), 'MMMM d, yyyy');
      case 'type':
        return `${key.charAt(0).toUpperCase() + key.slice(1)} Activities`;
      case 'project':
        return activities[0]?.projectTitle || 'Unknown Project';
      default:
        return key;
    }
  };

  return (
    <Card>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6">Recent Activity</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
              {totalCount} activities
            </Typography>
          </Box>
        }
        action={
          <IconButton
            onClick={() => setShowFilters(!showFilters)}
            sx={{
              transform: showFilters ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.2s',
            }}
          >
            <FilterListIcon />
          </IconButton>
        }
      />

      {showFilters && (
        <>
          <Divider />
          <CardContent>
            <ActivityFilters
              filter={filter}
              onFilterChange={handleFilterChange}
              availableUsers={availableUsers}
              availableProjects={availableProjects}
            />
          </CardContent>
        </>
      )}

      <Divider />

      <CardContent
        sx={{
          maxHeight: 600,
          overflow: 'auto',
          '&::-webkit-scrollbar': {
            width: 8,
          },
          '&::-webkit-scrollbar-track': {
            background: theme.palette.background.default,
          },
          '&::-webkit-scrollbar-thumb': {
            background: theme.palette.divider,
            borderRadius: 4,
          },
        }}
      >
        {Object.entries(groupedActivities).map(([key, activities]) => (
          <Box key={key} sx={{ mb: 3, '&:last-child': { mb: 0 } }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, px: 2 }}>
              {renderGroupHeader(key, activities)}
            </Typography>
            {activities.map(activity => (
              <ActivityItem key={activity.id} activity={activity} showAvatar={showUserAvatars} />
            ))}
          </Box>
        ))}

        {Object.keys(groupedActivities).length === 0 && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              py: 4,
            }}
          >
            <Typography color="text.secondary">No activities match the current filters</Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};
