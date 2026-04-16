"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RelationshipPatternDetector = void 0;
class RelationshipPatternDetector {
    constructor() {
        this.patternLibrary = this.initializePatternLibrary();
        this.significanceThresholds = this.defineThresholds();
    }
    detectPatterns(relationships) {
        const patterns = [];
        const domainGroups = this.groupRelationships(relationships);
        for (const group of domainGroups) {
            const groupPatterns = this.analyzeGroup(group);
            patterns.push(...this.validatePatterns(groupPatterns));
        }
        return this.rankPatterns(patterns);
    }
    analyzeGroup(group) {
        const patterns = [];
        // Analyze direct patterns
        patterns.push(...this.findDirectPatterns(group));
        // Analyze emergent patterns
        patterns.push(...this.findEmergentPatterns(group));
        // Analyze meta-patterns
        patterns.push(...this.findMetaPatterns(patterns));
        return patterns;
    }
    findDirectPatterns(group) {
        return Array.from(this.patternLibrary.values())
            .map(template => this.matchPattern(group, template))
            .filter(pattern => pattern.significance > this.significanceThresholds.direct);
    }
    matchPattern(group, template) {
        const manifestations = this.findManifestations(group, template);
        const characteristics = this.analyzePatternCharacteristics(manifestations, template);
        return {
            type: template.type,
            frequency: this.calculateFrequency(manifestations),
            significance: this.calculateSignificance(characteristics),
            domains: new Set(group.domains),
            characteristics,
            manifestations
        };
    }
}
exports.RelationshipPatternDetector = RelationshipPatternDetector;
