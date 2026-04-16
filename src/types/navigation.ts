export interface Step {
  id: string;
  title: string;
  description: string;
  progress: number;
  estimatedTime?: number;
  completed: boolean;
}

export interface UserInteraction {
  stepId: string;
  action: 'view' | 'start' | 'complete' | 'feedback';
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface FeedbackData {
  stepId: string;
  rating: number;
  comment?: string;
  userId: string;
  category: string;
}

export interface NavigationState {
  currentStep: string | null;
  steps: Record<string, Step>;
  history: string[];
  loading: boolean;
  error: string | null;
}

export type Page =
  | 'dashboard'
  | 'chapters'
  | 'plot-outline'
  | 'characters'
  | 'locations'
  | 'timeline'
  | 'analysis'
  | 'search'
  | 'export'
  | 'help'
  | 'editor'
  | 'settings';
