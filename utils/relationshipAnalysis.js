"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeRelationships = void 0;
const analyzeRelationships = (analysis) => {
    const feedback = [];
    // Example checks for feedback
    analysis.characters.forEach((character) => {
        const relatedCharacters = analysis.relationships[character.id] || [];
        if (relatedCharacters.length < 1) {
            feedback.push(`${character.name} has no relationships defined.`);
        }
    });
    // Additional checks can be added here
    return feedback;
};
exports.analyzeRelationships = analyzeRelationships;
