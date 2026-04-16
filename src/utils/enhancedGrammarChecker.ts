import { logger } from '@/utils/logging/config';
import { performanceMonitor } from '@/utils/performance/monitor';
import { ErrorHandler } from '@/utils/errorHandler';
import { UserExperienceManager } from '@/utils/userExperienceManager';
import { ExternalToolsManager } from '@/utils/externalToolsManager';
import { WritingStyleAnalyzer } from '@/utils/writingStyleAnalyzer';

interface GrammarRule {
    id: string;
    name: string;
    description: string;
    category: 'grammar' | 'spelling' | 'punctuation' | 'style' | 'context';
    severity: 'error' | 'warning' | 'suggestion';
    pattern: RegExp | ((text: string, context?: any) => boolean);
    fix?: (text: string, context?: any) => string;
    examples: {
        incorrect: string[];
        correct: string[];
    };
}

interface ContextualInfo {
    documentType: 'academic' | 'business' | 'creative' | 'technical';
    audience: 'general' | 'expert' | 'student' | 'professional';
    formality: 'formal' | 'semiformal' | 'informal';
    domain?: string;
    locale?: string;
}

interface GrammarIssue {
    ruleId: string;
    type: 'grammar' | 'spelling' | 'punctuation' | 'style' | 'context';
    severity: 'error' | 'warning' | 'suggestion';
    message: string;
    suggestion: string;
    explanation: string;
    context: string;
    location: {
        startLine: number;
        endLine: number;
        startChar: number;
        endChar: number;
    };
    confidence: number;
    source: 'local' | 'external';
}

interface GrammarAnalysis {
    issues: GrammarIssue[];
    statistics: {
        totalIssues: number;
        issuesByType: Map<string, number>;
        issuesBySeverity: Map<string, number>;
        grammarScore: number;
        improvementSuggestions: string[];
    };
    context?: ContextualInfo;
}

export class EnhancedGrammarChecker {
    private static instance: EnhancedGrammarChecker;
    private readonly errorHandler: ErrorHandler;
    private readonly userExperience: UserExperienceManager;
    private readonly externalTools: ExternalToolsManager;
    private readonly styleAnalyzer: WritingStyleAnalyzer;
    private readonly grammarRules: Map<string, GrammarRule> = new Map();
    private readonly contextPatterns: Map<string, RegExp[]> = new Map();

    private constructor() {
        this.errorHandler = ErrorHandler.getInstance();
        this.userExperience = UserExperienceManager.getInstance();
        this.externalTools = ExternalToolsManager.getInstance();
        this.styleAnalyzer = WritingStyleAnalyzer.getInstance();
        this.initializeGrammarRules();
        this.initializeContextPatterns();
    }

    static getInstance(): EnhancedGrammarChecker {
        if (!EnhancedGrammarChecker.instance) {
            EnhancedGrammarChecker.instance = new EnhancedGrammarChecker();
        }
        return EnhancedGrammarChecker.instance;
    }

    private initializeGrammarRules(): void {
        // Subject-Verb Agreement Rules
        this.grammarRules.set('subject_verb_agreement', {
            id: 'subject_verb_agreement',
            name: 'Subject-Verb Agreement',
            description: 'Ensures subject and verb agree in number',
            category: 'grammar',
            severity: 'error',
            pattern: /\b(they|we|you)\s+(is|was)\b|\b(he|she|it)\s+(are|were)\b/gi,
            fix: (text: string) => {
                return text
                    .replace(/\b(they|we|you)\s+is\b/gi, '$1 are')
                    .replace(/\b(they|we|you)\s+was\b/gi, '$1 were')
                    .replace(/\b(he|she|it)\s+are\b/gi, '$1 is')
                    .replace(/\b(he|she|it)\s+were\b/gi, '$1 was');
            },
            examples: {
                incorrect: ['They is going', 'He are running'],
                correct: ['They are going', 'He is running']
            }
        });

        // Double Negative Rules
        this.grammarRules.set('double_negative', {
            id: 'double_negative',
            name: 'Double Negatives',
            description: 'Identifies and corrects double negatives',
            category: 'grammar',
            severity: 'error',
            pattern: /\b(?:not|never|no|nobody|nothing|nowhere|neither)\b[^.!?]*\b(?:not|never|no|nobody|nothing|nowhere|neither)\b/gi,
            examples: {
                incorrect: ["I don't have no money", "He never said nothing"],
                correct: ["I don't have any money", "He never said anything"]
            }
        });

        // Dangling Modifiers
        this.grammarRules.set('dangling_modifier', {
            id: 'dangling_modifier',
            name: 'Dangling Modifiers',
            description: 'Identifies modifiers without clear referents',
            category: 'grammar',
            severity: 'warning',
            pattern: /^(?:while|after|before|by|when|without|having)\s+\w+ing[^,]*(?:,|\s+)(?!(?:i|he|she|they|we|you))/gim,
            examples: {
                incorrect: ["Walking down the street, the trees were beautiful"],
                correct: ["Walking down the street, I saw beautiful trees"]
            }
        });

        // Comma Splice
        this.grammarRules.set('comma_splice', {
            id: 'comma_splice',
            name: 'Comma Splice',
            description: 'Identifies independent clauses incorrectly joined by commas',
            category: 'punctuation',
            severity: 'error',
            pattern: /\b[A-Z][^,;:.!?]*[.!?]\s*[A-Z][^,;:.!?]*,\s*[a-z]/g,
            examples: {
                incorrect: ["It's raining, I need an umbrella"],
                correct: ["It's raining; I need an umbrella", "It's raining, so I need an umbrella"]
            }
        });

        // Contextual Preposition Usage
        this.grammarRules.set('contextual_preposition', {
            id: 'contextual_preposition',
            name: 'Contextual Preposition Usage',
            description: 'Checks for correct preposition usage based on context',
            category: 'context',
            severity: 'suggestion',
            pattern: (text: string, context?: ContextualInfo) => {
                if (context?.documentType === 'technical') {
                    return /\b(?:in regards to|in respect to)\b/gi.test(text);
                }
                return false;
            },
            examples: {
                incorrect: ["in regards to the project"],
                correct: ["regarding the project", "with regard to the project"]
            }
        });
    }

    private initializeContextPatterns(): void {
        // Academic Writing Patterns
        this.contextPatterns.set('academic', [
            /\b(?:therefore|however|moreover|furthermore|consequently)\b/gi,
            /\b(?:analyze|examine|investigate|evaluate)\b/gi,
            /\bcite|reference|according to\b/gi
        ]);

        // Technical Writing Patterns
        this.contextPatterns.set('technical', [
            /\b(?:implement|configure|deploy|execute)\b/gi,
            /\b(?:system|module|component|interface)\b/gi,
            /\b(?:documentation|specification|requirement)\b/gi
        ]);

        // Business Writing Patterns
        this.contextPatterns.set('business', [
            /\b(?:strategy|objective|initiative|stakeholder)\b/gi,
            /\b(?:revenue|cost|profit|market)\b/gi,
            /\b(?:deliverable|timeline|milestone)\b/gi
        ]);
    }

    async analyzeGrammar(
        text: string,
        contextInfo?: ContextualInfo
    ): Promise<GrammarAnalysis> {
        const measurementId = 'enhanced-grammar-check';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const issues: GrammarIssue[] = [];

            // Apply local grammar rules
            for (const rule of this.grammarRules.values()) {
                const ruleIssues = await this.applyGrammarRule(text, rule, contextInfo);
                issues.push(...ruleIssues);
            }

            // Get external grammar check results
            const externalResults = await this.externalTools.checkGrammar(text);
            const externalIssues = this.convertExternalResults(externalResults);
            issues.push(...externalIssues);

            // Analyze style for additional context-aware suggestions
            const styleAnalysis = await this.styleAnalyzer.analyzeDocument(
                'temp_id',
                text,
                this.convertContextToStyleTarget(contextInfo)
            );

            // Generate statistics
            const statistics = this.generateStatistics(issues, styleAnalysis);

            const analysis: GrammarAnalysis = {
                issues,
                statistics,
                context: contextInfo
            };

            // Track analysis completion
            this.userExperience.trackUserAction('system', {
                type: 'enhanced_grammar_check',
                successful: true,
                context: {
                    totalIssues: issues.length,
                    grammarScore: statistics.grammarScore
                }
            });

            logger.info('Completed enhanced grammar check', {
                totalIssues: issues.length,
                grammarScore: statistics.grammarScore
            });

            return analysis;

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'EnhancedGrammarChecker',
                operation: 'analyzeGrammar',
                timestamp: Date.now()
            });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private async applyGrammarRule(
        text: string,
        rule: GrammarRule,
        context?: ContextualInfo
    ): Promise<GrammarIssue[]> {
        const issues: GrammarIssue[] = [];

        if (rule.pattern instanceof RegExp) {
            let match;
            while ((match = rule.pattern.exec(text)) !== null) {
                issues.push({
                    ruleId: rule.id,
                    type: rule.category,
                    severity: rule.severity,
                    message: rule.description,
                    suggestion: rule.fix ? rule.fix(match[0], context) : '',
                    explanation: this.generateExplanation(rule, match[0]),
                    context: this.extractContext(text, match.index),
                    location: this.calculateLocation(text, match.index, match[0].length),
                    confidence: 0.9,
                    source: 'local'
                });
            }
        } else if (typeof rule.pattern === 'function') {
            if (rule.pattern(text, context)) {
                issues.push({
                    ruleId: rule.id,
                    type: rule.category,
                    severity: rule.severity,
                    message: rule.description,
                    suggestion: rule.fix ? rule.fix(text, context) : '',
                    explanation: this.generateExplanation(rule, text),
                    context: text,
                    location: { startLine: 1, endLine: 1, startChar: 0, endChar: text.length },
                    confidence: 0.8,
                    source: 'local'
                });
            }
        }

        return issues;
    }

    private convertExternalResults(
        externalResults: Awaited<ReturnType<typeof ExternalToolsManager.prototype.checkGrammar>>
    ): GrammarIssue[] {
        return externalResults.corrections.map(correction => ({
            ruleId: `external_${correction.type}`,
            type: correction.type,
            severity: correction.type === 'style' ? 'suggestion' : 'error',
            message: correction.explanation,
            suggestion: correction.suggestion,
            explanation: correction.explanation,
            context: correction.original,
            location: correction.location,
            confidence: correction.confidence,
            source: 'external'
        }));
    }

    private convertContextToStyleTarget(
        context?: ContextualInfo
    ): Parameters<typeof WritingStyleAnalyzer.prototype.analyzeDocument>[2] {
        if (!context) {return undefined;}

        return {
            formality: context.formality === 'formal' ? 0.9 :
                      context.formality === 'semiformal' ? 0.7 : 0.4,
            complexity: context.audience === 'expert' ? 0.8 :
                       context.audience === 'professional' ? 0.6 : 0.4,
            tone: this.getToneForContext(context)
        };
    }

    private getToneForContext(context: ContextualInfo): string[] {
        switch (context.documentType) {
            case 'academic':
                return ['formal', 'objective', 'analytical'];
            case 'business':
                return ['professional', 'clear', 'concise'];
            case 'technical':
                return ['precise', 'technical', 'instructional'];
            case 'creative':
                return ['expressive', 'engaging', 'descriptive'];
            default:
                return ['clear', 'effective'];
        }
    }

    private generateStatistics(
        issues: GrammarIssue[],
        styleAnalysis: Awaited<ReturnType<typeof WritingStyleAnalyzer.prototype.analyzeDocument>>
    ): GrammarAnalysis['statistics'] {
        const issuesByType = new Map<string, number>();
        const issuesBySeverity = new Map<string, number>();

        for (const issue of issues) {
            issuesByType.set(issue.type, (issuesByType.get(issue.type) || 0) + 1);
            issuesBySeverity.set(issue.severity, (issuesBySeverity.get(issue.severity) || 0) + 1);
        }

        const grammarScore = this.calculateGrammarScore(issues, styleAnalysis);
        const improvementSuggestions = this.generateImprovementSuggestions(issues, styleAnalysis);

        return {
            totalIssues: issues.length,
            issuesByType,
            issuesBySeverity,
            grammarScore,
            improvementSuggestions
        };
    }

    private calculateGrammarScore(
        issues: GrammarIssue[],
        styleAnalysis: Awaited<ReturnType<typeof WritingStyleAnalyzer.prototype.analyzeDocument>>
    ): number {
        const weights = {
            error: 1,
            warning: 0.5,
            suggestion: 0.2
        };

        const weightedIssues = issues.reduce((sum, issue) => {
            return sum + weights[issue.severity] * (1 - issue.confidence);
        }, 0);

        const baseScore = Math.max(0, 100 - weightedIssues * 10);
        const styleScore = styleAnalysis.summary.overallScore;

        return (baseScore * 0.7 + styleScore * 0.3);
    }

    private generateImprovementSuggestions(
        issues: GrammarIssue[],
        styleAnalysis: Awaited<ReturnType<typeof WritingStyleAnalyzer.prototype.analyzeDocument>>
    ): string[] {
        const suggestions: string[] = [];

        // Add grammar-based suggestions
        const commonIssues = this.findCommonIssues(issues);
        for (const [type, count] of commonIssues) {
            suggestions.push(
                `Consider reviewing ${type} rules (${count} issues found)`
            );
        }

        // Add style-based suggestions
        suggestions.push(...styleAnalysis.summary.weaknesses);

        return suggestions;
    }

    private findCommonIssues(issues: GrammarIssue[]): Map<string, number> {
        const issueCounts = new Map<string, number>();
        for (const issue of issues) {
            issueCounts.set(issue.type, (issueCounts.get(issue.type) || 0) + 1);
        }
        return new Map([...issueCounts.entries()].sort((a, b) => b[1] - a[1]));
    }

    private generateExplanation(rule: GrammarRule, text: string): string {
        return `${rule.description}. Example correction: "${rule.examples.incorrect[0]}" → "${rule.examples.correct[0]}"`;
    }

    private extractContext(text: string, index: number, contextLength: number = 100): string {
        const start = Math.max(0, index - contextLength / 2);
        const end = Math.min(text.length, index + contextLength / 2);
        return text.slice(start, end);
    }

    private calculateLocation(
        text: string,
        index: number,
        length: number
    ): GrammarIssue['location'] {
        const beforeText = text.slice(0, index);
        const lines = beforeText.split('\n');
        const startLine = lines.length;
        const startChar = lines[lines.length - 1].length;

        const issueText = text.slice(index, index + length);
        const issueLines = issueText.split('\n');
        const endLine = startLine + issueLines.length - 1;
        const endChar = issueLines.length === 1 ?
            startChar + length :
            issueLines[issueLines.length - 1].length;

        return {
            startLine,
            endLine,
            startChar,
            endChar
        };
    }
} 
