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
exports.DomainRelationshipGraph = void 0;
const react_1 = __importStar(require("react"));
const react_force_graph_1 = require("react-force-graph");
const domain_1 = require("../../types/domain");
const DomainRelationshipGraph = ({ domain, relatedDomains, onNodeClick, width = 800, height = 600 }) => {
    const graphRef = (0, react_1.useRef)();
    const getNodeColor = (type) => {
        switch (type) {
            case domain_1.DomainType.CORE:
                return '#ef4444'; // red-500
            case domain_1.DomainType.SUPPORTING:
                return '#3b82f6'; // blue-500
            case domain_1.DomainType.GENERIC:
                return '#10b981'; // emerald-500
            default:
                return '#6b7280'; // gray-500
        }
    };
    const getLinkColor = (type) => {
        switch (type) {
            case domain_1.RelationshipType.DEPENDS:
                return '#ef4444'; // red-500
            case domain_1.RelationshipType.SUPPORTS:
                return '#10b981'; // emerald-500
            case domain_1.RelationshipType.CONFLICTS:
                return '#f59e0b'; // amber-500
            default:
                return '#6b7280'; // gray-500
        }
    };
    const nodes = [
        domain,
        ...relatedDomains
    ];
    const links = domain.relationships.map(rel => ({
        source: domain.id,
        target: rel.targetId,
        type: rel.type,
        strength: rel.strength
    }));
    (0, react_1.useEffect)(() => {
        if (graphRef.current) {
            graphRef.current.d3Force('charge').strength(-400);
            graphRef.current.d3Force('link').distance(200);
            graphRef.current.zoomToFit(400);
        }
    }, [domain, relatedDomains]);
    return (<div className="bg-white shadow rounded-lg p-4">
      <react_force_graph_1.ForceGraph2D ref={graphRef} width={width} height={height} graphData={{ nodes, links }} nodeId="id" nodeLabel="name" nodeColor={node => getNodeColor(node.type)} nodeRelSize={8} linkColor={link => getLinkColor(link.type)} linkWidth={link => (link.strength * 5)} linkDirectionalParticles={3} linkDirectionalParticleWidth={2} onNodeClick={(node) => onNodeClick?.(node)} cooldownTicks={100}/>
    </div>);
};
exports.DomainRelationshipGraph = DomainRelationshipGraph;
