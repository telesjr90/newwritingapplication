export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface ProjectFilter {
  status: 'all' | 'active' | 'completed' | 'archived';
  searchQuery: string;
  dateRange: DateRange | null;
  tags: string[];
}

export interface DashboardState {
  filters: ProjectFilter;
  isExporting: boolean;
  error: Error | null;
  previousStats: BaseStats | null;
}

export interface ExportOptions {
  format: 'csv' | 'json' | 'pdf';
  includeStats: boolean;
  includeProjects: boolean;
  includeActivity: boolean;
}

export interface DashboardStats extends BaseStats {
  periodComparison: {
    projectsGrowth: number;
    wordsGrowth: number;
    activityGrowth: number;
  };
}

// Extend the existing stats interface
interface BaseStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalWords: number;
}
