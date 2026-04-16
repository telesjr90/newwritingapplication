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
exports.AnalysisController = void 0;
const react_1 = __importStar(require("react"));
const AnalysisContext_1 = require("../../contexts/AnalysisContext");
const analysisService_1 = require("../../services/analysisService");
const LoadingSpinner_1 = require("../common/LoadingSpinner");
const ErrorDisplay_1 = require("../error/ErrorDisplay");
const AnalysisErrorBoundary_1 = require("../error/AnalysisErrorBoundary");
const AnalysisForm = () => {
    const [text, setText] = (0, react_1.useState)('');
    const { loading, error, startAnalysis, setBeliefSystem, setError } = (0, AnalysisContext_1.useBeliefSystem)();
    const handleAnalysis = async () => {
        if (!text.trim())
            return;
        try {
            startAnalysis();
            const result = await (0, analysisService_1.analyzeText)(text);
            setBeliefSystem(result);
        }
        catch (err) {
            setError(err instanceof Error ? err : new Error('Analysis failed'));
        }
    };
    return (<div className="space-y-4">
      <textarea value={text} onChange={(e) => setText(e.target.value)} className="w-full min-h-[200px] p-4 border rounded" placeholder="Enter text to analyze..." disabled={loading}/>
      
      {error && <ErrorDisplay_1.ErrorDisplay error={error}/>}
      
      <div className="flex justify-end">
        <button onClick={handleAnalysis} disabled={loading || !text.trim()} className="px-4 py-2 bg-blue-500 text-white rounded disabled:bg-gray-300">
          {loading ? (<div className="flex items-center space-x-2">
              <LoadingSpinner_1.LoadingSpinner size="small"/>
              <span>Analyzing...</span>
            </div>) : ('Analyze')}
        </button>
      </div>
    </div>);
};
const AnalysisController = () => {
    const handleError = (error, errorInfo) => {
        // Log to monitoring service
        console.error('Analysis Component Error:', error, errorInfo);
    };
    return (<AnalysisErrorBoundary_1.AnalysisErrorBoundary onError={handleError}>
      <AnalysisForm />
    </AnalysisErrorBoundary_1.AnalysisErrorBoundary>);
};
exports.AnalysisController = AnalysisController;
