export interface AnalyticsEvent {
  name: string;
  category: string;
  timestamp: number;
  data?: Record<string, any>;
}

export interface AnalyticsMetrics {
  pageViews: number;
  interactions: number;
  errors: number;
  events: AnalyticsEvent[];
  sessions: number;
  sessionDuration: number;
}
