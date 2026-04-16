import { logger } from '../logging/config';
import { performanceMonitor } from '../performance/monitor';
import type { 
    ThemeAnalysis,
    Theme,
    Relationship,
    EmotionAnalysis,
    SceneAnalysis,
    TextAnalysis,
    AnalysisOptions
} from '../types/analysis';

interface ValidationResult {
    isValid: boolean;
    confidence: number;
    issues: Array<{
        type: string;
        description: string;
        severity: 'low' | 'medium' | 'high';
        evidence: string;
    }>;
    suggestions: Array<{
        type: string;
        description: string;
        priority: 'low' | 'medium' | 'high';
    }>;
}

interface ValidationContext {
    text: string;
    position: number;
    surroundingContext: string;
    emotionalContext?: EmotionAnalysis;
    sceneContext?: SceneAnalysis;
}

export class ContextValidator {
    private readonly contextWindow: number = 200;
    private readonly confidenceThreshold: number = 0.7;
    private readonly minContextOverlap: number = 0.3;

    constructor() {}

    async validateAnalysis(
        analysis: TextAnalysis,
        text: string,
        options: AnalysisOptions = {}
    ): Promise<ValidationResult> {
        const measurementId = 'context-validation';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const issues: ValidationResult['issues'] = [];
            const suggestions: ValidationResult['suggestions'] = [];
            let totalConfidence = 0;
            let validationCount = 0;

            // Validate theme analysis
            if (analysis.themes.length > 0) {
                const themeValidation = await this.validateThemes(analysis.themes, text);
                issues.push(...themeValidation.issues);
                suggestions.push(...themeValidation.suggestions);
                totalConfidence += themeValidation.confidence;
                validationCount++;
            }

            // Validate relationship analysis
            if (analysis.relationships.size > 0) {
                const relationshipValidation = await this.validateRelationships(
                    analysis.relationships,
                    text,
                    analysis.characters
                );
                issues.push(...relationshipValidation.issues);
                suggestions.push(...relationshipValidation.suggestions);
                totalConfidence += relationshipValidation.confidence;
                validationCount++;
            }

            // Calculate overall confidence
            const averageConfidence = totalConfidence / validationCount;
            const isValid = averageConfidence >= this.confidenceThreshold && 
                          !issues.some(issue => issue.severity === 'high');

            const result: ValidationResult = {
                isValid,
                confidence: averageConfidence,
                issues: this.prioritizeIssues(issues),
                suggestions: this.prioritizeSuggestions(suggestions)
            };

            logger.debug('Context validation complete', {
                isValid,
                confidence: averageConfidence,
                issueCount: issues.length,
                suggestionCount: suggestions.length
            });

            return result;

        } catch (error) {
            logger.error('Context validation error', { error });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private async validateThemes(
        themes: Theme[],
        text: string
    ): Promise<ValidationResult> {
        const issues: ValidationResult['issues'] = [];
        const suggestions: ValidationResult['suggestions'] = [];
        let totalConfidence = 0;

        for (const theme of themes) {
            // Validate theme occurrences
            for (const occurrence of theme.occurrences) {
                const context = this.extractValidationContext(text, occurrence.position);
                
                // Check for context consistency
                if (!this.isContextConsistent(occurrence.context, context.surroundingContext)) {
                    issues.push({
                        type: 'theme_context_mismatch',
                        description: `Theme '${theme.name}' context appears inconsistent`,
                        severity: 'medium',
                        evidence: occurrence.context
                    });
                }

                // Validate theme strength
                const validatedStrength = this.validateThemeStrength(
                    theme,
                    occurrence,
                    context
                );

                if (Math.abs(validatedStrength - theme.strength) > 0.3) {
                    issues.push({
                        type: 'theme_strength_mismatch',
                        description: `Theme '${theme.name}' strength may be inaccurate`,
                        severity: 'medium',
                        evidence: `Calculated: ${theme.strength}, Validated: ${validatedStrength}`
                    });
                }
            }

            // Validate theme relationships
            const relationshipIssues = this.validateThemeRelationships(theme, themes);
            issues.push(...relationshipIssues);

            // Calculate theme confidence
            const themeConfidence = this.calculateThemeConfidence(theme, issues);
            totalConfidence += themeConfidence;

            // Generate suggestions for low confidence themes
            if (themeConfidence < this.confidenceThreshold) {
                suggestions.push({
                    type: 'theme_improvement',
                    description: `Consider reviewing theme '${theme.name}' for accuracy`,
                    priority: 'medium'
                });
            }
        }

        return {
            isValid: issues.every(issue => issue.severity !== 'high'),
            confidence: totalConfidence / themes.length,
            issues,
            suggestions
        };
    }

    private async validateRelationships(
        relationships: Map<string, any>,
        text: string,
        characters: any[]
    ): Promise<ValidationResult> {
        const issues: ValidationResult['issues'] = [];
        const suggestions: ValidationResult['suggestions'] = [];
        let totalConfidence = 0;

        for (const [key, relationship] of relationships.entries()) {
            // Validate relationship evidence
            for (const dynamic of relationship.dynamics) {
                const context = this.extractValidationContext(
                    text,
                    text.indexOf(dynamic.evidence)
                );

                // Check for character presence
                if (!this.areCharactersPresent(relationship, dynamic.evidence)) {
                    issues.push({
                        type: 'relationship_character_missing',
                        description: 'Characters not found in relationship evidence',
                        severity: 'high',
                        evidence: dynamic.evidence
                    });
                }

                // Validate relationship type
                const validatedType = this.validateRelationshipType(
                    relationship,
                    dynamic,
                    context
                );

                if (validatedType !== relationship.type) {
                    issues.push({
                        type: 'relationship_type_mismatch',
                        description: `Relationship type may be inaccurate`,
                        severity: 'medium',
                        evidence: `Current: ${relationship.type}, Validated: ${validatedType}`
                    });
                }
            }

            // Validate relationship strength
            const validatedStrength = this.validateRelationshipStrength(
                relationship,
                text
            );

            if (Math.abs(validatedStrength - relationship.strength) > 0.3) {
                issues.push({
                    type: 'relationship_strength_mismatch',
                    description: 'Relationship strength may be inaccurate',
                    severity: 'medium',
                    evidence: `Current: ${relationship.strength}, Validated: ${validatedStrength}`
                });
            }

            // Calculate relationship confidence
            const relationshipConfidence = this.calculateRelationshipConfidence(
                relationship,
                issues
            );
            totalConfidence += relationshipConfidence;

            // Generate suggestions for low confidence relationships
            if (relationshipConfidence < this.confidenceThreshold) {
                suggestions.push({
                    type: 'relationship_improvement',
                    description: 'Consider reviewing relationship evidence',
                    priority: 'medium'
                });
            }
        }

        return {
            isValid: issues.every(issue => issue.severity !== 'high'),
            confidence: totalConfidence / relationships.size,
            issues,
            suggestions
        };
    }

    private extractValidationContext(text: string, position: number): ValidationContext {
        const start = Math.max(0, position - this.contextWindow);
        const end = Math.min(text.length, position + this.contextWindow);
        const surroundingContext = text.slice(start, end);

        return {
            text: text.slice(position, position + 100), // Extract immediate text
            position,
            surroundingContext
        };
    }

    private isContextConsistent(context1: string, context2: string): boolean {
        // Calculate context overlap
        const words1 = new Set(context1.toLowerCase().split(/\s+/));
        const words2 = new Set(context2.toLowerCase().split(/\s+/));
        const intersection = new Set([...words1].filter(x => words2.has(x)));
        const overlap = intersection.size / Math.min(words1.size, words2.size);

        return overlap >= this.minContextOverlap;
    }

    private validateThemeStrength(
        theme: Theme,
        occurrence: { context: string },
        context: ValidationContext
    ): number {
        let strength = 0;

        // Factor 1: Context relevance (0.4 weight)
        const contextRelevance = this.calculateContextRelevance(
            occurrence.context,
            context.surroundingContext
        );
        strength += contextRelevance * 0.4;

        // Factor 2: Theme pattern matches (0.3 weight)
        const patternStrength = this.calculatePatternStrength(
            theme.name,
            context.text
        );
        strength += patternStrength * 0.3;

        // Factor 3: Related theme presence (0.2 weight)
        const relatedThemeStrength = this.calculateRelatedThemeStrength(
            theme.relatedThemes,
            context.surroundingContext
        );
        strength += relatedThemeStrength * 0.2;

        // Factor 4: Emotional intensity (0.1 weight)
        if (context.emotionalContext) {
            const emotionalStrength = Math.min(
                1,
                context.emotionalContext.emotionalIntensity
            );
            strength += emotionalStrength * 0.1;
        }

        return Math.min(1, strength);
    }

    private calculateContextRelevance(context1: string, context2: string): number {
        const words1 = new Set(context1.toLowerCase().split(/\s+/));
        const words2 = new Set(context2.toLowerCase().split(/\s+/));
        const intersection = new Set([...words1].filter(x => words2.has(x)));
        
        // Calculate Jaccard similarity
        const union = new Set([...words1, ...words2]);
        return intersection.size / union.size;
    }

    private calculatePatternStrength(themeName: string, text: string): number {
        const patterns: { [key: string]: RegExp } = {
            love: /love|affection|care|heart/i,
            justice: /justice|fair|right|law/i,
            power: /power|control|strength|dominance/i,
            identity: /identity|self|discover|change/i,
            sacrifice: /sacrifice|give|loss|cost/i,
            redemption: /redemption|forgive|atone|change/i,
            survival: /survive|endure|persist|fight/i,
            betrayal: /betray|deceive|trust|faith/i
        };

        const pattern = patterns[themeName.toLowerCase()];
        if (!pattern) return 0.5; // Default strength for unknown themes

        const matches = (text.match(pattern) || []).length;
        return Math.min(1, matches * 0.2); // 0.2 strength per match, max 1.0
    }

    private calculateRelatedThemeStrength(
        relatedThemes: string[],
        context: string
    ): number {
        const presentThemes = relatedThemes.filter(theme =>
            new RegExp(`\\b${theme}\\b`, 'i').test(context)
        );
        return Math.min(1, presentThemes.length * 0.25); // 0.25 strength per related theme
    }

    private validateThemeRelationships(
        theme: Theme,
        allThemes: Theme[]
    ): ValidationResult['issues'] {
        const issues: ValidationResult['issues'] = [];

        // Check for conflicting themes
        const conflictingThemes = this.findConflictingThemes(theme, allThemes);
        if (conflictingThemes.length > 0) {
            issues.push({
                type: 'theme_conflict',
                description: `Theme '${theme.name}' conflicts with other themes`,
                severity: 'medium',
                evidence: `Conflicts with: ${conflictingThemes.join(', ')}`
            });
        }

        return issues;
    }

    private findConflictingThemes(theme: Theme, allThemes: Theme[]): string[] {
        const conflictPairs = new Map([
            ['love', ['hate', 'betrayal']],
            ['justice', ['corruption', 'tyranny']],
            ['power', ['weakness', 'submission']],
            ['freedom', ['oppression', 'control']],
            ['hope', ['despair', 'defeat']],
            ['loyalty', ['betrayal', 'deception']],
            ['truth', ['deception', 'lies']],
            ['courage', ['cowardice', 'fear']]
        ]);

        const conflicts = conflictPairs.get(theme.name.toLowerCase()) || [];
        return allThemes
            .filter(t => conflicts.includes(t.name.toLowerCase()))
            .map(t => t.name);
    }

    private calculateThemeConfidence(
        theme: Theme,
        issues: ValidationResult['issues']
    ): number {
        let confidence = 1.0;

        // Factor 1: Issues (-0.2 for high, -0.1 for medium, -0.05 for low)
        const themeIssues = issues.filter(issue => 
            issue.description.includes(theme.name)
        );
        
        themeIssues.forEach(issue => {
            switch (issue.severity) {
                case 'high':
                    confidence -= 0.2;
                    break;
                case 'medium':
                    confidence -= 0.1;
                    break;
                case 'low':
                    confidence -= 0.05;
                    break;
            }
        });

        // Factor 2: Theme strength (0.3 weight)
        confidence += theme.strength * 0.3;

        // Factor 3: Evidence quality (0.2 weight)
        const evidenceQuality = this.calculateEvidenceQuality(theme);
        confidence += evidenceQuality * 0.2;

        // Factor 4: Context consistency (0.2 weight)
        const contextConsistency = this.calculateContextConsistency(theme);
        confidence += contextConsistency * 0.2;

        return Math.max(0, Math.min(1, confidence));
    }

    private calculateEvidenceQuality(theme: Theme): number {
        if (!theme.occurrences.length) return 0;

        // Calculate average context length and variety
        const avgContextLength = theme.occurrences.reduce(
            (sum, occ) => sum + occ.context.length,
            0
        ) / theme.occurrences.length;

        const uniqueContexts = new Set(
            theme.occurrences.map(occ => occ.context)
        ).size;

        // Normalize and combine factors
        const lengthScore = Math.min(1, avgContextLength / 200); // Assume 200 chars is ideal
        const varietyScore = uniqueContexts / theme.occurrences.length;

        return (lengthScore + varietyScore) / 2;
    }

    private calculateContextConsistency(theme: Theme): number {
        if (theme.occurrences.length < 2) return 1;

        let consistencySum = 0;
        let comparisons = 0;

        // Compare each occurrence context with others
        for (let i = 0; i < theme.occurrences.length - 1; i++) {
            for (let j = i + 1; j < theme.occurrences.length; j++) {
                consistencySum += this.calculateContextRelevance(
                    theme.occurrences[i].context,
                    theme.occurrences[j].context
                );
                comparisons++;
            }
        }

        return consistencySum / comparisons;
    }

    private validateRelationshipType(
        relationship: any,
        dynamic: any,
        context: ValidationContext
    ): string {
        const relationshipPatterns = new Map([
            ['friend', /friend|ally|companion|support/i],
            ['enemy', /enemy|antagonist|oppose|fight/i],
            ['family', /family|relative|parent|child|sibling/i],
            ['romantic', /love|romance|passion|intimate/i],
            ['mentor', /mentor|teach|guide|learn/i],
            ['rival', /rival|compete|challenge|contest/i],
            ['colleague', /colleague|work|professional|partner/i],
            ['subordinate', /subordinate|serve|follow|obey/i]
        ]);

        let bestMatch = relationship.type;
        let highestScore = 0;

        for (const [type, pattern] of relationshipPatterns.entries()) {
            const matches = (context.text.match(pattern) || []).length;
            const score = matches / context.text.length;

            if (score > highestScore) {
                highestScore = score;
                bestMatch = type;
            }
        }

        return bestMatch;
    }

    private validateRelationshipStrength(
        relationship: any,
        text: string
    ): number {
        let strength = 0;

        // Factor 1: Interaction frequency (0.4 weight)
        const interactionCount = this.countInteractions(
            relationship.character1,
            relationship.character2,
            text
        );
        const frequencyStrength = Math.min(1, interactionCount / 10); // Assume 10 interactions is max
        strength += frequencyStrength * 0.4;

        // Factor 2: Emotional intensity (0.3 weight)
        const emotionalIntensity = this.calculateEmotionalIntensity(
            relationship.dynamics
        );
        strength += emotionalIntensity * 0.3;

        // Factor 3: Context significance (0.3 weight)
        const contextSignificance = this.calculateContextSignificance(
            relationship.dynamics
        );
        strength += contextSignificance * 0.3;

        return Math.min(1, strength);
    }

    private countInteractions(char1: string, char2: string, text: string): number {
        const interactionPattern = new RegExp(
            `${char1}[^.!?]*${char2}|${char2}[^.!?]*${char1}`,
            'gi'
        );
        return (text.match(interactionPattern) || []).length;
    }

    private calculateEmotionalIntensity(dynamics: any[]): number {
        if (!dynamics.length) return 0;

        const emotionalWords = /love|hate|anger|joy|fear|trust|betray/i;
        let totalIntensity = 0;

        dynamics.forEach(dynamic => {
            const matches = (dynamic.description.match(emotionalWords) || []).length;
            totalIntensity += matches * 0.2; // 0.2 per emotional word
        });

        return Math.min(1, totalIntensity);
    }

    private calculateContextSignificance(dynamics: any[]): number {
        if (!dynamics.length) return 0;

        const significantWords = /crucial|important|significant|key|vital/i;
        let totalSignificance = 0;

        dynamics.forEach(dynamic => {
            const matches = (dynamic.description.match(significantWords) || []).length;
            totalSignificance += matches * 0.2; // 0.2 per significant word
        });

        return Math.min(1, totalSignificance);
    }

    private calculateRelationshipConfidence(
        relationship: any,
        issues: ValidationResult['issues']
    ): number {
        let confidence = 1.0;

        // Factor 1: Issues (-0.2 for high, -0.1 for medium, -0.05 for low)
        const relationshipIssues = issues.filter(issue =>
            issue.type.startsWith('relationship_')
        );

        relationshipIssues.forEach(issue => {
            switch (issue.severity) {
                case 'high':
                    confidence -= 0.2;
                    break;
                case 'medium':
                    confidence -= 0.1;
                    break;
                case 'low':
                    confidence -= 0.05;
                    break;
            }
        });

        // Factor 2: Relationship strength (0.3 weight)
        confidence += relationship.strength * 0.3;

        // Factor 3: Evidence quality (0.2 weight)
        const evidenceQuality = this.calculateRelationshipEvidenceQuality(
            relationship.dynamics
        );
        confidence += evidenceQuality * 0.2;

        // Factor 4: Interaction frequency (0.2 weight)
        const interactionFrequency = this.calculateInteractionFrequency(
            relationship.dynamics
        );
        confidence += interactionFrequency * 0.2;

        return Math.max(0, Math.min(1, confidence));
    }

    private calculateRelationshipEvidenceQuality(dynamics: any[]): number {
        if (!dynamics.length) return 0;

        // Calculate average evidence length and variety
        const avgEvidenceLength = dynamics.reduce(
            (sum, d) => sum + d.evidence.length,
            0
        ) / dynamics.length;

        const uniqueEvidences = new Set(
            dynamics.map(d => d.evidence)
        ).size;

        // Normalize and combine factors
        const lengthScore = Math.min(1, avgEvidenceLength / 200); // Assume 200 chars is ideal
        const varietyScore = uniqueEvidences / dynamics.length;

        return (lengthScore + varietyScore) / 2;
    }

    private calculateInteractionFrequency(dynamics: any[]): number {
        if (!dynamics.length) return 0;

        // Calculate frequency based on number of dynamics
        const frequencyScore = Math.min(1, dynamics.length / 10); // Assume 10 dynamics is max

        // Calculate recency factor
        const hasRecentInteractions = dynamics.some(d =>
            d.type === 'current' || d.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
        );

        return hasRecentInteractions ? frequencyScore : frequencyScore * 0.8;
    }

    private areCharactersPresent(relationship: any, evidence: string): boolean {
        return evidence.includes(relationship.character1) && 
               evidence.includes(relationship.character2);
    }

    private prioritizeIssues(
        issues: ValidationResult['issues']
    ): ValidationResult['issues'] {
        return issues.sort((a, b) => {
            const severityOrder = { high: 0, medium: 1, low: 2 };
            return severityOrder[a.severity] - severityOrder[b.severity];
        });
    }

    private prioritizeSuggestions(
        suggestions: ValidationResult['suggestions']
    ): ValidationResult['suggestions'] {
        return suggestions.sort((a, b) => {
            const priorityOrder = { high: 0, medium: 1, low: 2 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        });
    }
} 