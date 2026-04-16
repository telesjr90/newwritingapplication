"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const dialogflowInteraction_1 = require("./dialogflowInteraction");
describe('Dialogflow Interaction', () => {
    it('should return a response for a given input', async () => {
        const inputText = 'What is the main theme of my story?';
        const response = await (0, dialogflowInteraction_1.detectIntentTexts)(inputText);
        expect(response).toBeDefined(); // Check that a response is returned
        expect(typeof response).toBe('string'); // Ensure the response is a string
    });
});
