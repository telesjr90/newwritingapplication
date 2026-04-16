import type { DetectedCharacter, CharacterTrait, Relationship } from '@/utils/types/worker';
import { memoize } from '@/utils/memoization';

interface DetectionResult {
    confidence: number;
    context: string;
    lineNumber: number;
}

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

export const detectCharacters = memoize(async (text: string): Promise<DetectedCharacter[]> => {
    const lines = text.split('\n');
    const detectedNames = new Map<string, DetectedCharacter>();

    // Process each line for context
    lines.forEach((line, lineNumber) => {
        // Check each pattern type
        Object.entries(namePatterns).forEach(([type, pattern]) => {
            const matches = line.matchAll(pattern);
            
            for (const match of matches) {
                const name = match[0].trim();
                const context = getContext(line, match.index!);
                const confidence = calculateConfidence(name, context, type);

                if (confidence > 0.5) { // Confidence threshold
                    if (!detectedNames.has(name)) {
                        detectedNames.set(name, {
                            name,
                            occurrences: [],
                            type: undefined
                        });
                    }

                    detectedNames.get(name)!.occurrences.push(context);
                }
            }
        });
    });

    return Array.from(detectedNames.values());
});

function getContext(line: string, index: number, windowSize: number = 50): string {
    const start = Math.max(0, index - windowSize);
    const end = Math.min(line.length, index + windowSize);
    return line.slice(start, end);
}

function calculateConfidence(name: string, context: string, patternType: string): number {
    let confidence = 0;

    // Base confidence from pattern type
    switch (patternType) {
        case 'properName': confidence = 0.6; break;
        case 'titleName': confidence = 0.8; break;
        case 'relationshipName': confidence = 0.7; break;
        case 'nickName': confidence = 0.5; break;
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
