"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RelationshipDynamicsAnalyzer = void 0;
class RelationshipDynamicsAnalyzer {
    constructor() {
        this.flowAnalyzer = new DynamicFlowAnalyzer();
        this.tensionAnalyzer = new TensionAnalyzer();
        this.equilibriumAnalyzer = new EquilibriumAnalyzer();
        this.disruptionAnalyzer = new DisruptionAnalyzer();
    }
    async analyzeDynamics(relationships, context) {
        const flows = await this.analyzeFlows(relationships);
        const tensions = await this.analyzeTensions(relationships, flows);
        const equilibrium = await this.analyzeEquilibrium(relationships, tensions);
        const disruptions = await this.analyzeDisruptions(relationships, equilibrium);
        return {
            flows,
            tensions,
            equilibrium,
            disruptions,
            metrics: this.calculateMetrics(flows, tensions, equilibrium, disruptions)
        };
    }
    async analyzeFlows(relationships) {
        const patterns = await this.flowAnalyzer.identifyPatterns(relationships);
        const channels = this.flowAnalyzer.mapChannels(relationships);
        return {
            patterns,
            channels,
            intensity: this.calculateFlowIntensity(patterns, channels),
            characteristics: this.analyzeFlowCharacteristics(patterns, channels)
        };
    }
    async analyzeTensions(relationships, flows) {
        const points = await this.tensionAnalyzer.identifyPoints(relationships, flows);
        const networks = this.tensionAnalyzer.constructNetworks(points);
        return {
            points,
            networks,
            resolution: this.analyzeTensionResolution(points, networks),
            patterns: this.identifyTensionPatterns(points, networks)
        };
    }
    async analyzeEquilibrium(relationships, tensions) {
        return this.equilibriumAnalyzer.analyzeEquilibrium(relationships, tensions);
    }
}
exports.RelationshipDynamicsAnalyzer = RelationshipDynamicsAnalyzer;
