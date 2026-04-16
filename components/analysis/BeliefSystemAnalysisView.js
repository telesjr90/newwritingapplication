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
exports.BeliefSystemAnalysisView = void 0;
const react_1 = __importStar(require("react"));
const AnalysisContext_1 = require("../../contexts/AnalysisContext");
const beliefSystemAnalyzer_1 = require("../../utils/beliefSystemAnalyzer");
const Loader_1 = require("../common/Loader");
const ErrorBoundary_1 = require("../common/ErrorBoundary");
const PatternList_1 = require("./PatternList");
const MetricsDisplay_1 = require("./MetricsDisplay");
const BeliefGraph_1 = require("./BeliefGraph");
const BeliefSystemAnalysisView = () => {
    const { currentSystem, updateAnalysis } = (0, AnalysisContext_1.useAnalysis)();
    const [result, setResult] = (0, react_1.useState)(null);
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [error, setError] = (0, react_1.useState)(null);
    const analyzer = new beliefSystemAnalyzer_1.BeliefSystemAnalyzer();
    (0, react_1.useEffect)(() => {
        if (currentSystem) {
            analyzeSystem(currentSystem);
        }
    }, [currentSystem]);
    const analyzeSystem = async (system) => {
        setLoading(true);
        setError(null);
        try {
            const analysisResult = await analyzer.analyzeBeliefSystem(system);
            setResult(analysisResult);
            updateAnalysis(analysisResult);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Analysis failed');
        }
        finally {
            setLoading(false);
        }
    };
    if (loading) {
        return <Loader_1.Loader message="Analyzing belief system..."/>;
    }
    if (error) {
        return (<div className="p-4 bg-red-50 text-red-700 rounded-md">
        <h3 className="font-semibold">Analysis Error</h3>
        <p>{error}</p>
      </div>);
    }
    if (!result) {
        return (<div className="p-4">
        <p>No belief system to analyze. Please select or upload a system.</p>
      </div>);
    }
    return (<ErrorBoundary_1.ErrorBoundary>
      <div className="p-6 space-y-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Belief System Analysis</h1>
          <p className="text-gray-600">
            Analysis completed at {result.timestamp.toLocaleString()}
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Detected Patterns</h2>
            <PatternList_1.PatternList patterns={result.patterns}/>
          </section>

          <section className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">System Metrics</h2>
            <MetricsDisplay_1.MetricsDisplay metrics={result.metrics}/>
          </section>
        </div>

        <section className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Belief Network Visualization</h2>
          <BeliefGraph_1.BeliefGraph nodes={result.graph}/>
        </section>
      </div>
    </ErrorBoundary_1.ErrorBoundary>);
};
exports.BeliefSystemAnalysisView = BeliefSystemAnalysisView;
