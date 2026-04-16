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
exports.BeliefGraphRenderer = void 0;
const d3 = __importStar(require("d3"));
class BeliefGraphRenderer {
    constructor(container, config = {}) {
        this.config = {
            width: 800,
            height: 600,
            nodeRadius: 10,
            linkDistance: 100,
            colors: {
                node: '#4a90e2',
                link: '#999',
                text: '#333',
                highlight: '#ff6b6b'
            },
            ...config
        };
        this.svg = d3.select(container)
            .append('svg')
            .attr('width', this.config.width)
            .attr('height', this.config.height)
            .attr('data-testid', 'belief-graph-svg');
        this.simulation = d3.forceSimulation()
            .force('link', d3.forceLink().distance(this.config.linkDistance))
            .force('charge', d3.forceManyBody().strength(-300))
            .force('center', d3.forceCenter(this.config.width / 2, this.config.height / 2));
    }
    render(beliefs, relations) {
        // Clear previous render
        this.svg.selectAll('*').remove();
        // Create arrow marker for directed edges
        this.svg.append('defs').append('marker')
            .attr('id', 'arrowhead')
            .attr('viewBox', '-0 -5 10 10')
            .attr('refX', 20)
            .attr('refY', 0)
            .attr('orient', 'auto')
            .attr('markerWidth', 6)
            .attr('markerHeight', 6)
            .append('path')
            .attr('d', 'M0,-5L10,0L0,5')
            .attr('fill', this.config.colors.link);
        // Create links
        const links = this.svg.append('g')
            .selectAll('line')
            .data(relations)
            .enter()
            .append('line')
            .attr('stroke', this.config.colors.link)
            .attr('stroke-width', d => d.strength * 2)
            .attr('marker-end', 'url(#arrowhead)');
        // Create nodes
        const nodes = this.svg.append('g')
            .selectAll('circle')
            .data(beliefs)
            .enter()
            .append('circle')
            .attr('r', this.config.nodeRadius)
            .attr('fill', this.config.colors.node)
            .attr('data-testid', d => `node-${d.id}`);
        // Add node labels
        const labels = this.svg.append('g')
            .selectAll('text')
            .data(beliefs)
            .enter()
            .append('text')
            .text(d => d.id)
            .attr('font-size', '12px')
            .attr('fill', this.config.colors.text)
            .attr('dx', 15)
            .attr('dy', 4);
        // Configure simulation
        this.simulation
            .nodes(beliefs)
            .force('link', d3.forceLink(relations)
            .id((d) => d.id)
            .distance(this.config.linkDistance));
        // Update positions on tick
        this.simulation.on('tick', () => {
            links
                .attr('x1', d => d.source.x)
                .attr('y1', d => d.source.y)
                .attr('x2', d => d.target.x)
                .attr('y2', d => d.target.y);
            nodes
                .attr('cx', d => d.x)
                .attr('cy', d => d.y);
            labels
                .attr('x', d => d.x)
                .attr('y', d => d.y);
        });
        // Add zoom behavior
        const zoom = d3.zoom()
            .scaleExtent([0.1, 4])
            .on('zoom', (event) => {
            this.svg.selectAll('g').attr('transform', event.transform);
        });
        this.svg.call(zoom);
    }
    highlightNode(nodeId) {
        this.svg.selectAll('circle')
            .attr('fill', d => d.id === nodeId
            ? this.config.colors.highlight
            : this.config.colors.node);
    }
    resize(width, height) {
        this.config.width = width;
        this.config.height = height;
        this.svg
            .attr('width', width)
            .attr('height', height);
        this.simulation
            .force('center', d3.forceCenter(width / 2, height / 2))
            .restart();
    }
    dispose() {
        this.simulation.stop();
        this.svg.remove();
    }
}
exports.BeliefGraphRenderer = BeliefGraphRenderer;
