import { LanguageServiceClient } from '@google-cloud/language';
import { FeedbackAnalysisError } from '@/utils/errors';

export interface FeedbackResponse {
    sentimentScore: number;
    sentimentMagnitude: number;
    entities: Array<{
        name: string;
        type: string;
        salience: number;
    }>;
}

export async function analyzeFeedback(text: string): Promise<FeedbackResponse> {
    try {
        const client = new LanguageServiceClient();
        const document = {
            content: text,
            type: 'PLAIN_TEXT' as const,
        };

        const [sentimentResult] = await client.analyzeSentiment({ document });
        const [entityResult] = await client.analyzeEntities({ document });

        if (!sentimentResult.documentSentiment || !entityResult.entities) {
            throw new FeedbackAnalysisError('Invalid analysis results');
        }

        const result: FeedbackResponse = {
            sentimentScore: sentimentResult.documentSentiment.score ?? 0,
            sentimentMagnitude: sentimentResult.documentSentiment.magnitude ?? 0,
            entities: entityResult.entities.map(entity => ({
                name: entity.name ?? '',
                type: entity.type ?? 'UNKNOWN',
                salience: entity.salience ?? 0
            }))
        };

        return result;
    } catch (error) {
        if (error instanceof Error) {
            throw new FeedbackAnalysisError(`Analysis error: ${error.message}`);
        }
        throw new FeedbackAnalysisError('Unknown analysis error');
    }
} 