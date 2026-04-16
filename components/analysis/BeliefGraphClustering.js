"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.BeliefGraphClustering = void 0;
const d3 = __importStar(require("d3"));
class BeliefGraphClustering {
    constructor(renderer, config = {}) {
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
    updateClustering(beliefs, relations) {
        // Clear existing clusters
        this.clusters.clear();
        // Group nodes into clusters based on relations and domain
        const clusters = this.detectClusters(beliefs, relations);
        // Update visual representation
        this.updateClusterVisualization(clusters);
        // Apply force simulation to position clusters
        this.applyForceLayout(clusters);
    }
    detectClusters(beliefs, relations) {
        const domains = new Map();
        // Group by domain first
        beliefs.forEach(node => {
            const domain = node.context.domain;
            if (!domains.has(domain)) {
                domains.set(domain, []);
            }
            domains.get(domain).push(node);
        });
        // Create clusters from domain groups
        const clusters = [];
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
    subdivideByRelations(nodes, relations) {
        const subClusters = [];
        const visited = new Set();
        nodes.forEach(node => {
            if (visited.has(node.id))
                return;
            const cluster = this.findConnectedNodes(node, nodes, relations);
            cluster.forEach(n => visited.add(n.id));
            subClusters.push(cluster);
        });
        return subClusters;
    }
    findConnectedNodes(startNode, allNodes, relations) {
        const cluster = [startNode];
        const queue = [startNode];
        const visited = new Set([startNode.id]);
        while (queue.length > 0) {
            const current = queue.shift();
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
    findNeighbors(node, allNodes, relations) {
        return relations
            .filter(r => r.sourceId === node.id || r.targetId === node.id)
            .map(r => {
            const neighborId = r.sourceId === node.id ? r.targetId : r.sourceId;
            return allNodes.find(n => n.id === neighborId);
        })
            .filter(Boolean);
    }
    calculateCenter(nodes) {
        const sum = nodes.reduce((acc, node) => ({
            x: acc.x + (node.position?.x || 0),
            y: acc.y + (node.position?.y || 0)
        }), { x: 0, y: 0 });
        return {
            x: sum.x / nodes.length,
            y: sum.y / nodes.length
        };
    }
    calculateRadius(nodes) {
        const center = this.calculateCenter(nodes);
        return Math.max(...nodes.map(node => Math.sqrt(Math.pow((node.position?.x || 0) - center.x, 2) +
            Math.pow((node.position?.y || 0) - center.y, 2)))) + this.config.clusterPadding;
    }
    updateClusterVisualization(clusters) {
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
    initializeForceSimulation() {
        this.forceSimulation = d3.forceSimulation()
            .force('collision', d3.forceCollide().radius(d => d.radius))
            .force('center', d3.forceCenter())
            .force('charge', d3.forceManyBody().strength(-100))
            .on('tick', () => this.onSimulationTick());
    }
    applyForceLayout(clusters) {
        this.forceSimulation
            .nodes(clusters)
            .alpha(1)
            .restart();
    }
    onSimulationTick() {
        this.clusters.forEach(cluster => {
            this.renderer.updateClusterPosition(cluster.id, {
                x: cluster.x,
                y: cluster.y
            });
        });
    }
    dispose() {
        this.forceSimulation.stop();
        this.clusters.clear();
    }
}
exports.BeliefGraphClustering = BeliefGraphClustering;
