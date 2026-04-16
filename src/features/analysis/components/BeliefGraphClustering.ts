import { BeliefNode, BeliefRelation } from '@/features/analysis/components/types/belief';
import { BeliefGraphRenderer } from '@/features/analysis/components/BeliefGraphRenderer';
import * as d3 from 'd3';

interface ClusterConfig {
  minClusterSize: number;
  maxClusters: number;
  clusterPadding: number;
  enableAutoCluster: boolean;
  clusterColors: string[];
  labelPosition: 'center' | 'top' | 'bottom';
}

interface Cluster {
  id: string;
  nodes: BeliefNode[];
  center: { x: number; y: number };
  radius: number;
  color: string;
}

export class BeliefGraphClustering {
  private renderer: BeliefGraphRenderer;
  private config: ClusterConfig;
  private clusters: Map<string, Cluster>;
  private forceSimulation: d3.Simulation<d3.SimulationNodeDatum, undefined>;

  constructor(
    renderer: BeliefGraphRenderer,
    config: Partial<ClusterConfig> = {}
  ) {
    this.renderer = renderer;
    this.config = {
      minClusterSize: 3,
      maxClusters: 10,
      clusterPadding: 20,
      enableAutoCluster: true,
      clusterColors: d3.schemeCategory10,
      labelPosition: 'top',
      ...config
    };
    this.clusters = new Map();
    this.initializeForceSimulation();
  }

  updateClustering(
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): void {
    // Clear existing clusters
    this.clusters.clear();

    // Group nodes into clusters based on relations and domain
    const clusters = this.detectClusters(beliefs, relations);
    
    // Update visual representation
    this.updateClusterVisualization(clusters);
    
    // Apply force simulation to position clusters
    this.applyForceLayout(clusters);
  }

  private detectClusters(
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): Cluster[] {
    const domains = new Map<string, BeliefNode[]>();
    
    // Group by domain first
    beliefs.forEach(node => {
      const domain = node.context.domain;
      if (!domains.has(domain)) {
        domains.set(domain, []);
      }
      domains.get(domain)!.push(node);
    });

    // Create clusters from domain groups
    const clusters: Cluster[] = [];
    let colorIndex = 0;

    domains.forEach((nodes, domain) => {
      if (nodes.length >= this.config.minClusterSize) {
        const subClusters = this.subdivideByRelations(nodes, relations);
        subClusters.forEach(subCluster => {
          if (subCluster.length >= this.config.minClusterSize) {
            clusters.push({
              id: `cluster_${domain}_${clusters.length}`,
              nodes: subCluster,
              center: this.calculateCenter(subCluster),
              radius: this.calculateRadius(subCluster),
              color: this.config.clusterColors[colorIndex % this.config.clusterColors.length]
            });
            colorIndex++;
          }
        });
      }
    });

    return clusters.slice(0, this.config.maxClusters);
  }

  private subdivideByRelations(
    nodes: BeliefNode[],
    relations: BeliefRelation[]
  ): BeliefNode[][] {
    const subClusters: BeliefNode[][] = [];
    const visited = new Set<string>();

    nodes.forEach(node => {
      if (visited.has(node.id)) {return;}

      const cluster = this.findConnectedNodes(node, nodes, relations);
      cluster.forEach(n => visited.add(n.id));
      subClusters.push(cluster);
    });

    return subClusters;
  }

  private findConnectedNodes(
    startNode: BeliefNode,
    allNodes: BeliefNode[],
    relations: BeliefRelation[]
  ): BeliefNode[] {
    const cluster: BeliefNode[] = [startNode];
    const queue: BeliefNode[] = [startNode];
    const visited = new Set<string>([startNode.id]);

    while (queue.length > 0) {
      const current = queue.shift()!;
      const neighbors = this.findNeighbors(current, allNodes, relations);

      neighbors.forEach(neighbor => {
        if (!visited.has(neighbor.id)) {
          visited.add(neighbor.id);
          queue.push(neighbor);
          cluster.push(neighbor);
        }
      });
    }

    return cluster;
  }

  private findNeighbors(
    node: BeliefNode,
    allNodes: BeliefNode[],
    relations: BeliefRelation[]
  ): BeliefNode[] {
    return relations
      .filter(r => r.sourceId === node.id || r.targetId === node.id)
      .map(r => {
        const neighborId = r.sourceId === node.id ? r.targetId : r.sourceId;
        return allNodes.find(n => n.id === neighborId)!;
      })
      .filter(Boolean);
  }

  private calculateCenter(nodes: BeliefNode[]): { x: number; y: number } {
    const sum = nodes.reduce(
      (acc, node) => ({
        x: acc.x + (node.position?.x || 0),
        y: acc.y + (node.position?.y || 0)
      }),
      { x: 0, y: 0 }
    );

    return {
      x: sum.x / nodes.length,
      y: sum.y / nodes.length
    };
  }

  private calculateRadius(nodes: BeliefNode[]): number {
    const center = this.calculateCenter(nodes);
    return Math.max(
      ...nodes.map(node =>
        Math.sqrt(
          Math.pow((node.position?.x || 0) - center.x, 2) +
          Math.pow((node.position?.y || 0) - center.y, 2)
        )
      )
    ) + this.config.clusterPadding;
  }

  private updateClusterVisualization(clusters: Cluster[]): void {
    clusters.forEach(cluster => {
      this.clusters.set(cluster.id, cluster);
      this.renderer.addCluster({
        id: cluster.id,
        nodes: cluster.nodes.map(n => n.id),
        color: cluster.color,
        center: cluster.center,
        radius: cluster.radius,
        label: `Cluster: ${cluster.nodes[0].context.domain}`
      });
    });
  }

  private initializeForceSimulation(): void {
    this.forceSimulation = d3.forceSimulation()
      .force('collision', d3.forceCollide().radius(d => (d as any).radius))
      .force('center', d3.forceCenter())
      .force('charge', d3.forceManyBody().strength(-100))
      .on('tick', () => this.onSimulationTick());
  }

  private applyForceLayout(clusters: Cluster[]): void {
    this.forceSimulation
      .nodes(clusters as d3.SimulationNodeDatum[])
      .alpha(1)
      .restart();
  }

  private onSimulationTick(): void {
    this.clusters.forEach(cluster => {
      this.renderer.updateClusterPosition(cluster.id, {
        x: (cluster as any).x,
        y: (cluster as any).y
      });
    });
  }

  dispose(): void {
    this.forceSimulation.stop();
    this.clusters.clear();
  }
} 
