"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BeliefGraphOptimizer = void 0;
class BeliefGraphOptimizer {
    constructor(config = {}) {
        this.lastOptimization = 0;
        this.OPTIMIZATION_INTERVAL = 1000; // 1 second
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
    optimizeForViewport(beliefs, relations, viewport) {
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
        const { optimizedNodes, optimizedRelations } = this.clusterIfNeeded(visibleNodes, relations, detailLevel);
        // Update metrics
        this.updateMetrics(optimizedNodes.length);
        return {
            beliefs: optimizedNodes,
            relations: optimizedRelations,
            detailLevel
        };
    }
    calculateVisibleArea(viewport) {
        const halfWidth = (viewport.width / viewport.scale) / 2;
        const halfHeight = (viewport.height / viewport.scale) / 2;
        return {
            left: viewport.center.x - halfWidth,
            right: viewport.center.x + halfWidth,
            top: viewport.center.y - halfHeight,
            bottom: viewport.center.y + halfHeight
        };
    }
    filterVisibleNodes(nodes, visibleArea) {
        return nodes.filter(node => {
            const x = node.position?.x || 0;
            const y = node.position?.y || 0;
            return x >= visibleArea.left &&
                x <= visibleArea.right &&
                y >= visibleArea.top &&
                y <= visibleArea.bottom;
        });
    }
    calculateDetailLevel(visibleNodeCount) {
        if (visibleNodeCount <= this.config.maxNodesPerView * 0.3) {
            return this.config.detailLevels.high;
        }
        else if (visibleNodeCount <= this.config.maxNodesPerView * 0.6) {
            return this.config.detailLevels.medium;
        }
        return this.config.detailLevels.low;
    }
    clusterIfNeeded(nodes, relations, detailLevel) {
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
    clusterNodes(nodes, relations) {
        // Simple clustering based on node proximity and relation strength
        const clusters = new Map();
        const processed = new Set();
        nodes.forEach(node => {
            if (processed.has(node.id))
                return;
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
    findClusterForNode(node, allNodes, relations) {
        const cluster = [node];
        const queue = [node];
        const visited = new Set([node.id]);
        while (queue.length > 0) {
            const current = queue.shift();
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
    findStrongNeighbors(node, allNodes, relations) {
        return relations
            .filter(r => (r.sourceId === node.id || r.targetId === node.id) &&
            r.strength >= this.config.clusterThreshold)
            .map(r => {
            const neighborId = r.sourceId === node.id ? r.targetId : r.sourceId;
            return allNodes.find(n => n.id === neighborId);
        })
            .filter(Boolean);
    }
    calculateClusterStrength(nodes) {
        return nodes.reduce((sum, node) => sum + node.strength, 0) / nodes.length;
    }
    findDominantDomain(nodes) {
        const domainCounts = new Map();
        nodes.forEach(node => {
            const count = domainCounts.get(node.context.domain) || 0;
            domainCounts.set(node.context.domain, count + 1);
        });
        return Array.from(domainCounts.entries())
            .sort((a, b) => b[1] - a[1])[0][0];
    }
    calculateClusterConfidence(nodes) {
        return nodes.reduce((sum, node) => sum + node.context.confidence, 0) / nodes.length;
    }
    generateClusterRelations(clusters, originalRelations) {
        // Implementation for generating relations between clusters
        return [];
    }
    updateMetrics(visibleNodeCount) {
        this.metrics.visibleNodes = visibleNodeCount;
        // Additional metrics updates would go here
    }
    getMetrics() {
        return { ...this.metrics };
    }
}
exports.BeliefGraphOptimizer = BeliefGraphOptimizer;
