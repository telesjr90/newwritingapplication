import type { NarrativeResult } from '@/utils/types/narrative';
import type { CharacterNode } from '@/utils/types/character';
import { memoize } from '@/utils/memoization';

interface Theme {
    id: string;
    name: string;
    strength: number;
    references: any[];
}

// Extended theme patterns based on the prologue
const THEME_PATTERNS = {
    magic: {
        keywords: ['magic', 'magical', 'powers', 'wizards', 'spells', 'artifacts'],
        weight: 1.2
    },
    hope: {
        keywords: ['hope', 'healing', 'protect', 'revive', 'life', 'survive'],
        weight: 1.0
    },
    conflict: {
        keywords: ['battle', 'war', 'fight', 'destruction', 'attack', 'siege', 'curse'],
        weight: 1.1
    },
    divinity: {
        keywords: ['god', 'gods', 'divine', 'worship', 'worshippers', 'champions'],
        weight: 1.0
    },
    transformation: {
        keywords: ['change', 'became', 'evolved', 'transform', 'reshape', 'forge'],
        weight: 0.9
    },
    family: {
        keywords: ['father', 'dad', 'daughter', 'kid', 'baby', 'mommies', 'family'],
        weight: 1.1
    },
    mythology: {
        keywords: ['mermaids', 'creatures', 'monsters', 'undead', 'wizards', 'elves', 'dwarves'],
        weight: 1.0
    }
};

// Memoized theme analysis for performance
const analyzeThemes = memoize((text: string): Theme[] => {
    console.log('Analyzing themes for text length:', text.length);
    const lowercaseText = text.toLowerCase();
    const themes: Theme[] = [];
    
    Object.entries(THEME_PATTERNS).forEach(([themeName, pattern]) => {
        const references: string[] = [];
        let occurrences = 0;
        
        pattern.keywords.forEach(keyword => {
            const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
            const matches = text.match(regex) || [];
            occurrences += matches.length;
            
            if (matches.length > 0) {
                references.push(...matches);
            }
        });
        
        if (occurrences > 0) {
            themes.push({
                id: themeName.toLowerCase(),
                name: themeName,
                strength: Math.min(1.0, (occurrences * pattern.weight) / 10),
                references
            });
        }
    });
    
    console.log('Found themes:', themes.map(t => `${t.name} (${t.strength})`).join(', '));
    return themes.sort((a, b) => b.strength - a.strength);
});

function extractCharacters(text: string): CharacterNode[] {
    const namePattern = /\b[A-Z][a-zA-Z]*(?:\s+[A-Z][a-zA-Z]*)*\b/g;
    const potentialNames = text.match(namePattern) || [];
    
    // Expanded list of words to filter out
    const commonWords = [
        'The', 'A', 'An', 'In', 'On', 'At', 'And', 'Or', 'But', 'Setting', 'Prologue', 'Even',
        // Race names
        'Humans', 'Elves', 'Dwarves', 'Perroxians',
        // Locations and concepts
        'Great', 'Lakes', 'Doom', 'Canyons', 'Hope', 'Sea', 'Life',
        // Other common capitalized words
        'God', 'Gods', 'Despair', 'War', 'Once', 'Some', 'Until', 'Really', 'Over'
    ];
    
    // Special handling for known character names and their variations
    const characterMap = {
        'Miles': 'Miles',
        'Perroxian': 'Perroxian',
        'MeeMaw': 'MeeMaw',
        'Even MeeMaw': 'MeeMaw'
    };
    
    const uniqueNames = [...new Set(potentialNames)]
        .filter(name => !commonWords.includes(name))
        .map(name => characterMap[name] || name)
        .filter(name => {
            // Keep known character names
            if (Object.values(characterMap).includes(name)) {return true;}
            
            // Additional filtering:
            // 1. Ignore words that are part of longer phrases
            const isPartOfPhrase = text.includes(`the ${name}`) || 
                                 text.includes(`of ${name}`) ||
                                 text.includes(`to ${name}`);
            
            // 2. Basic length and common word check
            return name.length > 1 && 
                   !commonWords.includes(name) &&
                   !isPartOfPhrase;
        });

    console.log('Detected character names:', uniqueNames);
    
    return [...new Set(uniqueNames)].map(name => ({
        id: name.toLowerCase().replace(/\s+/g, '-'),
        name,
        type: Object.values(characterMap).includes(name) ? 'protagonist' : 'supporting',
        description: '',
        relationships: []
    }));
}

function generateDeterministicImportance(text: string): number {
    // Use a simple hash function to generate a deterministic value between 0 and 1
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
        hash = ((hash << 5) - hash) + text.charCodeAt(i);
        hash = hash & hash;
    }
    return Math.abs((hash % 1000) / 1000);
}

function mockAnalysis(text: string): NarrativeResult {
    const characters = extractCharacters(text);
    const themes = analyzeThemes(text);

    // Use deterministic importance values
    const plotPoints = text
        .split(/[.!?]+/)
        .filter(sentence => sentence.trim().length > 0)
        .map((sentence, index) => ({
            id: `plot-${index}`,
            description: sentence.trim(),
            type: 'event',
            importance: generateDeterministicImportance(sentence)
        }));

    return {
        characters,
        themes,
        plotPoints
    };
}

export async function analyzeNarrative(text: string): Promise<NarrativeResult> {
    try {
        // For development, use mock analysis
        if (process.env.NODE_ENV === 'development') {
            return mockAnalysis(text);
        }

        // Real implementation would go here
        // For now, return mock data
        return mockAnalysis(text);
    } catch (error) {
        console.error('Error analyzing narrative:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to analyze narrative');
    }
}

export function confirmCharacterRelationship(
    character1: string,
    character2: string,
    relationshipType: string
): void {
    // This would be used to confirm relationships through user input
    console.log(`Confirming relationship: ${character1} is ${relationshipType} to ${character2}`);
    // In a real implementation, this would update the character relationships
}

// Example usage in the component:
// confirmCharacterRelationship('Miles', 'MeeMaw', 'grandchild');
