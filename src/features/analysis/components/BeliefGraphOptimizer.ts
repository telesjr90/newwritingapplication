import { BeliefNode, BeliefRelation } from '@/features/analysis/components/types/belief';

interface OptimizationConfig {
  maxNodesPerView: number;
  clusterThreshold: number;
  renderDistance: number;
  detailLevels: {
    high: number;
    medium: number;
    low: number;
  };
}

interface ViewportMetrics {
  fps: number;
  renderTime: number;
  nodeCount: number;
  visibleNodes: number;
}

export class BeliefGraphOptimizer {
  private config: OptimizationConfig;
  private metrics: ViewportMetrics;
  private lastOptimization: number = 0;
  private readonly OPTIMIZATION_INTERVAL = 1000; // 1 second

  constructor(config: Partial<OptimizationConfig> = {}) {
    this.config = {
      maxNodesPerView: 1000,
      clusterThreshold: 0.7,
      renderDistance: 1000,
      detailLevels: {
        high: 1.0,
        medium: 0.6,
        low: 0.3
      },
      ...config
    };

    this.metrics = {
      fps: 60,
      renderTime: 0,
      nodeCount: 0,
      visibleNodes: 0
    };
  }

  optimizeForViewport(
    beliefs: BeliefNode[],
    relations: BeliefRelation[],
    viewport: {
      width: number;
      height: number;
      scale: number;
      center: { x: number; y: number };
    }
  ): {
    beliefs: BeliefNode[];
    relations: BeliefRelation[];
    detailLevel: number;
  } {
    const now = Date.now();
    if (now - this.lastOptimization < this.OPTIMIZATION_INTERVAL) {
      return { beliefs, relations, detailLevel: 1 };
    }
    this.lastOptimization = now;

    // Calculate visible area
    const visibleArea = this.calculateVisibleArea(viewport);
    
    // Filter nodes by visibility
    const visibleNodes = this.filterVisibleNodes(beliefs, visibleArea);
    
    // Determine detail level based on node count and performance
    const detailLevel = this.calculateDetailLevel(visibleNodes.length);
    
    // Cluster nodes if necessary
    const { optimizedNodes, optimizedRelations } = this.clusterIfNeeded(
      visibleNodes,
      relations,
      detailLevel
    );

    // Update metrics
    this.updateMetrics(optimizedNodes.length);

    return {
      beliefs: optimizedNodes,
      relations: optimizedRelations,
      detailLevel
    };
  }

  private calculateVisibleArea(viewport: {
    width: number;
    height: number;
    scale: number;
    center: { x: number; y: number };
  }): {
    left: number;
    right: number;
    top: number;
    bottom: number;
  } {
    const halfWidth = (viewport.width / viewport.scale) / 2;
    const halfHeight = (viewport.height / viewport.scale) / 2;

    return {
      left: viewport.center.x - halfWidth,
      right: viewport.center.x + halfWidth,
      top: viewport.center.y - halfHeight,
      bottom: viewport.center.y + halfHeight
    };
  }

  private filterVisibleNodes(
    nodes: BeliefNode[],
    visibleArea: { left: number; right: number; top: number; bottom: number }
  ): BeliefNode[] {
    return nodes.filter(node => {
      const x = node.position?.x || 0;
      const y = node.position?.y || 0;
      return x >= visibleArea.left &&
             x <= visibleArea.right &&
             y >= visibleArea.top &&
             y <= visibleArea.bottom;
    });
  }

  private calculateDetailLevel(visibleNodeCount: number): number {
    if (visibleNodeCount <= this.config.maxNodesPerView * 0.3) {
      return this.config.detailLevels.high;
    } else if (visibleNodeCount <= this.config.maxNodesPerView * 0.6) {
      return this.config.detailLevels.medium;
    }
    return this.config.detailLevels.low;
  }

  private clusterIfNeeded(
    nodes: BeliefNode[],
    relations: BeliefRelation[],
    detailLevel: number
  ): {
    optimizedNodes: BeliefNode[];
    optimizedRelations: BeliefRelation[];
  } {
    if (nodes.length <= this.config.maxNodesPerView) {
      return { optimizedNodes: nodes, optimizedRelations: relations };
    }

    // Implement clustering logic here
    const clusters = this.clusterNodes(nodes, relations);
    const clusterRelations = this.generateClusterRelations(clusters, relations);

    return {
      optimizedNodes: clusters,
      optimizedRelations: clusterRelations
    };
  }

  private clusterNodes(
    nodes: BeliefNode[],
    relations: BeliefRelation[]
  ): BeliefNode[] {
    // Simple clustering based on node proximity and relation strength
    const clusters: Map<string, BeliefNode[]> = new Map();
    const processed = new Set<string>();

    nodes.forEach(node => {
      if (processed.has(node.id)) {return;}

      const cluster = this.findClusterForNode(node, nodes, relations);
      const clusterId = `cluster_${node.id}`;
      clusters.set(clusterId, cluster);
      cluster.forEach(n => processed.add(n.id));
    });

    // Convert clusters to representative nodes
    return Array.from(clusters.entries()).map(([id, clusterNodes]) => ({
      id,
      type: 'cluster',
      strength: this.calculateClusterStrength(clusterNodes),
      context: {
        domain: this.findDominantDomain(clusterNodes),
        confidence: this.calculateClusterConfidence(clusterNodes)
      }
    }));
  }

  private findClusterForNode(
    node: BeliefNode,
    allNodes: BeliefNode[],
    relations: BeliefRelation[]
  ): BeliefNode[] {
    const cluster: BeliefNode[] = [node];
    const queue: BeliefNode[] = [node];
    const visited = new Set<string>([node.id]);

    while (queue.length > 0) {
      const current = queue.shift()!;
      const neighbors = this.findStrongNeighbors(current, allNodes, relations);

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

  private findStrongNeighbors(
    node: BeliefNode,
    allNodes: BeliefNode[],
    relations: BeliefRelation[]
  ): BeliefNode[] {
    return relations
      .filter(r => 
        (r.sourceId === node.id || r.targetId === node.id) &&
        r.strength >= this.config.clusterThreshold
      )
      .map(r => {
        const neighborId = r.sourceId === node.id ? r.targetId : r.sourceId;
        return allNodes.find(n => n.id === neighborId)!;
      })
      .filter(Boolean);
  }

  private calculateClusterStrength(nodes: BeliefNode[]): number {
    return nodes.reduce((sum, node) => sum + node.strength, 0) / nodes.length;
  }

  private findDominantDomain(nodes: BeliefNode[]): string {
    const domainCounts = new Map<string, number>();
    nodes.forEach(node => {
      const count = domainCounts.get(node.context.domain) || 0;
      domainCounts.set(node.context.domain, count + 1);
    });

    return Array.from(domainCounts.entries())
      .sort((a, b) => b[1] - a[1])[0][0];
  }

  private calculateClusterConfidence(nodes: BeliefNode[]): number {
    return nodes.reduce((sum, node) => sum + node.context.confidence, 0) / nodes.length;
  }

  private generateClusterRelations(
    clusters: BeliefNode[],
    originalRelations: BeliefRelation[]
  ): BeliefRelation[] {
    // Implementation for generating relations between clusters
    return [];
  }

  private updateMetrics(visibleNodeCount: number): void {
    this.metrics.visibleNodes = visibleNodeCount;
    // Additional metrics updates would go here
  }

  getMetrics(): ViewportMetrics {
    return { ...this.metrics };
  }
} 
