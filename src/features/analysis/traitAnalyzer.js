"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TraitAnalyzer = void 0;
const monitor_1 = require('../../src/components/viz/charts');
const config_1 = require('../../src/components/viz/charts');
class TraitAnalyzer {
    constructor(nlp) {
        this.nlp = nlp;
        this.initializeTraitPatterns();
        this.sentimentAnalyzer = this.initializeSentimentAnalyzer();
    }
    initializeTraitPatterns() {
        this.traitPatterns = new Map([
            ['personality', [
                    /(?:was|is)\s(?:kind|brave|clever|shy|outgoing)/i,
                    /(?:had|has)\s(?:a|an)\s(?:gentle|fierce|quiet|bold)\s(?:nature|personality)/i
                ]],
            ['appearance', [
                    /(?:tall|short|thin|stout|beautiful|handsome)/i,
                    /(?:hair|eyes|face|build)/i
                ]],
            ['skills', [
                    /(?:could|can)\s(?:play|sing|write|speak|dance)/i,
                    /(?:skilled|talented|expert|master)\s(?:at|in)/i
                ]],
            ['background', [
                    /(?:from|born|raised|lived)/i,
                    /(?:education|school|university|training)/i
                ]]
        ]);
    }
    initializeSentimentAnalyzer() {
        // Initialize sentiment analysis tool
        return {};
    }
    async analyze(text, characters) {
        monitor_1.performanceMonitor.startMeasurement('trait-analysis');
        try {
            const traits = new Map();
            for (const character of characters) {
                const characterTraits = await this.analyzeCharacter(text, character);
                traits.set(character.id, characterTraits);
            }
            monitor_1.performanceMonitor.endMeasurement('trait-analysis');
            return traits;
        }
        catch (error) {
            config_1.logger.error('Trait analysis error', { error });
            throw error;
        }
    }
    async analyzeCharacter(text, character) {
        const traits = [];
        const contexts = this.findCharacterContexts(text, character);
        for (const [category, patterns] of this.traitPatterns) {
            const categoryTraits = this.findTraitsInCategory(contexts, patterns, category);
            traits.push(...categoryTraits);
        }
        // Add sentiment-based traits
        const sentimentTraits = await this.analyzeSentiment(contexts);
        traits.push(...sentimentTraits);
        return this.validateAndScoreTraits(traits);
    }
    findCharacterContexts(text, character) {
        const contexts = [];
        const sentences = this.nlp.splitSentences(text);
        for (const sentence of sentences) {
            if (sentence.includes(character.name)) {
                contexts.push(sentence);
            }
        }
        return contexts;
    }
    findTraitsInCategory(contexts, patterns, category) {
        const traits = [];
        for (const context of contexts) {
            for (const pattern of patterns) {
                const match = context.match(pattern);
                if (match) {
                    traits.push({
                        category,
                        value: match[0],
                        confidence: 0.8,
                        evidence: context
                    });
                }
            }
        }
        return traits;
    }
    async analyzeSentiment(contexts) {
        const traits = [];
        for (const context of contexts) {
            const sentiment = await this.sentimentAnalyzer.analyze(context);
            if (Math.abs(sentiment.score) > 0.5) {
                traits.push({
                    category: 'disposition',
                    value: sentiment.score > 0 ? 'positive' : 'negative',
                    confidence: Math.abs(sentiment.score),
                    evidence: context
                });
            }
        }
        return traits;
    }
    validateAndScoreTraits(traits) {
        // Group by trait value to find consistency
        const traitGroups = new Map();
        for (const trait of traits) {
            const key = `${trait.category}:${trait.value}`;
            const group = traitGroups.get(key) || [];
            group.push(trait);
            traitGroups.set(key, group);
        }
        // Keep only traits with sufficient evidence
        return Array.from(traitGroups.values())
            .filter(group => group.length >= 2)
            .map(group => ({
            ...group[0],
            confidence: Math.min(group.length * 0.2, group[0].confidence)
        }));
    }
}
exports.TraitAnalyzer = TraitAnalyzer;
