import {
  DefaultBodyType,
  PathParams,
  ResponseComposition,
  RestContext,
  RestRequest,
} from 'msw';
import { AnalysisResult } from '@/types/analysis';
import { Character } from '@/types/character';
import { TextMetrics } from '@/types/text-analysis';

export interface SentimentAnalysis {
  score: number;
  magnitude: number;
}

export interface Entity {
  name: string;
  type: string;
  salience: number;
  mentions: Array<{
    text: {
      content: string;
      beginOffset: number;
    };
    type: string;
    sentiment?: SentimentAnalysis;
  }>;
  dramaticaRole?: {
    archetype: string;
    function: string;
    throughline?: string;
  };
}

export interface FeedbackResponse {
  sentimentScore: number;
  sentimentMagnitude: number;
  entities: Array<{
    name: string;
    type: string;
  }>;
}

export interface ContentSuggestion {
  type: 'character' | 'plot' | 'theme';
  suggestion: string;
  relevance: number;
  context: string;
  source: string;
  dramaticaContext?: {
    throughline?: string;
    quadrant?: string;
    archetype?: string;
  };
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
  details?: any;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface QueryParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  filters?: Record<string, any>;
}

export interface ApiConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
}

export interface RequestConfig {
  params?: QueryParams;
  headers?: Record<string, string>;
  timeout?: number;
  signal?: AbortSignal;
}

export interface UploadConfig extends RequestConfig {
  onProgress?: (progress: number) => void;
  maxFileSize?: number;
  allowedTypes?: string[];
}

export interface WebSocketConfig {
  url: string;
  protocols?: string | string[];
  reconnect?: boolean;
  reconnectAttempts?: number;
  reconnectInterval?: number;
}

// Add MSW handler types
export type RequestHandler = (
  req: RestRequest<DefaultBodyType, PathParams>,
  res: ResponseComposition,
  ctx: RestContext
) => Promise<any>;

// Add request/response types for API handlers
export interface AnalysisRequest {
  text: string;
  options?: {
    includeCharacters?: boolean;
    includeThemes?: boolean;
    includeMetrics?: boolean;
    minConfidence?: number;
  };
}

export interface AnalysisResponse {
  success: boolean;
  data: {
    metrics?: TextMetrics;
    characters?: Character[];
    themes?: string[];
    analysis?: AnalysisResult;
  };
  error?: ApiError;
}

// Add handler-specific types
export interface TextAnalysisHandlerContext {
  req: RestRequest;
  res: ResponseComposition;
  ctx: RestContext;
  body: AnalysisRequest;
}

export interface ErrorHandlerContext {
  req: RestRequest;
  res: ResponseComposition;
  ctx: RestContext;
  error: ApiError;
}
