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
exports.ProcessGraph = void 0;
const react_1 = __importStar(require("react"));
const d3 = __importStar(require("d3"));
const ProcessGraph = ({ nodes, edges, selectedNodeId, onNodeSelect, className = '' }) => {
    const svgRef = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(() => {
        if (!svgRef.current || nodes.length === 0)
            return;
        const width = svgRef.current.clientWidth;
        const height = svgRef.current.clientHeight;
        const svg = d3.select(svgRef.current);
        // Clear previous content
        svg.selectAll('*').remove();
        // Create DAG layout
        const dag = d3.dagStratify()
            .id((d) => d.id)
            .parentIds((d) => d.parentIds)(nodes);
        const layout = d3.sugiyama()
            .size([width - 100, height - 100])
            .nodeSize([150, 100])
            .layering(d3.layeringSimplex())
            .decross(d3.decrossOpt())
            .coord(d3.coordCenter());
        const { nodes: layoutNodes, edges: layoutEdges } = layout(dag);
        // Create edges
        svg.append('g')
            .selectAll('path')
            .data(layoutEdges)
            .join('path')
            .attr('d', d3.line()
            .x(d => d.x + 50)
            .y(d => d.y + 50)
            .curve(d3.curveCatmullRom))
            .attr('fill', 'none')
            .attr('stroke', '#94a3b8')
            .attr('stroke-width', 1.5)
            .attr('marker-end', 'url(#arrow)');
        // Create arrow marker
        svg.append('defs').append('marker')
            .attr('id', 'arrow')
            .attr('viewBox', '0 -5 10 10')
            .attr('refX', 8)
            .attr('refY', 0)
            .attr('markerWidth', 6)
            .attr('markerHeight', 6)
            .attr('orient', 'auto')
            .append('path')
            .attr('d', 'M0,-5L10,0L0,5')
            .attr('fill', '#94a3b8');
        // Create nodes
        const nodeGroups = svg.append('g')
            .selectAll('g')
            .data(layoutNodes)
            .join('g')
            .attr('transform', d => `translate(${d.x + 50},${d.y + 50})`);
        // Add node rectangles
        nodeGroups.append('rect')
            .attr('x', -70)
            .attr('y', -30)
            .attr('width', 140)
            .attr('height', 60)
            .attr('rx', 8)
            .attr('fill', 'white')
            .attr('stroke', d => d.data.id === selectedNodeId ? '#2563eb' : '#e5e7eb')
            .attr('stroke-width', d => d.data.id === selectedNodeId ? 2 : 1)
            .on('click', (event, d) => {
            if (d.data.id)
                onNodeSelect?.(d.data.id);
        });
        // Add node labels
        nodeGroups.append('text')
            .attr('text-anchor', 'middle')
            .attr('dy', '-0.5em')
            .attr('fill', '#374151')
            .attr('font-size', '12px')
            .attr('font-weight', 'medium')
            .text(d => d.data.name);
        nodeGroups.append('text')
            .attr('text-anchor', 'middle')
            .attr('dy', '1em')
            .attr('fill', '#6b7280')
            .attr('font-size', '10px')
            .text(d => d.data.type);
    }, [nodes, edges, selectedNodeId, onNodeSelect]);
    return (<div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Process Flow</h3>
      <div className="relative w-full h-[600px]">
        <svg ref={svgRef} className="w-full h-full" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid meet"/>
      </div>
    </div>);
};
exports.ProcessGraph = ProcessGraph;
