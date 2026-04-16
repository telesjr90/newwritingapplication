import type { CharacterTrait, TraitEvolution, DetectedCharacter } from '@/utils/types/character';
import { memoize } from '@/utils/memoization';

interface TraitMatch {
    trait: string;
    context: string;
    position: number;
    confidence: number;
}

interface TraitCategory {
    name: string;
    patterns: RegExp[];
    weight: number;
}

const traitCategories: Record<string, TraitCategory> = {
    personality: {
        name: 'Personality',
        patterns: [
            /(?:is|was|seems|appeared)\s+(brave|intelligent|kind|cruel|wise|foolish)/i,
            /(?:shows|displayed|exhibited)\s+(courage|wisdom|kindness|cruelty)/i,
            /(?:character|personality|nature)\s+(?:is|was)\s+(\w+)/i
        ],
        weight: 1.2
    },
    physical: {
        name: 'Physical',
        patterns: [
            /(?:tall|short|slim|stout|young|old|beautiful|ugly)/i,
            /(?:hair|eyes|face|body|skin)\s+(?:is|was)\s+(\w+)/i,
            /(?:looks|appeared|seemed)\s+(\w+)/i
        ],
        weight: 1.0
    },
    behavioral: {
        name: 'Behavioral',
        patterns: [
            /(?:always|usually|often|never)\s+(\w+s)/i,
            /(?:tendency|habit|custom)\s+(?:to|of)\s+(\w+)/i,
            /(?:known|famous|notorious)\s+(?:for|to)\s+(\w+)/i
        ],
        weight: 1.1
    }
};

export const extractTraits = memoize(async (
    character: DetectedCharacter,
    text: string
): Promise<CharacterTrait[]> => {
    const traits: Map<string, TraitEvolution> = new Map();
    const paragraphs = text.split('\n\n');
    
    // Process each paragraph to track trait evolution
    paragraphs.forEach((paragraph, index) => {
        const position = index / paragraphs.length;
        const matches = findTraitMatches(paragraph, character.name);
        
        matches.forEach(match => {
            const existingTrait = traits.get(match.trait);
            
            if (existingTrait) {
                existingTrait.evolution.push({
                    position,
                    value: calculateTraitValue(match),
                    context: match.context
                });
            } else {
                traits.set(match.trait, {
                    name: match.trait,
                    category: determineCategory(match),
                    initialValue: calculateTraitValue(match),
                    evolution: [{
                        position,
                        value: calculateTraitValue(match),
                        context: match.context
                    }]
                });
            }
        });
    });

    // Process and normalize traits
    return processTraits(Array.from(traits.values()));
});

function findTraitMatches(text: string, characterName: string): TraitMatch[] {
    const matches: TraitMatch[] = [];
    
    Object.entries(traitCategories).forEach(([category, { patterns, weight }]) => {
        patterns.forEach(pattern => {
            // Look for traits in proximity to character name
            const nameIndex = text.indexOf(characterName);
            if (nameIndex === -1) {return;}
            
            const contextWindow = text.slice(
                Math.max(0, nameIndex - 100),
                Math.min(text.length, nameIndex + 100)
            );
            
            const traitMatches = contextWindow.matchAll(pattern);
            for (const match of traitMatches) {
                matches.push({
                    trait: match[1].toLowerCase(),
                    context: match[0],
                    position: nameIndex,
                    confidence: calculateConfidence(match[0], weight)
                });
            }
        });
    });
    
    return matches;
}

function calculateTraitValue(match: TraitMatch): number {
    // Convert trait confidence to a 1-5 scale
    return Math.max(1, Math.min(5, Math.round(match.confidence * 5)));
}

function determineCategory(match: TraitMatch): string {
    for (const [category, { patterns }] of Object.entries(traitCategories)) {
        if (patterns.some(pattern => pattern.test(match.context))) {
            return category;
        }
    }
    return 'other';
}

function calculateConfidence(context: string, categoryWeight: number): number {
    let confidence = categoryWeight;
    
    // Adjust confidence based on context clarity
    if (context.includes('seems') || context.includes('appears')) {
        confidence *= 0.8;
    }
    if (context.includes('definitely') || context.includes('clearly')) {
        confidence *= 1.2;
    }
    
    return Math.min(1, confidence);
}

function processTraits(traits: TraitEvolution[]): CharacterTrait[] {
    return traits
        .filter(trait => trait.evolution.length > 0)
        .map(trait => ({
            name: trait.name,
            category: trait.category,
            initialValue: trait.initialValue,
            finalValue: calculateFinalValue(trait.evolution),
            confidence: calculateTraitConfidence(trait.evolution)
        }))
        .sort((a, b) => b.confidence - a.confidence);
}

function calculateFinalValue(evolution: Array<{ value: number }>): number {
    const recentValues = evolution.slice(-3);
    return Math.round(
        recentValues.reduce((sum, { value }) => sum + value, 0) / recentValues.length
    );
}

function calculateTraitConfidence(evolution: Array<{ value: number }>): number {
    const consistency = calculateConsistency(evolution);
    const frequency = evolution.length / 10; // Normalize by expected minimum occurrences
    return Math.min(1, (consistency + frequency) / 2);
}

function calculateConsistency(evolution: Array<{ value: number }>): number {
    if (evolution.length < 2) {return 1;}
    
    const values = evolution.map(e => e.value);
    const variance = values.reduce((sum, value) => {
        const diff = value - values[0];
        return sum + (diff * diff);
    }, 0) / values.length;
    
    return 1 / (1 + Math.sqrt(variance));
} 
