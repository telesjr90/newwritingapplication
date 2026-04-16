// Core types
export * from './integration/core';
export * from './logging/core';
export * from './performance/metrics';
export * from './worker/core';

// Type augmentations
export * from './global';

// Utility types
export * from './test-utils';

// Generic Types
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type AsyncResult<T> = Promise<Result<T>>;

// API Types
export interface Result<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ApiResponse<T = unknown> {
  data: T;
  status: number;
  message: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  pageSize: number;
}

// Error Types
export interface AppError extends Error {
  code: string;
  details?: Record<string, unknown>;
}

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type RecursivePartial<T> = {
  [P in keyof T]?: T[P] extends (infer U)[]
    ? RecursivePartial<U>[]
    : T[P] extends object
    ? RecursivePartial<T[P]>
    : T[P];
};

// Function Types
export type AsyncFunction<T = void> = () => Promise<T>;
export type ErrorHandler = (error: Error) => void;
export type ValueChangeHandler<T> = (value: T) => void;

// Component Types
export interface BaseProps {
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export interface WithLoadingProps extends BaseProps {
  loading?: boolean;
  error?: string | null;
}

// Event Types
export interface CustomEvent<T = unknown> {
  type: string;
  payload: T;
  timestamp: number;
}

// Cache Types
export interface CacheConfig {
  ttl: number;
  maxSize: number;
}

export interface CacheEntry<T> {
  value: T;
  timestamp: number;
}

// Analysis Types
export type {
  Act,
  AnalysisFeature,
  AnalysisHeaderProps,
  AnalysisPriority,
  AnalysisResult,
  AnalysisStage,
  AnalysisState,
  AnalysisTabConfig,
  AnalysisTabsProps,
  AnalysisType,
  ArcProgression,
  BasicAnalysis,
  CompleteAnalysis,
  DetailedAnalysis,
  RelationType,
  Scene,
  StageTimeouts,
  StyleAnalysis,
  StyleMetric,
  ThemeNode,
  ThemeOccurrence,
  UseCharacterAnalysisResult,
  UseStyleAnalysisResult,
  UseThemeAnalysisResult,
} from './analysis';

// API Types
export type {
  AnalysisRequest,
  AnalysisResponse,
  ApiConfig,
  ApiError,
  ContentSuggestion,
  Entity,
  ErrorHandlerContext,
  FeedbackResponse,
  QueryParams,
  RequestConfig,
  RequestHandler,
  SentimentAnalysis,
  TextAnalysisHandlerContext,
  UploadConfig,
  WebSocketConfig,
} from './api';

// Plot Types
export type { CharacterPlotConnection, PlotPoint } from './plot';

// Project Types
export type { Document, Project, ProjectData, ProjectFile, ProjectMetadata } from './project';

// Text Types
export type { TextAnalysis, TextProcessingOptions, TextValidationResult, WordCount } from './text';

// Timeline Types
export type { StoryTimeline, TimelineEvent } from './timeline';

// Validation Types
export type {
  Schema,
  ValidationDetail,
  ValidationError,
  ValidationOptions,
  ValidationResult,
} from './validation';

// Visualization Types
export type {
  AnimationConfig,
  CharacterInteractionData,
  CharacterMetric,
  CharacterMetricsProps,
  CharacterNetworkProps,
  CharacterTimelineProps,
  ChartDataPoint,
  ChartOptions,
  InteractionEvent,
  InteractionHandlers,
  MetricGroup,
  MetricsData,
  NetworkData,
  NetworkLink,
  NetworkNode,
  ThemeFrequencyData,
  TimelineChartData,
  TimelineData,
  TimelineDataset,
  TransitionConfig,
  UpdateHandlers,
  VisualizationDimensions,
  VisualizationTheme,
  VisualizationUpdate,
} from './visualization';

// Worker Types
export type {
  AnalysisChunk,
  ProcessingResult,
  StreamProcessorOptions,
  WorkerAnalysisResult,
  WorkerError,
  WorkerHealth,
  WorkerMessage,
  WorkerMessageType,
  WorkerMetrics,
  WorkerOptions,
  WorkerResponse,
  WorkerStats,
  WorkerTask,
} from './worker';

// Writing Types
export type {
  DraftVersion,
  HighlightInfo,
  HighlightRule,
  LevelCriteria,
  Suggestion,
  WritingLevel,
  WritingMetrics,
  WritingState,
  WritingStats,
} from './writing';

// React Types
export type { FC, FCProps } from './react-types';

// Analysis Core Types
export type { AnalysisCategory, AnalysisSuggestion, BaseTextMetrics } from '@/analysis/engines/dramatica/core';

// Dramatica Types
export type {
  AnalysisMetrics,
  AnalysisOptions,
  AnalyzedCharacter,
  AnalyzedElement,
  AnalyzedRelationship,
  CentralityMetrics,
  CharacterDetectionError,
  CharacterDetectionResult,
  CharacterTrait,
  ClassificationOptions,
  ClassificationResult,
  ConfidenceLevel,
  DetectedCharacter,
  DramaticElement,
  DramaticaAnalysis,
  Interaction,
  KeyPhrase,
  Mention,
  NamedEntity,
  NetworkMetrics,
  RelationshipAnalysisError,
  RelationshipAnalysisResult,
  RelationshipGraph,
  RelationshipMetrics,
  RelationshipType,
  SentimentResult,
  ThematicElement,
  ThemeConnection,
} from './dramatica';

export interface LoadTestMetrics {
  responseTime: number;
  errorRate: number;
  throughput: number;
  resourceUtilization: {
    cpu: number;
    memory: number;
    network: number;
  };
}

