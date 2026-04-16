import { 
    QuadElement, 
    ElementRelationship, 
    QuadProgression,
    ValidationResult,
    ValidationIssue,
    ValidationSeverity 
} from '@/features/analysis/dramatica/validation/types/dramatica';

export class QuadValidation {
    // Validation rules from dramatica-structure-chart.json
    private readonly validationRules = {
        elements: {
            requiredCount: 4,
            minStrength: 0.3,
            maxStrength: 1.0,
            requiredVariations: true,
            minVariations: 2
        },
        relationships: {
            requiredTypes: ['Dynamic', 'Dependent'],
            minStrength: 0.2,
            requiredInteractions: true,
            balancedPairs: true
        },
        progression: {
            requiredStages: ['Initial', 'Development', 'Climax', 'Resolution'],
            minPatterns: 1,
            requiresResolution: true
        }
    };

    async validateElements(elements: QuadElement[]): Promise<ValidationResult> {
        const issues: ValidationIssue[] = [];
        const warnings: ValidationIssue[] = [];

        // Check element count
        if (elements.length !== this.validationRules.elements.requiredCount) {
            issues.push({
                severity: 'error',
                message: `Quad must have exactly ${this.validationRules.elements.requiredCount} elements`,
                code: 'INVALID_ELEMENT_COUNT'
            });
        }

        // Validate each element
        elements.forEach(element => {
            // Validate strength
            if (element.strength < this.validationRules.elements.minStrength) {
                issues.push({
                    severity: 'error',
                    message: `Element ${element.name} strength (${element.strength}) below minimum threshold`,
                    code: 'LOW_ELEMENT_STRENGTH',
                    element: element.name
                });
            }

            // Validate variations
            if (this.validationRules.elements.requiredVariations && 
                (!element.variations || element.variations.length < this.validationRules.elements.minVariations)) {
                warnings.push({
                    severity: 'warning',
                    message: `Element ${element.name} has insufficient variations`,
                    code: 'INSUFFICIENT_VARIATIONS',
                    element: element.name
                });
            }
        });

        return {
            isValid: issues.length === 0,
            issues,
            warnings
        };
    }

    async validateRelationships(relationships: ElementRelationship[]): Promise<ValidationResult> {
        const issues: ValidationIssue[] = [];
        const warnings: ValidationIssue[] = [];

        // Check for required relationship types
        const relationshipTypes = new Set(relationships.map(r => r.type));
        this.validationRules.relationships.requiredTypes.forEach(type => {
            if (!relationshipTypes.has(type)) {
                issues.push({
                    severity: 'error',
                    message: `Missing required relationship type: ${type}`,
                    code: 'MISSING_RELATIONSHIP_TYPE'
                });
            }
        });

        // Validate each relationship
        relationships.forEach(relationship => {
            // Validate strength
            if (relationship.strength < this.validationRules.relationships.minStrength) {
                warnings.push({
                    severity: 'warning',
                    message: `Weak relationship between ${relationship.elements.join(' and ')}`,
                    code: 'WEAK_RELATIONSHIP',
                    elements: relationship.elements
                });
            }

            // Validate interactions
            if (this.validationRules.relationships.requiredInteractions && 
                (!relationship.interactions || relationship.interactions.length === 0)) {
                issues.push({
                    severity: 'error',
                    message: `No interactions defined for relationship between ${relationship.elements.join(' and ')}`,
                    code: 'NO_INTERACTIONS',
                    elements: relationship.elements
                });
            }
        });

        // Validate balanced pairs
        if (this.validationRules.relationships.balancedPairs) {
            const balanceIssues = this.validateBalancedPairs(relationships);
            issues.push(...balanceIssues);
        }

        return {
            isValid: issues.length === 0,
            issues,
            warnings
        };
    }

    async validateProgression(progression: QuadProgression): Promise<ValidationResult> {
        const issues: ValidationIssue[] = [];
        const warnings: ValidationIssue[] = [];

        // Validate stages
        this.validationRules.progression.requiredStages.forEach(stage => {
            if (!progression.stages.includes(stage)) {
                issues.push({
                    severity: 'error',
                    message: `Missing required progression stage: ${stage}`,
                    code: 'MISSING_STAGE',
                    stage
                });
            }
        });

        // Validate patterns
        if (progression.patterns.length < this.validationRules.progression.minPatterns) {
            warnings.push({
                severity: 'warning',
                message: 'Insufficient progression patterns identified',
                code: 'INSUFFICIENT_PATTERNS'
            });
        }

        // Validate resolution
        if (this.validationRules.progression.requiresResolution && !progression.resolution) {
            issues.push({
                severity: 'error',
                message: 'Missing progression resolution',
                code: 'MISSING_RESOLUTION'
            });
        }

        return {
            isValid: issues.length === 0,
            issues,
            warnings
        };
    }

    private validateBalancedPairs(relationships: ElementRelationship[]): ValidationIssue[] {
        const issues: ValidationIssue[] = [];
        const dynamicPairs = relationships.filter(r => r.type === 'Dynamic');
        const dependentPairs = relationships.filter(r => r.type === 'Dependent');

        // Check for balanced dynamic pairs
        if (dynamicPairs.length !== 2) {
            issues.push({
                severity: 'error',
                message: 'Unbalanced dynamic pairs in quad',
                code: 'UNBALANCED_DYNAMIC_PAIRS'
            });
        }

        // Check for balanced dependent pairs
        if (dependentPairs.length !== 2) {
            issues.push({
                severity: 'error',
                message: 'Unbalanced dependent pairs in quad',
                code: 'UNBALANCED_DEPENDENT_PAIRS'
            });
        }

        // Validate pair relationships
        dynamicPairs.forEach(pair => {
            if (!this.validateDynamicPairRelationship(pair, relationships)) {
                issues.push({
                    severity: 'error',
                    message: `Invalid dynamic pair relationship: ${pair.elements.join(' - ')}`,
                    code: 'INVALID_DYNAMIC_PAIR',
                    elements: pair.elements
                });
            }
        });

        return issues;
    }

    private validateDynamicPairRelationship(
        pair: ElementRelationship,
        allRelationships: ElementRelationship[]
    ): boolean {
        // Check if the dynamic pair has proper relationships with dependent pairs
        const [element1, element2] = pair.elements;
        const relatedDependents = allRelationships.filter(r => 
            r.type === 'Dependent' && 
            (r.elements.includes(element1) || r.elements.includes(element2))
        );

        return relatedDependents.length === 2;
    }
}
