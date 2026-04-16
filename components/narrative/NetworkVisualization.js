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
exports.NetworkVisualization = void 0;
const react_1 = __importStar(require("react"));
const react_force_graph_1 = require("react-force-graph");
const framer_motion_1 = require("framer-motion");
const react_error_boundary_1 = require("react-error-boundary");
const lucide_react_1 = require("lucide-react");
const ErrorFallback = ({ error }) => (<div className="p-4 bg-red-50 rounded-lg">
    <h3 className="text-sm font-medium text-red-800">Visualization Error</h3>
    <p className="mt-1 text-sm text-red-600">{error.message}</p>
  </div>);
const NetworkVisualization = ({ patterns, onNodeSelect, width = 600, height = 400 }) => {
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [graphData, setGraphData] = (0, react_1.useState)({ nodes: [], links: [] });
    const prepareGraphData = (0, react_1.useCallback)(() => {
        const nodes = [];
        const links = [];
        // Add pattern nodes
        patterns.forEach(pattern => {
            nodes.push({
                id: pattern.type,
                group: pattern.characteristics.quad,
                value: pattern.characteristics.intensity,
                color: getPatternColor(pattern.type)
            });
            // Add throughline connections
            Object.entries(pattern.throughlineImpact).forEach(([throughline, impact]) => {
                if (impact > 0.3) {
                    links.push({
                        source: pattern.type,
                        target: throughline,
                        value: impact
                    });
                }
            });
        });
        setGraphData({ nodes, links });
        setLoading(false);
    }, [patterns]);
    react_1.default.useEffect(() => {
        prepareGraphData();
    }, [patterns, prepareGraphData]);
    if (loading) {
        return (<div className="flex items-center justify-center h-64">
        <lucide_react_1.LoaderIcon className="w-6 h-6 text-blue-500 animate-spin"/>
      </div>);
    }
    return (<react_error_boundary_1.ErrorBoundary FallbackComponent={ErrorFallback}>
      <div className="bg-white p-4 rounded-lg shadow-sm">
        <h3 className="text-sm font-medium mb-4">Pattern Network</h3>
        <div className="relative" style={{ height }}>
          <react_force_graph_1.ForceGraph2D graphData={graphData} nodeLabel="id" nodeColor={node => node.color} nodeRelSize={6} linkWidth={link => link.value * 2} linkColor={() => 'rgba(156, 163, 175, 0.2)'} onNodeClick={(node) => onNodeSelect?.(node.id)} width={width} height={height}/>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {patterns.map(pattern => (<framer_motion_1.motion.div key={pattern.type} className="text-xs p-2 rounded" style={{ backgroundColor: `${getPatternColor(pattern.type)}20` }} whileHover={{ scale: 1.05 }}>
              {pattern.type}
            </framer_motion_1.motion.div>))}
        </div>
      </div>
    </react_error_boundary_1.ErrorBoundary>);
};
exports.NetworkVisualization = NetworkVisualization;
