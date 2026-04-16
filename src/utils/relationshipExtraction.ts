import type { 
    Relationship, 
    DetectedCharacter,
    RelationshipType,
    RelationshipEvolution 
} from '@/utils/types/character';
import { memoize } from '@/utils/memoization';

interface RelationshipMatch {
    sourceCharacter: string;
    targetCharacter: string;
    type: RelationshipType;
    context: string;
    strength: number;
    position: number;
    confidence: number;
}

interface RelationshipPattern {
    type: RelationshipType;
    patterns: RegExp[];
    baseStrength: number;
    bidirectional: boolean;
}

const relationshipPatterns: RelationshipPattern[] = [
    {
        type: 'family',
        patterns: [
            /(?:father|mother|parent|son|daughter|sister|brother|uncle|aunt)/i,
            /(?:grandmother|grandfather|grandparent|grandson|granddaughter)/i,
            /(?:cousin|niece|nephew|in-law|relative|family)/i
        ],
        baseStrength: 0.8,
        bidirectional: true
    },
    {
        type: 'friend',
        patterns: [
            /(?:friend|companion|ally|confidant|partner)/i,
            /(?:close|best|trusted|loyal)\s+(?:friend|companion)/i,
            /(?:together|alongside|with)/i
        ],
        baseStrength: 0.6,
        bidirectional: true
    },
    {
        type: 'enemy',
        patterns: [
            /(?:enemy|rival|opponent|adversary|nemesis)/i,
            /(?:against|opposed|fought|battled|confronted)/i,
            /(?:hatred|animosity|conflict|tension)/i
        ],
        baseStrength: 0.7,
        bidirectional: true
    },
    {
        type: 'mentor',
        patterns: [
            /(?:mentor|teacher|guide|master|instructor)/i,
            /(?:taught|trained|guided|instructed|learned from)/i,
            /(?:student|apprentice|protégé|disciple)/i
        ],
        baseStrength: 0.75,
        bidirectional: false
    }
];

export const extractRelationships = memoize(async (
    characters: DetectedCharacter[],
    text: string
): Promise<Map<string, Relationship[]>> => {
    const relationships = new Map<string, Relationship[]>();
    const paragraphs = text.split('\n\n');
    
    // Initialize relationship map for each character
    characters.forEach(char => relationships.set(char.name, []));
    
    // Process each paragraph for relationships
    paragraphs.forEach((paragraph, index) => {
        const position = index / paragraphs.length;
        const matches = findRelationshipMatches(paragraph, characters);
        
        matches.forEach(match => {
            updateRelationships(relationships, match, position);
        });
    });
    
    // Post-process relationships for consistency
    return normalizeRelationships(relationships);
});

function findRelationshipMatches(
    text: string, 
    characters: DetectedCharacter[]
): RelationshipMatch[] {
    const matches: RelationshipMatch[] = [];
    
    // Find character name pairs within proximity
    characters.forEach(char1 => {
        const char1Indices = findAllIndices(text, char1.name);
        
        char1Indices.forEach(char1Index => {
            characters.forEach(char2 => {
                if (char1.name === char2.name) {return;}
                
                const char2Index = text.indexOf(char2.name, Math.max(0, char1Index - 100));
                if (char2Index === -1 || char2Index > char1Index + 100) {return;}
                
                // Extract context window
                const contextStart = Math.max(0, Math.min(char1Index, char2Index) - 50);
                const contextEnd = Math.min(text.length, Math.max(char1Index, char2Index) + 50);
                const context = text.slice(contextStart, contextEnd);
                
                // Check for relationship patterns
                relationshipPatterns.forEach(pattern => {
                    if (pattern.patterns.some(p => p.test(context))) {
                        matches.push({
                            sourceCharacter: char1.name,
                            targetCharacter: char2.name,
                            type: pattern.type,
                            context,
                            strength: calculateRelationshipStrength(context, pattern),
                            position: Math.min(char1Index, char2Index),
                            confidence: calculateRelationshipConfidence(context, pattern)
                        });
                    }
                });
            });
        });
    });
    
    return matches;
}

function updateRelationships(
    relationships: Map<string, Relationship[]>,
    match: RelationshipMatch,
    position: number
): void {
    const { sourceCharacter, targetCharacter, type, strength, confidence } = match;
    
    // Update or create relationship for source character
    updateCharacterRelationship(relationships, sourceCharacter, targetCharacter, {
        type,
        strength,
        evolution: [{ position, strength, context: match.context }],
        confidence
    });
    
    // Update bidirectional relationship if applicable
    const pattern = relationshipPatterns.find(p => p.type === type);
    if (pattern?.bidirectional) {
        updateCharacterRelationship(relationships, targetCharacter, sourceCharacter, {
            type,
            strength,
            evolution: [{ position, strength, context: match.context }],
            confidence
        });
    }
}

function updateCharacterRelationship(
    relationships: Map<string, Relationship[]>,
    source: string,
    target: string,
    newRelation: Partial<Relationship>
): void {
    const charRelations = relationships.get(source) || [];
    const existingRelation = charRelations.find(r => r.targetId === target);
    
    if (existingRelation) {
        // Merge evolution data
        existingRelation.evolution.push(...(newRelation.evolution || []));
        // Update strength and confidence based on new evidence
        existingRelation.strength = (existingRelation.strength + (newRelation.strength || 0)) / 2;
        existingRelation.confidence = Math.max(existingRelation.confidence, newRelation.confidence || 0);
    } else {
        charRelations.push({
            targetId: target,
            type: newRelation.type!,
            strength: newRelation.strength!,
            evolution: newRelation.evolution!,
            confidence: newRelation.confidence!
        });
    }
    
    relationships.set(source, charRelations);
}

function calculateRelationshipStrength(context: string, pattern: RelationshipPattern): number {
    let strength = pattern.baseStrength;
    
    // Adjust strength based on modifiers in context
    const intensifiers = ['very', 'close', 'strong', 'deep', 'trusted'];
    const diminishers = ['somewhat', 'distant', 'weak', 'uncertain'];
    
    intensifiers.forEach(word => {
        if (context.toLowerCase().includes(word)) {strength += 0.1;}
    });
    
    diminishers.forEach(word => {
        if (context.toLowerCase().includes(word)) {strength -= 0.1;}
    });
    
    return Math.max(0, Math.min(1, strength));
}

function calculateRelationshipConfidence(context: string, pattern: RelationshipPattern): number {
    let confidence = 0.5; // Base confidence
    
    // Adjust based on pattern match quality
    confidence += pattern.patterns.reduce((acc, p) => {
        return acc + (p.test(context) ? 0.1 : 0);
    }, 0);
    
    // Adjust based on context clarity
    if (context.includes('definitely') || context.includes('clearly')) {confidence += 0.2;}
    if (context.includes('maybe') || context.includes('perhaps')) {confidence -= 0.2;}
    
    return Math.max(0, Math.min(1, confidence));
}

function findAllIndices(text: string, searchStr: string): number[] {
    const indices: number[] = [];
    let pos = text.indexOf(searchStr);
    while (pos !== -1) {
        indices.push(pos);
        pos = text.indexOf(searchStr, pos + 1);
    }
    return indices;
}

function normalizeRelationships(
    relationships: Map<string, Relationship[]>
): Map<string, Relationship[]> {
    const normalized = new Map<string, Relationship[]>();
    
    relationships.forEach((relations, character) => {
        normalized.set(character, relations.map(relation => ({
            ...relation,
            strength: normalizeStrength(relation.evolution),
            confidence: normalizeConfidence(relation.evolution)
        })));
    });
    
    return normalized;
}

function normalizeStrength(evolution: RelationshipEvolution[]): number {
    // Weight recent interactions more heavily
    const weightedSum = evolution.reduce((sum, ev, i) => {
        const weight = Math.exp(i / evolution.length); // Exponential weighting
        return sum + (ev.strength * weight);
    }, 0);
    
    const weights = evolution.reduce((sum, _, i) => {
        return sum + Math.exp(i / evolution.length);
    }, 0);
    
    return weightedSum / weights;
}

function normalizeConfidence(evolution: RelationshipEvolution[]): number {
    // More consistent mentions increase confidence
    const consistencyScore = calculateEvolutionConsistency(evolution);
    const frequencyScore = Math.min(1, evolution.length / 5); // Normalize by expected minimum mentions
    
    return (consistencyScore + frequencyScore) / 2;
}

function calculateEvolutionConsistency(evolution: RelationshipEvolution[]): number {
    if (evolution.length < 2) {return 0.5;}
    
    const strengths = evolution.map(e => e.strength);
    const variance = strengths.reduce((sum, strength) => {
        const diff = strength - strengths[0];
        return sum + (diff * diff);
    }, 0) / strengths.length;
    
    return 1 / (1 + Math.sqrt(variance));
} 
