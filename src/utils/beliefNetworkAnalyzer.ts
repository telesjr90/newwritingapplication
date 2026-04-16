export class BeliefNetworkAnalyzer {
    private readonly networkMetrics: NetworkMetricsCalculator;
    private readonly propagationSimulator: BeliefPropagationSimulator;

    constructor() {
        this.networkMetrics = new NetworkMetricsCalculator();
        this.propagationSimulator = new BeliefPropagationSimulator();
    }

    async constructNetwork(beliefs: Belief[]): Promise<BeliefNetwork> {
        const nodes = this.createNodes(beliefs);
        const connections = await this.identifyConnections(nodes);
        
        return {
            nodes,
            connections,
            metrics: this.calculateMetrics(nodes, connections),
            dynamics: await this.analyzeDynamics(nodes, connections)
        };
    }

    private createNodes(beliefs: Belief[]): BeliefNode[] {
        return beliefs.map(belief => ({
            id: belief.id,
            belief,
            strength: this.calculateBeliefStrength(belief),
            influence: this.calculateNodeInfluence(belief),
            connections: new Set<string>()
        }));
    }

    private async identifyConnections(
        nodes: BeliefNode[]
    ): Promise<BeliefConnection[]> {
        const connections: BeliefConnection[] = [];

        for (const node of nodes) {
            const relatedNodes = await this.findRelatedNodes(node, nodes);
            
            for (const related of relatedNodes) {
                connections.push({
                    source: node.id,
                    target: related.id,
                    strength: this.calculateConnectionStrength(node, related),
                    type: this.determineConnectionType(node, related),
                    influence: this.calculateConnectionInfluence(node, related)
                });
            }
        }

        return this.pruneWeakConnections(connections);
    }

    private async analyzeDynamics(
        nodes: BeliefNode[],
        connections: BeliefConnection[]
    ): Promise<NetworkDynamics> {
        const propagationPatterns = await this.propagationSimulator
            .simulatePropagation(nodes, connections);

        return {
            changePatterns: this.identifyChangePatterns(propagationPatterns),
            propagationSpeed: this.calculatePropagationSpeed(propagationPatterns),
            resistancePoints: this.identifyResistancePoints(nodes, connections)
        };
    }
} 