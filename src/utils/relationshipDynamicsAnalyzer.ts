import {
    RelationshipDynamicsAnalysis,
    DynamicFlowAnalysis,
    TensionAnalysis,
    EquilibriumAnalysis,
    DisruptionAnalysis
} from '@/utils/types/relationshipDynamics';

export class RelationshipDynamicsAnalyzer {
    private flowAnalyzer: DynamicFlowAnalyzer;
    private tensionAnalyzer: TensionAnalyzer;
    private equilibriumAnalyzer: EquilibriumAnalyzer;
    private disruptionAnalyzer: DisruptionAnalyzer;

    constructor() {
        this.flowAnalyzer = new DynamicFlowAnalyzer();
        this.tensionAnalyzer = new TensionAnalyzer();
        this.equilibriumAnalyzer = new EquilibriumAnalyzer();
        this.disruptionAnalyzer = new DisruptionAnalyzer();
    }

    async analyzeDynamics(
        relationships: EnhancedDomainRelationship[],
        context: StoryContext
    ): Promise<RelationshipDynamicsAnalysis> {
        const flows = await this.analyzeFlows(relationships);
        const tensions = await this.analyzeTensions(relationships, flows);
        const equilibrium = await this.analyzeEquilibrium(relationships, tensions);
        const disruptions = await this.analyzeDisruptions(
            relationships,
            equilibrium
        );

        return {
            flows,
            tensions,
            equilibrium,
            disruptions,
            metrics: this.calculateMetrics(flows, tensions, equilibrium, disruptions)
        };
    }

    private async analyzeFlows(
        relationships: EnhancedDomainRelationship[]
    ): Promise<DynamicFlowAnalysis> {
        const patterns = await this.flowAnalyzer.identifyPatterns(relationships);
        const channels = this.flowAnalyzer.mapChannels(relationships);

        return {
            patterns,
            channels,
            intensity: this.calculateFlowIntensity(patterns, channels),
            characteristics: this.analyzeFlowCharacteristics(patterns, channels)
        };
    }

    private async analyzeTensions(
        relationships: EnhancedDomainRelationship[],
        flows: DynamicFlowAnalysis
    ): Promise<TensionAnalysis> {
        const points = await this.tensionAnalyzer.identifyPoints(
            relationships,
            flows
        );
        const networks = this.tensionAnalyzer.constructNetworks(points);

        return {
            points,
            networks,
            resolution: this.analyzeTensionResolution(points, networks),
            patterns: this.identifyTensionPatterns(points, networks)
        };
    }

    private async analyzeEquilibrium(
        relationships: EnhancedDomainRelationship[],
        tensions: TensionAnalysis
    ): Promise<EquilibriumAnalysis> {
        return this.equilibriumAnalyzer.analyzeEquilibrium(
            relationships,
            tensions
        );
    }
} 
