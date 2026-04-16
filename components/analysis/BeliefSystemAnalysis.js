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
exports.BeliefSystemAnalysis = void 0;
const react_1 = __importStar(require("react"));
const AnalysisContext_1 = require("../../contexts/AnalysisContext");
const BeliefGraph_1 = require("./BeliefGraph");
const BeliefMetrics_1 = require("./BeliefMetrics");
const BeliefPatternList_1 = require("./BeliefPatternList");
const ErrorBoundary_1 = require("../common/ErrorBoundary");
const LoadingSpinner_1 = require("../common/LoadingSpinner");
const monitoring_1 = require("../../services/monitoring");
const BeliefSystemAnalysis = ({ onAnalysisComplete, className = '' }) => {
    const { beliefSystem, loading, error } = (0, AnalysisContext_1.useBeliefSystem)();
    const [selectedNode, setSelectedNode] = (0, react_1.useState)(null);
    const handleNodeSelect = (0, react_1.useCallback)((node) => {
        setSelectedNode(node);
        monitoring_1.monitoring.logEvent('belief_node_selected', { nodeId: node.id });
    }, []);
    if (loading) {
        return <LoadingSpinner_1.LoadingSpinner />;
    }
    if (error) {
        return <div className="text-red-500">Error: {error.message}</div>;
    }
    return (<ErrorBoundary_1.ErrorBoundary>
      <div className={`belief-system-analysis ${className}`}>
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2">
            <BeliefGraph_1.BeliefGraph system={beliefSystem} selectedNode={selectedNode} onNodeSelect={handleNodeSelect}/>
          </div>
          <div className="col-span-1">
            <BeliefMetrics_1.BeliefMetrics system={beliefSystem}/>
            <BeliefPatternList_1.BeliefPatternList patterns={beliefSystem?.patterns || []} selectedNode={selectedNode}/>
          </div>
        </div>
      </div>
    </ErrorBoundary_1.ErrorBoundary>);
};
exports.BeliefSystemAnalysis = BeliefSystemAnalysis;
