export interface ProjectFilters {
  status: 'all' | 'active' | 'completed' | 'archived';
  genre: string;
  sortBy: 'updatedAt' | 'createdAt' | 'title' | 'progress';
}
