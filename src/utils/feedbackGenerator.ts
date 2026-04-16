import { CharacterAnalysis } from '@/utils/types/characters';
import { CharacterSuggestion } from '@/utils/types/characterFeedback';

export class CharacterFeedbackGenerator {
    private static readonly ARC_TEMPLATES = {
        flat: 'Character shows limited growth. Consider adding more challenging situations that force change.',
        incomplete: 'Character arc begins well but doesn\'t reach a satisfying conclusion.',
        strong: 'Character demonstrates clear and meaningful development throughout the story.'
    };

    generateSuggestions(analysis: CharacterAnalysis): CharacterSuggestion[] {
        const suggestions: CharacterSuggestion[] = [];

        // Check character arc
        const arcSuggestions = this.generateArcSuggestions(analysis);
        suggestions.push(...arcSuggestions);

        // Check motivations
        const motivationSuggestions = this.generateMotivationSuggestions(analysis);
        suggestions.push(...motivationSuggestions);

        // Check relationships
        const relationshipSuggestions = this.generateRelationshipSuggestions(analysis);
        suggestions.push(...relationshipSuggestions);

        return this.prioritizeSuggestions(suggestions);
    }

    private generateArcSuggestions(analysis: CharacterAnalysis): CharacterSuggestion[] {
        const suggestions: CharacterSuggestion[] = [];
        const arcStrength = this.evaluateArcStrength(analysis);

        if (arcStrength < 0.5) {
            suggestions.push({
                type: 'arc',
                suggestion: CharacterFeedbackGenerator.ARC_TEMPLATES.flat,
                priority: 'high',
                context: 'Character Development'
            });
        }

        return suggestions;
    }

    private prioritizeSuggestions(suggestions: CharacterSuggestion[]): CharacterSuggestion[] {
        return suggestions.sort((a, b) => {
            const priorityMap = { high: 3, medium: 2, low: 1 };
            return priorityMap[b.priority] - priorityMap[a.priority];
        });
    }
} 
