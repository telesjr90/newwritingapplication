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
exports.BeliefGraph = void 0;
const react_1 = __importStar(require("react"));
const d3 = __importStar(require("d3"));
const useResizeObserver_1 = require("../../hooks/useResizeObserver");
const BeliefGraph = ({ beliefs, relations, onNodeSelect, onRelationSelect, viewMode = '2d', interactionMode = 'pan', theme = 'light' }) => {
    const svgRef = (0, react_1.useRef)(null);
    const containerRef = (0, react_1.useRef)(null);
    const dimensions = (0, useResizeObserver_1.useResizeObserver)(containerRef);
    const [transform, setTransform] = (0, react_1.useState)(d3.zoomIdentity);
    const [selectedNode, setSelectedNode] = (0, react_1.useState)(null);
    (0, react_1.useEffect)(() => {
        if (!svgRef.current || !dimensions)
            return;
        const svg = d3.select(svgRef.current);
        const { width, height } = dimensions;
        // Clear previous rendering
        svg.selectAll('*').remove();
        // Create main container group with zoom behavior
        const g = svg.append('g')
            .attr('class', 'graph-container');
        // Setup force simulation
        const simulation = d3.forceSimulation(beliefs)
            .force('link', d3.forceLink(relations)
            .id((d) => d.id)
            .distance(100))
            .force('charge', d3.forceManyBody().strength(-200))
            .force('center', d3.forceCenter(width / 2, height / 2))
            .force('collision', d3.forceCollide().radius(30));
        // Create arrow markers for directed edges
        svg.append('defs').selectAll('marker')
            .data(['end'])
            .join('marker')
            .attr('id', 'arrow')
            .attr('viewBox', '0 -5 10 10')
            .attr('refX', 15)
            .attr('refY', 0)
            .attr('markerWidth', 6)
            .attr('markerHeight', 6)
            .attr('orient', 'auto')
            .append('path')
            .attr('d', 'M0,-5L10,0L0,5')
            .attr('fill', theme === 'light' ? '#666' : '#999');
        // Create edges
        const links = g.append('g')
            .attr('class', 'links')
            .selectAll('line')
            .data(relations)
            .join('line')
            .attr('stroke', theme === 'light' ? '#999' : '#666')
            .attr('stroke-width', d => Math.sqrt(d.strength || 1))
            .attr('marker-end', 'url(#arrow)')
            .on('click', (event, d) => {
            event.stopPropagation();
            onRelationSelect?.(d);
        });
        // Create nodes
        const nodes = g.append('g')
            .attr('class', 'nodes')
            .selectAll('g')
            .data(beliefs)
            .join('g')
            .attr('class', 'node')
            .call(d3.drag()
            .on('start', dragStarted)
            .on('drag', dragged)
            .on('end', dragEnded));
        // Add circles for nodes
        nodes.append('circle')
            .attr('r', 10)
            .attr('fill', d => getNodeColor(d))
            .attr('stroke', theme === 'light' ? '#fff' : '#000')
            .attr('stroke-width', 2);
        // Add labels
        nodes.append('text')
            .text(d => d.id)
            .attr('x', 12)
            .attr('y', 3)
            .attr('fill', theme === 'light' ? '#333' : '#ccc');
        // Setup zoom behavior
        const zoom = d3.zoom()
            .scaleExtent([0.1, 4])
            .on('zoom', (event) => {
            g.attr('transform', event.transform.toString());
            setTransform(event.transform);
        });
        svg.call(zoom);
        // Simulation tick handler
        simulation.on('tick', () => {
            links
                .attr('x1', d => d.source.x)
                .attr('y1', d => d.source.y)
                .attr('x2', d => d.target.x)
                .attr('y2', d => d.target.y);
            nodes
                .attr('transform', d => `translate(${d.x},${d.y})`);
        });
        // Drag handlers
        function dragStarted(event) {
            if (!event.active)
                simulation.alphaTarget(0.3).restart();
            event.subject.fx = event.subject.x;
            event.subject.fy = event.subject.y;
        }
        function dragged(event) {
            event.subject.fx = event.x;
            event.subject.fy = event.y;
        }
        function dragEnded(event) {
            if (!event.active)
                simulation.alphaTarget(0);
            event.subject.fx = null;
            event.subject.fy = null;
        }
        // Node selection handler
        nodes.on('click', (event, d) => {
            event.stopPropagation();
            setSelectedNode(d.id);
            onNodeSelect?.(d);
        });
        // Cleanup
        return () => {
            simulation.stop();
        };
    }, [beliefs, relations, dimensions, theme, onNodeSelect, onRelationSelect]);
    return (<div ref={containerRef} className="belief-graph-container" style={{ width: '100%', height: '100%' }}>
      <svg ref={svgRef} style={{
            width: '100%',
            height: '100%',
            overflow: 'visible',
        }}/>
      {selectedNode && (<div className="node-details">
          {/* Node details panel */}
        </div>)}
    </div>);
};
exports.BeliefGraph = BeliefGraph;
function getNodeColor(node) {
    // Implement color mapping based on node properties
    return '#1e88e5';
}
