import type { User } from '@/types/user';

export type ActivityType =
  | 'create'
  | 'update'
  | 'delete'
  | 'comment'
  | 'share'
  | 'export'
  | 'milestone';

export interface ActivityDetails {
  wordCount?: number;
  characterCount?: number;
  changes?: {
    added: number;
    removed: number;
  };
  milestone?: {
    name: string;
    progress: number;
  };
  comments?: {
    id: string;
    content: string;
    user: User;
    timestamp: Date;
  }[];
}

export interface Activity {
  id: string;
  type: ActivityType;
  timestamp: Date;
  user: User;
  projectId: string;
  projectTitle: string;
  description: string;
  details?: {
    changes?: Array<{
      field: string;
      oldValue: string;
      newValue: string;
    }>;
    comments?: Array<{
      text: string;
      timestamp: Date;
      user: User;
    }>;
    metadata?: Record<string, unknown>;
  };
}

export interface ActivityGroup {
  date: Date;
  activities: Activity[];
}

export interface ActivityFilter {
  types: ActivityType[];
  dateRange: { start: Date; end: Date } | null;
  users: string[];
  projects: string[];
  search: string;
}

export interface RecentActivityCardProps {
  activities: Activity[];
  onFilterChange?: (filter: ActivityFilter) => void;
  filter?: ActivityFilter;
  maxItems?: number;
  groupBy?: 'date' | 'type' | 'project';
  showUserAvatars?: boolean;
  expandedByDefault?: boolean;
}

export interface ActivityItemProps {
  activity: Activity;
  showAvatar?: boolean;
  expanded?: boolean;
  onExpandChange?: (expanded: boolean) => void;
}
