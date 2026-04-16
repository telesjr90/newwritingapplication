import { z } from 'zod';
import { DramaticaAnalysis } from '../../types/dramatica';

export const WebSocketMessageSchema = z.object({
  type: z.enum([
    'ANALYSIS_REQUEST',
    'ANALYSIS_PROGRESS',
    'ANALYSIS_COMPLETE',
    'ANALYSIS_ERROR',
  ]),
  payload: z.any(),
  timestamp: z.number(),
  id: z.string().uuid(),
});

export type WebSocketMessage<T = unknown> = z.infer<
  typeof WebSocketMessageSchema
> & {
  payload: T;
};

export interface AnalysisRequestPayload {
  text: string;
  options?: {
    maxTokens?: number;
    temperature?: number;
  };
}

export interface AnalysisProgressPayload {
  progress: number;
  stage: string;
  details?: string;
}

export type AnalysisCompletePayload = DramaticaAnalysis;

export interface AnalysisErrorPayload {
  code: string;
  message: string;
  details?: unknown;
}

export const MessageQueue = z.array(WebSocketMessageSchema);

export interface QueuedMessage<T = unknown> extends WebSocketMessage<T> {
  retryCount: number;
  lastAttempt?: number;
}

export interface MessageQueueStats {
  totalMessages: number;
  oldestMessage?: number;
  byType: Record<string, number>;
}
