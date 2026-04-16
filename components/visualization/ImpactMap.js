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
exports.ImpactMap = void 0;
const react_1 = __importStar(require("react"));
const react_force_graph_1 = require("react-force-graph");
const framer_motion_1 = require("framer-motion");
const monitoring_1 = require("../../services/monitoring");
const usePerformanceMonitor_1 = require("../../hooks/usePerformanceMonitor");
const ImpactMap = ({ impacts, connections, selectedCategory, onCategorySelect }) => {
    const graphRef = (0, react_1.useRef)(null);
    (0, usePerformanceMonitor_1.usePerformanceMonitor)('ImpactMap');
    // Transform data for visualization
    const graphData = react_1.default.useMemo(() => {
        const nodes = impacts.map(impact => ({
            id: impact.id,
            name: impact.name,
            category: impact.category,
            magnitude: impact.magnitude,
            status: impact.status
        }));
        const links = connections.map(conn => ({
            source: conn.sourceId,
            target: conn.targetId,
            type: conn.type,
            strength: conn.strength
        }));
        return { nodes, links };
    }, [impacts, connections]);
    // Handle node click
    const handleNodeClick = (0, react_1.useCallback)((node) => {
        onCategorySelect(node.category === selectedCategory ? null : node.category);
        monitoring_1.monitoring.logEvent('impact_map_node_clicked', {
            nodeId: node.id,
            category: node.category
        });
    }, [selectedCategory, onCategorySelect]);
    // Get node color based on status and selection
    const getNodeColor = (0, react_1.useCallback)((node) => {
        if (node.category === selectedCategory) {
            return '#3B82F6'; // blue-500
        }
        switch (node.status) {
            case 'active':
                return '#EF4444'; // red-500
            case 'potential':
                return '#F59E0B'; // yellow-500
            case 'mitigated':
                return '#10B981'; // green-500
            default:
                return '#6B7280'; // gray-500
        }
    }, [selectedCategory]);
    // Get link color based on type
    const getLinkColor = (0, react_1.useCallback)((link) => {
        switch (link.type) {
            case 'direct':
                return '#93C5FD'; // blue-300
            case 'indirect':
                return '#E5E7EB'; // gray-200
            case 'bidirectional':
                return '#818CF8'; // indigo-400
            default:
                return '#D1D5DB'; // gray-300
        }
    }, []);
    // Center view on category change
    (0, react_1.useEffect)(() => {
        if (selectedCategory && graphRef.current) {
            const node = graphData.nodes.find(n => n.category === selectedCategory);
            if (node) {
                graphRef.current.centerAt(node.x, node.y, 1000);
                graphRef.current.zoom(2.5, 1000);
            }
        }
    }, [selectedCategory, graphData.nodes]);
    return (<framer_motion_1.motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full h-[500px] bg-gray-50 rounded-lg overflow-hidden" role="region" aria-label="Impact relationship map">
      <react_force_graph_1.ForceGraph2D ref={graphRef} graphData={graphData} nodeLabel="name" nodeColor={getNodeColor} nodeRelSize={node => node.magnitude * 5} linkWidth={link => link.strength * 2} linkColor={getLinkColor} onNodeClick={handleNodeClick} onNodeDragEnd={node => {
            monitoring_1.monitoring.logEvent('impact_map_node_dragged', {
                nodeId: node.id
            });
        }} nodeCanvasObject={(node, ctx, globalScale) => {
            const { x, y } = node;
            const label = node.name;
            const fontSize = 14 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = getNodeColor(node);
            ctx.beginPath();
            ctx.arc(x, y, node.magnitude * 5, 0, 2 * Math.PI);
            ctx.fill();
            if (globalScale > 1.5) {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillText(label, x, y);
            }
        }} cooldownTicks={50} d3VelocityDecay={0.3}/>
    </framer_motion_1.motion.div>);
};
exports.ImpactMap = ImpactMap;
