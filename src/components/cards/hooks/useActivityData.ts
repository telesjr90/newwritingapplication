import { format, isWithinInterval, startOfDay } from 'date-fns';
import { useMemo } from 'react';
import type { Activity, ActivityFilter } from '../types/activity';

export const useActivityData = (
  activities: Activity[],
  filter: ActivityFilter | undefined,
  groupBy: 'date' | 'type' | 'project' = 'date',
  maxItems?: number
) => {
  const filteredActivities = useMemo(() => {
    if (!filter) {
      return activities;
    }

    return activities.filter(activity => {
      // Filter by type
      if (filter.types.length > 0 && !filter.types.includes(activity.type)) {
        return false;
      }

      // Filter by date range
      if (filter.dateRange) {
        const activityDate = startOfDay(activity.timestamp);
        if (
          !isWithinInterval(activityDate, {
            start: startOfDay(filter.dateRange.start),
            end: startOfDay(filter.dateRange.end),
          })
        ) {
          return false;
        }
      }

      // Filter by users
      if (filter.users.length > 0 && !filter.users.includes(activity.user.id)) {
        return false;
      }

      // Filter by projects
      if (filter.projects.length > 0 && !filter.projects.includes(activity.projectId)) {
        return false;
      }

      // Filter by search
      if (filter.search) {
        const searchLower = filter.search.toLowerCase();
        return (
          activity.projectTitle.toLowerCase().includes(searchLower) ||
          activity.description.toLowerCase().includes(searchLower) ||
          activity.user.name.toLowerCase().includes(searchLower)
        );
      }

      return true;
    });
  }, [activities, filter]);

  const groupedActivities = useMemo(() => {
    let grouped: { [key: string]: Activity[] } = {};

    const limitedActivities = maxItems ? filteredActivities.slice(0, maxItems) : filteredActivities;

    switch (groupBy) {
      case 'date':
        grouped = limitedActivities.reduce((acc, activity) => {
          const dateKey = format(activity.timestamp, 'yyyy-MM-dd');
          if (!acc[dateKey]) {
            acc[dateKey] = [];
          }
          acc[dateKey].push(activity);
          return acc;
        }, {} as { [key: string]: Activity[] });
        break;

      case 'type':
        grouped = limitedActivities.reduce((acc, activity) => {
          if (!acc[activity.type]) {
            acc[activity.type] = [];
          }
          acc[activity.type].push(activity);
          return acc;
        }, {} as { [key: string]: Activity[] });
        break;

      case 'project':
        grouped = limitedActivities.reduce((acc, activity) => {
          if (!acc[activity.projectId]) {
            acc[activity.projectId] = [];
          }
          acc[activity.projectId].push(activity);
          return acc;
        }, {} as { [key: string]: Activity[] });
        break;
    }

    // Sort activities within each group by timestamp
    Object.keys(grouped).forEach(key => {
      grouped[key].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    });

    return grouped;
  }, [filteredActivities, groupBy, maxItems]);

  return {
    filteredActivities,
    groupedActivities,
    totalCount: filteredActivities.length,
  };
};
