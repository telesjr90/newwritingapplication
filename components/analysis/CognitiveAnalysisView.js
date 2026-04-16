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
exports.CognitiveAnalysisView = void 0;
const react_1 = __importStar(require("react"));
const CognitiveAnalyzer_1 = require("../../services/CognitiveAnalyzer");
const AnalysisContext_1 = require("../../contexts/AnalysisContext");
const Loader_1 = require("../common/Loader");
const ErrorBoundary_1 = require("../common/ErrorBoundary");
const BiasPatternList_1 = require("./BiasPatternList");
const CognitiveMetrics_1 = require("./CognitiveMetrics");
const ProcessGraph_1 = require("./ProcessGraph");
const usePerformanceMonitor_1 = require("../../hooks/usePerformanceMonitor");
const CognitiveAnalysisView = () => {
    const { currentSystem } = (0, AnalysisContext_1.useAnalysis)();
    const [analysis, setAnalysis] = (0, react_1.useState)(null);
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [error, setError] = (0, react_1.useState)(null);
    const { startMeasurement, endMeasurement } = (0, usePerformanceMonitor_1.usePerformanceMonitor)();
    const analyzer = new CognitiveAnalyzer_1.CognitiveAnalyzer();
    (0, react_1.useEffect)(() => {
        if (currentSystem) {
            analyzeCognitiveSystem();
        }
    }, [currentSystem]);
    const analyzeCognitiveSystem = async () => {
        if (!currentSystem)
            return;
        try {
            setLoading(true);
            setError(null);
            const measurementId = startMeasurement('cognitive-analysis');
            const result = await analyzer.analyzeCognitiveProcess(currentSystem.nodes);
            endMeasurement(measurementId);
            setAnalysis(result);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Cognitive analysis error:', err);
        }
        finally {
            setLoading(false);
        }
    };
    if (loading)
        return <Loader_1.Loader />;
    if (error)
        return <div className="text-red-500">Error: {error}</div>;
    if (!analysis)
        return null;
    return (<ErrorBoundary_1.ErrorBoundary>
      <div className="space-y-6 p-6">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Cognitive Analysis Results
          </h1>
          <p className="mt-2 text-gray-600">
            Analysis completed at {new Date(analysis.timestamp).toLocaleString()}
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Cognitive Biases</h2>
            <BiasPatternList_1.BiasPatternList patterns={analysis.biases}/>
          </section>

          <section className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Cognitive Metrics</h2>
            <CognitiveMetrics_1.CognitiveMetrics metrics={analysis.metrics}/>
          </section>
        </div>

        <section className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Thought Process Map</h2>
          <ProcessGraph_1.ProcessGraph processes={analysis.thoughtProcesses}/>
        </section>
      </div>
    </ErrorBoundary_1.ErrorBoundary>);
};
exports.CognitiveAnalysisView = CognitiveAnalysisView;
