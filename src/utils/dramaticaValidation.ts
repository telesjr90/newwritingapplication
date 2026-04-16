export interface ValidationResult {
    isValid: boolean;
    issues: ValidationIssue[];
    suggestions: string[];
}

export function validateDramaticaStructure(
    throughlines: Record<ThroughlineType, ThroughlineAnalysis>,
    storyPoints: StoryPoint[]
): ValidationResult {
    const issues: ValidationIssue[] = [];
    
    // Validate domain distribution
    const domains = Object.values(throughlines).map(t => t.domain);
    if (new Set(domains).size !== 4) {
        issues.push({
            type: 'domain_distribution',
            message: 'Each throughline must be in a different domain'
        });
    }
    
    // Validate story points
    if (!validateStoryPointProgression(storyPoints)) {
        issues.push({
            type: 'story_progression',
            message: 'Story points must progress through all four acts'
        });
    }
    
    return {
        isValid: issues.length === 0,
        issues,
        suggestions: generateSuggestions(issues)
    };
} 