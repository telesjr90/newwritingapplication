"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processDialogflow = processDialogflow;
const dialogflow_1 = require("@google-cloud/dialogflow");
const errors_1 = require("./errors");
async function processDialogflow(text) {
    try {
        const client = new dialogflow_1.SessionsClient();
        const sessionPath = client.projectAgentSessionPath(process.env.DIALOGFLOW_PROJECT_ID || '', 'user-session-id');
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
            throw new errors_1.DialogflowError('No query result returned');
        }
        return {
            fulfillmentText: response.queryResult.fulfillmentText || '',
            intent: response.queryResult.intent?.displayName,
            confidence: response.queryResult.intentDetectionConfidence || 0
        };
    }
    catch (error) {
        if (error instanceof Error) {
            throw new errors_1.DialogflowError(`Dialogflow error: ${error.message}`);
        }
        throw new errors_1.DialogflowError('Unknown Dialogflow error');
    }
}
