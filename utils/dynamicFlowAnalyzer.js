"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamicFlowAnalyzer = void 0;
class DynamicFlowAnalyzer {
    constructor() {
        this.flowPatternLibrary = this.initializePatternLibrary();
        this.channelAnalyzer = new FlowChannelAnalyzer();
    }
    async identifyPatterns(relationships) {
        const patterns = [];
        const relationshipGroups = this.groupRelationships(relationships);
        for (const group of relationshipGroups) {
            const groupPatterns = await this.analyzeGroupFlows(group);
            patterns.push(...this.validatePatterns(groupPatterns));
        }
        return this.rankAndFilterPatterns(patterns);
    }
    mapChannels(relationships) {
        const channels = [];
        for (const relationship of relationships) {
            const directChannels = this.identifyDirectChannels(relationship);
            const indirectChannels = this.identifyIndirectChannels(relationship, relationships);
            channels.push(...this.validateChannels([...directChannels, ...indirectChannels]));
        }
        return this.optimizeChannelNetwork(channels);
    }
    async analyzeGroupFlows(group) {
        const patterns = [];
        // Analyze primary flows
        patterns.push(...await this.analyzePrimaryFlows(group));
        // Analyze secondary flows
        patterns.push(...await this.analyzeSecondaryFlows(group));
        // Analyze interaction flows
        patterns.push(...await this.analyzeInteractionFlows(group));
        return patterns;
    }
    calculateFlowIntensity(patterns, channels) {
        return {
            current: this.calculateCurrentIntensity(patterns, channels),
            historical: this.trackHistoricalIntensity(patterns),
            projected: this.projectFutureIntensity(patterns, channels)
        };
    }
}
exports.DynamicFlowAnalyzer = DynamicFlowAnalyzer;
