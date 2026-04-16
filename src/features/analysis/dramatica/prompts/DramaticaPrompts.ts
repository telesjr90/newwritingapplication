import { 
    AnalysisContext,
    PatternAnalysis,
    PromptTemplate,
    PromptValidation
} from '@/features/analysis/dramatica/prompts/types/dramatica';

export class DramaticaPrompts {
    private readonly templates: Record<string, PromptTemplate>;

    constructor() {
        this.templates = this.loadTemplates();
    }

    generateQuadAnalysisPrompt(
        text: string,
        context?: AnalysisContext
    ): string {
        const template = this.templates.quadAnalysis;
        return this.fillTemplate(template, { text, context });
    }

    generateDynamicPairPrompt(
        text: string,
        patterns: PatternAnalysis
    ): string {
        const template = this.templates.dynamicPair;
        return this.fillTemplate(template, { text, patterns });
    }

    generateThroughlinePrompt(
        text: string,
        patterns: PatternAnalysis
    ): string {
        const template = this.templates.throughline;
        return this.fillTemplate(template, { text, patterns });
    }

    generateCharacterArcPrompt(
        text: string,
        context?: AnalysisContext
    ): string {
        const template = this.templates.characterArc;
        return this.fillTemplate(template, { text, context });
    }

    generatePlotProgressionPrompt(
        text: string,
        context?: AnalysisContext
    ): string {
        const template = this.templates.plotProgression;
        return this.fillTemplate(template, { text, context });
    }

    generateThemeAnalysisPrompt(
        text: string,
        context?: AnalysisContext
    ): string {
        const template = this.templates.themeAnalysis;
        return this.fillTemplate(template, { text, context });
    }

    generateStructuralPatternPrompt(
        text: string,
        context?: AnalysisContext
    ): string {
        const template = this.templates.structuralPattern;
        return this.fillTemplate(template, { text, context });
    }

    validatePromptResponse(
        response: string,
        template: PromptTemplate
    ): PromptValidation {
        const issues = [];
        const warnings = [];

        // Validate required sections
        for (const section of template.requiredSections) {
            if (!this.hasSection(response, section)) {
                issues.push({
                    severity: 'error',
                    message: `Missing required section: ${section}`,
                    code: 'MISSING_SECTION'
                });
            }
        }

        // Validate format
        if (!this.matchesFormat(response, template.format)) {
            issues.push({
                severity: 'error',
                message: 'Response format does not match template',
                code: 'INVALID_FORMAT'
            });
        }

        return {
            isValid: issues.length === 0,
            issues,
            warnings
        };
    }

    private loadTemplates(): Record<string, PromptTemplate> {
        return {
            quadAnalysis: {
                text: `Analyze the following text for quad patterns:
                      {text}
                      
                      Consider the following aspects:
                      1. Element relationships
                      2. Dynamic pairs
                      3. Progression stages
                      
                      Context: {context}`,
                requiredSections: ['elements', 'relationships', 'progression'],
                format: /elements:.*relationships:.*progression:.*/is
            },
            characterArc: {
                text: `Analyze the character arcs in the following text:
                      {text}
                      
                      Consider:
                      1. Growth and change
                      2. Internal conflicts
                      3. External pressures
                      
                      Context: {context}`,
                requiredSections: ['growth', 'conflicts', 'resolution'],
                format: /growth:.*conflicts:.*resolution:.*/is
            },
            // Add other templates...
        };
    }

    private fillTemplate(
        template: PromptTemplate,
        values: Record<string, any>
    ): string {
        let prompt = template.text;
        for (const [key, value] of Object.entries(values)) {
            prompt = prompt.replace(
                new RegExp(`{${key}}`, 'g'),
                this.formatValue(value)
            );
        }
        return prompt;
    }

    private hasSection(response: string, section: string): boolean {
        const sectionRegex = new RegExp(`${section}:.*`, 'i');
        return sectionRegex.test(response);
    }

    private matchesFormat(response: string, format: RegExp): boolean {
        return format.test(response);
    }

    private formatValue(value: any): string {
        if (typeof value === 'object') {
            return JSON.stringify(value, null, 2);
        }
        return String(value);
    }
}
