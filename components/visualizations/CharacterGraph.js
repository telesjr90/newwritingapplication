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
const react_1 = __importStar(require("react"));
const react_force_graph_1 = require("react-force-graph");
const react_redux_1 = require("react-redux");
const uiSlice_1 = require("../../store/slices/uiSlice");
const monitor_1 = require("../../performance/monitor");
const CharacterGraph = ({ characters, relationships, className }) => {
    const dispatch = (0, react_redux_1.useDispatch)();
    const graphRef = (0, react_1.useRef)();
    const selectedCharacterId = (0, react_redux_1.useSelector)((state) => state.ui.selectedCharacterId);
    (0, react_1.useEffect)(() => {
        monitor_1.performanceMonitor.startMeasurement('graph-render');
        return () => {
            monitor_1.performanceMonitor.endMeasurement('graph-render');
        };
    }, [characters, relationships]);
    const graphData = {
        nodes: characters.map(char => ({
            id: char.id,
            name: char.name,
            val: char.mentions,
            color: selectedCharacterId === char.id ? '#ff6b6b' : '#4299e1'
        })),
        links: relationships.map(rel => ({
            source: rel.characters[0],
            target: rel.characters[1],
            type: rel.type,
            strength: rel.strength
        }))
    };
    const handleNodeClick = (node) => {
        dispatch((0, uiSlice_1.setSelectedCharacter)(node.id));
    };
    return (<div className={className}>
            <react_force_graph_1.ForceGraph2D ref={graphRef} graphData={graphData} nodeLabel="name" nodeRelSize={8} nodeCanvasObject={(node, ctx, globalScale) => {
            const label = node.name;
            const fontSize = 12 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;
            ctx.fillStyle = node.color;
            ctx.fillText(label, node.x, node.y + 8);
        }} linkLabel={link => `${link.type} (${link.strength.toFixed(2)})`} linkWidth={link => link.strength * 2} linkDirectionalParticles={2} linkDirectionalParticleSpeed={0.005} onNodeClick={handleNodeClick} cooldownTicks={100} d3VelocityDecay={0.1}/>
        </div>);
};
exports.default = CharacterGraph;
