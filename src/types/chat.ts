import type { AnalysisResult } from '@/types/analysis';

export type MessageType = 
    | 'text'
    | 'analysis'
    | 'confirmation'
    | 'error'
    | 'suggestion';

export interface ChatMessage {
    id: string;
    type: MessageType;
    content: string | AnalysisResult;
    timestamp: Date;
    sender: 'user' | 'system';
    status: 'pending' | 'sent' | 'error';
    metadata?: {
        requiresConfirmation?: boolean;
        suggestions?: string[];
        relatedEntities?: string[];
    };
} 