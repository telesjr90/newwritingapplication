"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeFeedback = analyzeFeedback;
const language_1 = require("@google-cloud/language");
const errors_1 = require("./errors");
async function analyzeFeedback(text) {
    try {
        const client = new language_1.LanguageServiceClient();
        const document = {
            content: text,
            type: 'PLAIN_TEXT',
        };
        const [sentimentResult] = await client.analyzeSentiment({ document });
        const [entityResult] = await client.analyzeEntities({ document });
        if (!sentimentResult.documentSentiment || !entityResult.entities) {
            throw new errors_1.FeedbackAnalysisError('Invalid analysis results');
        }
        const result = {
            sentimentScore: sentimentResult.documentSentiment.score ?? 0,
            sentimentMagnitude: sentimentResult.documentSentiment.magnitude ?? 0,
            entities: entityResult.entities.map(entity => ({
                name: entity.name ?? '',
                type: entity.type ?? 'UNKNOWN',
                salience: entity.salience ?? 0
            }))
        };
        return result;
    }
    catch (error) {
        if (error instanceof Error) {
            throw new errors_1.FeedbackAnalysisError(`Analysis error: ${error.message}`);
        }
        throw new errors_1.FeedbackAnalysisError('Unknown analysis error');
    }
}
