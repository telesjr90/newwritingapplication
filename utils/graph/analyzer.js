"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GraphAnalyzer = void 0;
class GraphAnalyzer {
    analyzeSubgraph(nodes) {
        const density = this.calculateDensity(nodes);
        const clustering = this.calculateClusteringCoefficient(nodes);
        const cohesion = this.calculateCohesion(nodes);
        return { density, clustering, cohesion };
    }
    buildLogicalGraph(propositions) {
        const graph = new Map();
        propositions.forEach(({ id, props }) => {
            props.forEach(prop => {
                if (!graph.has(prop)) {
                    graph.set(prop, new Set());
                }
                graph.get(prop)?.add(id);
            });
        });
        return graph;
    }
    findImplications(props, logicalGraph) {
        const implications = new Set();
        const visited = new Set();
        const traverse = (prop) => {
            if (visited.has(prop))
                return;
            visited.add(prop);
            const connected = logicalGraph.get(prop) || new Set();
            connected.forEach(id => {
                implications.add(id);
                traverse(id);
            });
        };
        props.forEach(prop => traverse(prop));
        return Array.from(implications);
    }
    calculateStructuralMetrics(nodes) {
        const density = this.calculateDensity(nodes);
        const clustering = this.calculateClusteringCoefficient(nodes);
        const cohesion = (density + clustering) / 2;
        return { density, clustering, cohesion };
    }
    calculateDensity(nodes) {
        if (nodes.length < 2)
            return 0;
        const maxEdges = (nodes.length * (nodes.length - 1)) / 2;
        const actualEdges = nodes.reduce((sum, node) => sum + node.connections.length, 0) / 2;
        return actualEdges / maxEdges;
    }
    calculateClusteringCoefficient(nodes) {
        if (nodes.length < 3)
            return 0;
        let totalCoefficient = 0;
        let validNodes = 0;
        nodes.forEach(node => {
            if (node.connections.length < 2)
                return;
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
    calculateCohesion(nodes) {
        const density = this.calculateDensity(nodes);
        const clustering = this.calculateClusteringCoefficient(nodes);
        const connectivity = this.calculateConnectivity(nodes);
        return (density * 0.4) + (clustering * 0.4) + (connectivity * 0.2);
    }
    calculateConnectivity(nodes) {
        if (nodes.length < 2)
            return 0;
        const visited = new Set();
        const components = [];
        const dfs = (nodeId, component) => {
            if (visited.has(nodeId))
                return;
            visited.add(nodeId);
            component.add(nodeId);
            const node = nodes.find(n => n.id === nodeId);
            node?.connections.forEach(connectedId => {
                dfs(connectedId, component);
            });
        };
        nodes.forEach(node => {
            if (!visited.has(node.id)) {
                const component = new Set();
                dfs(node.id, component);
                components.push(component);
            }
        });
        return components.length === 1 ? 1 : 1 / components.length;
    }
}
exports.GraphAnalyzer = GraphAnalyzer;
