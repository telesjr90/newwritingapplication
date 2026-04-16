interface GraphMetrics {
  density: number;
  clustering: number;
  cohesion: number;
}

export class GraphAnalyzer {
  analyzeSubgraph(nodes: BeliefNode[]): GraphMetrics {
    const density = this.calculateDensity(nodes);
    const clustering = this.calculateClusteringCoefficient(nodes);
    const cohesion = this.calculateCohesion(nodes);

    return { density, clustering, cohesion };
  }

  buildLogicalGraph(propositions: { id: string; props: string[] }[]): Map<string, Set<string>> {
    const graph = new Map<string, Set<string>>();

    propositions.forEach(({ id, props }) => {
      props.forEach(prop => {
        if (!graph.has(prop)) {
          graph.set(prop, new Set<string>());
        }
        graph.get(prop)?.add(id);
      });
    });

    return graph;
  }

  findImplications(props: string[], logicalGraph: Map<string, Set<string>>): string[] {
    const implications = new Set<string>();
    const visited = new Set<string>();

    const traverse = (prop: string) => {
      if (visited.has(prop)) {return;}
      visited.add(prop);

      const connected = logicalGraph.get(prop) || new Set<string>();
      connected.forEach(id => {
        implications.add(id);
        traverse(id);
      });
    };

    props.forEach(prop => traverse(prop));
    return Array.from(implications);
  }

  calculateStructuralMetrics(nodes: BeliefNode[]): GraphMetrics {
    const density = this.calculateDensity(nodes);
    const clustering = this.calculateClusteringCoefficient(nodes);
    const cohesion = (density + clustering) / 2;

    return { density, clustering, cohesion };
  }

  private calculateDensity(nodes: BeliefNode[]): number {
    if (nodes.length < 2) {return 0;}
    const maxEdges = (nodes.length * (nodes.length - 1)) / 2;
    const actualEdges = nodes.reduce((sum, node) => 
      sum + node.connections.length, 0) / 2;
    return actualEdges / maxEdges;
  }

  private calculateClusteringCoefficient(nodes: BeliefNode[]): number {
    if (nodes.length < 3) {return 0;}

    let totalCoefficient = 0;
    let validNodes = 0;

    nodes.forEach(node => {
      if (node.connections.length < 2) {return;}

      const neighbors = node.connections;
      let triangles = 0;

      for (let i = 0; i < neighbors.length; i++) {
        for (let j = i + 1; j < neighbors.length; j++) {
          const neighbor1 = nodes.find(n => n.id === neighbors[i]);
          const neighbor2 = nodes.find(n => n.id === neighbors[j]);

          if (neighbor1 && neighbor2 && neighbor1.connections.includes(neighbor2.id)) {
            triangles++;
          }
        }
      }

      const possibleTriangles = (neighbors.length * (neighbors.length - 1)) / 2;
      if (possibleTriangles > 0) {
        totalCoefficient += triangles / possibleTriangles;
        validNodes++;
      }
    });

    return validNodes > 0 ? totalCoefficient / validNodes : 0;
  }

  private calculateCohesion(nodes: BeliefNode[]): number {
    const density = this.calculateDensity(nodes);
    const clustering = this.calculateClusteringCoefficient(nodes);
    const connectivity = this.calculateConnectivity(nodes);

    return (density * 0.4) + (clustering * 0.4) + (connectivity * 0.2);
  }

  private calculateConnectivity(nodes: BeliefNode[]): number {
    if (nodes.length < 2) {return 0;}

    const visited = new Set<string>();
    const components: Set<string>[] = [];

    const dfs = (nodeId: string, component: Set<string>) => {
      if (visited.has(nodeId)) {return;}
      visited.add(nodeId);
      component.add(nodeId);

      const node = nodes.find(n => n.id === nodeId);
      node?.connections.forEach(connectedId => {
        dfs(connectedId, component);
      });
    };

    nodes.forEach(node => {
      if (!visited.has(node.id)) {
        const component = new Set<string>();
        dfs(node.id, component);
        components.push(component);
      }
    });

    return components.length === 1 ? 1 : 1 / components.length;
  }
} 