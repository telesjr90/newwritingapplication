"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeDramaticaFeedback = void 0;
const validation_1 = require("./validation");
const analyzeDramaticaFeedback = (narrativeText) => {
    (0, validation_1.validateInputOrThrow)(narrativeText, 'narrativeText', 'narrative text');
    const feedback = {
        overallStory: '',
        mainCharacter: '',
        impactCharacter: '',
        subjectiveStory: ''
    };
    // Example logic for analyzing the narrative based on Dramatica principles
    if (narrativeText.includes('conflict')) {
        feedback.overallStory = 'The overall story has a clear conflict.';
    }
    else {
        feedback.overallStory = 'Consider introducing a central conflict to enhance the narrative.';
    }
    if (narrativeText.includes('growth')) {
        feedback.mainCharacter = 'The main character shows growth throughout the story.';
    }
    else {
        feedback.mainCharacter = 'Consider adding character development for the main character.';
    }
    if (narrativeText.includes('support')) {
        feedback.impactCharacter = 'The impact character effectively supports the main character.';
    }
    else {
        feedback.impactCharacter = 'Consider defining the role of the impact character more clearly.';
    }
    if (narrativeText.includes('resolution')) {
        feedback.subjectiveStory = 'The subjective story has a satisfying resolution.';
    }
    else {
        feedback.subjectiveStory = 'Consider providing a resolution to the subjective story.';
    }
    return feedback;
};
exports.analyzeDramaticaFeedback = analyzeDramaticaFeedback;
