"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectCharacters = void 0;
const memoization_1 = require("./memoization");
// Improved name pattern matching
const namePatterns = {
    properName: /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g,
    titleName: /\b(?:Mr\.|Mrs\.|Ms\.|Dr\.|Prof\.)\s+[A-Z][a-z]+\b/g,
    relationshipName: /\b(?:father|mother|sister|brother|daughter|son)'s?\b/gi,
    nickName: /\b["'](.*?)["']/g
};
// Context words that help validate character detection
const contextualIndicators = {
    action: ['said', 'walked', 'felt', 'thought', 'decided'],
    description: ['tall', 'short', 'young', 'old', 'beautiful', 'handsome'],
    relationship: ['friend', 'enemy', 'ally', 'mentor', 'student']
};
exports.detectCharacters = (0, memoization_1.memoize)(async (text) => {
    const lines = text.split('\n');
    const detectedNames = new Map();
    // Process each line for context
    lines.forEach((line, lineNumber) => {
        // Check each pattern type
        Object.entries(namePatterns).forEach(([type, pattern]) => {
            const matches = line.matchAll(pattern);
            for (const match of matches) {
                const name = match[0].trim();
                const context = getContext(line, match.index);
                const confidence = calculateConfidence(name, context, type);
                if (confidence > 0.5) { // Confidence threshold
                    if (!detectedNames.has(name)) {
                        detectedNames.set(name, {
                            name,
                            occurrences: [],
                            possibleTraits: [],
                            relationships: []
                        });
                    }
                    detectedNames.get(name).occurrences.push({
                        confidence,
                        context,
                        lineNumber
                    });
                }
            }
        });
    });
    // Extract traits and relationships
    for (const character of detectedNames.values()) {
        character.possibleTraits = await extractTraits(character.occurrences);
        character.relationships = await extractRelationships(character, Array.from(detectedNames.values()));
    }
    return Array.from(detectedNames.values());
});
function getContext(line, index, windowSize = 50) {
    const start = Math.max(0, index - windowSize);
    const end = Math.min(line.length, index + windowSize);
    return line.slice(start, end);
}
function calculateConfidence(name, context, patternType) {
    let confidence = 0;
    // Base confidence from pattern type
    switch (patternType) {
        case 'properName':
            confidence = 0.6;
            break;
        case 'titleName':
            confidence = 0.8;
            break;
        case 'relationshipName':
            confidence = 0.7;
            break;
        case 'nickName':
            confidence = 0.5;
            break;
        default: confidence = 0.4;
    }
    // Adjust based on contextual indicators
    Object.entries(contextualIndicators).forEach(([type, words]) => {
        words.forEach(word => {
            if (context.toLowerCase().includes(word.toLowerCase())) {
                confidence += 0.1;
            }
        });
    });
    return Math.min(confidence, 1);
}
// Additional helper functions would go here... 
