import { SessionsClient } from '@google-cloud/dialogflow';
import { DialogflowError } from '@/utils/errors';

interface DialogflowResponse {
    fulfillmentText: string;
    intent?: string;
    confidence?: number;
}

export async function processDialogflow(text: string): Promise<DialogflowResponse> {
    try {
        const client = new SessionsClient();
        const sessionPath = client.projectAgentSessionPath(
            process.env.DIALOGFLOW_PROJECT_ID || '',
            'user-session-id'
        );

        const request = {
            session: sessionPath,
            queryInput: {
                text: {
                    text,
                    languageCode: 'en-US',
                },
            },
        };

        const [response] = await client.detectIntent(request);
        
        if (!response.queryResult) {
            throw new DialogflowError('No query result returned');
        }

        return {
            fulfillmentText: response.queryResult.fulfillmentText || '',
            intent: response.queryResult.intent?.displayName,
            confidence: response.queryResult.intentDetectionConfidence || 0
        };
    } catch (error) {
        if (error instanceof Error) {
            throw new DialogflowError(`Dialogflow error: ${error.message}`);
        }
        throw new DialogflowError('Unknown Dialogflow error');
    }
} 