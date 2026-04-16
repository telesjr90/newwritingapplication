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
exports.PatternAnalysisView = void 0;
const react_1 = __importStar(require("react"));
const DramaticaPatternView_1 = require("./DramaticaPatternView");
const NetworkVisualization_1 = require("./NetworkVisualization");
const HeatmapVisualization_1 = require("./HeatmapVisualization");
const GanttChart_1 = require("./GanttChart");
const useChartData_1 = require("../../hooks/useChartData");
const react_error_boundary_1 = require("react-error-boundary");
const lucide_react_1 = require("lucide-react");
const PatternAnalysisView = ({ patterns, onPatternSelect }) => {
    const [isLoading, setIsLoading] = (0, react_1.useState)(true);
    const [isError, setIsError] = (0, react_1.useState)(false);
    const [componentLoading, setComponentLoading] = (0, react_1.useState)({
        patterns: true,
        network: true,
        heatmap: true,
        gantt: true
    });
    const [componentErrors, setComponentErrors] = (0, react_1.useState)({
        patterns: false,
        network: false,
        heatmap: false,
        gantt: false
    });
    const [progress, setProgress] = (0, react_1.useState)(0);
    const networkData = (0, useChartData_1.useChartData)('scatter', patterns, {
        valueKey: 'characteristics.intensity',
        colorKey: 'characteristics.quad'
    });
    const ganttItems = patterns.map(pattern => ({
        id: pattern.type,
        start: new Date(pattern.progression[0].phase).getTime(),
        end: new Date(pattern.progression[pattern.progression.length - 1].phase).getTime(),
        type: pattern.type,
        progress: pattern.characteristics.resolution,
        dependencies: []
    }));
    const handleRetry = async (component) => {
        try {
            if (component) {
                setComponentLoading(prev => ({ ...prev, [component]: true }));
                setComponentErrors(prev => ({ ...prev, [component]: false }));
                await loadComponent(component);
            }
            else {
                setIsLoading(true);
                setIsError(false);
                await prepareData();
            }
        }
        catch (error) {
            console.error('Retry failed:', error);
            if (component) {
                setComponentErrors(prev => ({ ...prev, [component]: true }));
            }
            else {
                setIsError(true);
            }
        }
        finally {
            if (component) {
                setComponentLoading(prev => ({ ...prev, [component]: false }));
            }
            else {
                setIsLoading(false);
            }
        }
    };
    const loadComponent = async (component) => {
        // Simulate component loading
        await new Promise(resolve => setTimeout(resolve, 1000));
        setProgress(prev => prev + 25);
    };
    const prepareData = async () => {
        try {
            setIsLoading(true);
            setProgress(0);
            // Load components sequentially for better progress tracking
            await loadComponent('patterns');
            await loadComponent('network');
            await loadComponent('heatmap');
            await loadComponent('gantt');
        }
        catch (error) {
            console.error('Error preparing data:', error);
            setIsError(true);
        }
        finally {
            setIsLoading(false);
        }
    };
    (0, react_1.useEffect)(() => {
        prepareData();
    }, [patterns]);
    if (isLoading) {
        return (<div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-4">
          <lucide_react_1.Loader2 className="w-6 h-6 text-blue-500 animate-spin"/>
          <div className="text-sm text-gray-600">Analyzing patterns...</div>
          <div className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${progress}%` }}/>
          </div>
          <div className="text-xs text-gray-500">{progress}% complete</div>
        </div>
      </div>);
    }
    if (isError) {
        return (<div className="p-4 bg-red-50 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-red-800">Analysis Error</h3>
            <p className="mt-1 text-sm text-red-600">
              Failed to analyze patterns. Please try again.
            </p>
          </div>
          <button onClick={() => handleRetry()} className="flex items-center gap-2 px-3 py-1 text-sm text-red-600 hover:text-red-500">
            <lucide_react_1.RefreshCw className="w-4 h-4"/>
            Retry
          </button>
        </div>
      </div>);
    }
    const ComponentWrapper = ({ component, children }) => (<div className="relative">
      {componentLoading[component] && (<div className="absolute inset-0 flex items-center justify-center bg-white/80">
          <lucide_react_1.Loader2 className="w-4 h-4 text-blue-500 animate-spin"/>
        </div>)}
      {componentErrors[component] ? (<div className="p-4 bg-red-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="text-sm text-red-600">Failed to load {component}</div>
            <button onClick={() => handleRetry(component)} className="flex items-center gap-1 text-xs text-red-600 hover:text-red-500">
              <lucide_react_1.RefreshCw className="w-3 h-3"/>
              Retry
            </button>
          </div>
        </div>) : (children)}
    </div>);
    return (<react_error_boundary_1.ErrorBoundary FallbackComponent={({ error }) => (<div className="p-4 bg-red-50 rounded-lg">
          <h3 className="text-sm font-medium text-red-800">Analysis Error</h3>
          <p className="mt-1 text-sm text-red-600">{error.message}</p>
        </div>)}>
      <div className="space-y-8">
        <ComponentWrapper component="patterns">
          {patterns.map(pattern => (<DramaticaPatternView_1.DramaticaPatternView key={pattern.type} pattern={pattern} onElementClick={() => onPatternSelect?.(pattern)}/>))}
        </ComponentWrapper>

        <ComponentWrapper component="network">
          <NetworkVisualization_1.NetworkVisualization patterns={patterns} onNodeSelect={node => {
            const pattern = patterns.find(p => p.type === node);
            if (pattern)
                onPatternSelect?.(pattern);
        }}/>
        </ComponentWrapper>

        <ComponentWrapper component="heatmap">
          <HeatmapVisualization_1.HeatmapVisualization data={patterns.flatMap(pattern => Object.entries(pattern.throughlineImpact).map(([throughline, value]) => ({
            x: pattern.type,
            y: throughline,
            value,
            type: pattern.type
        })))} xLabels={patterns.map(p => p.type)} yLabels={Object.keys(patterns[0]?.throughlineImpact || {})} onCellClick={(x, y) => {
            const pattern = patterns.find(p => p.type === x);
            if (pattern)
                onPatternSelect?.(pattern);
        }}/>
        </ComponentWrapper>

        <ComponentWrapper component="gantt">
          <GanttChart_1.GanttChart items={ganttItems} startDate={new Date(Math.min(...ganttItems.map(i => i.start)))} endDate={new Date(Math.max(...ganttItems.map(i => i.end)))} onItemClick={id => {
            const pattern = patterns.find(p => p.type === id);
            if (pattern)
                onPatternSelect?.(pattern);
        }}/>
        </ComponentWrapper>
      </div>
    </react_error_boundary_1.ErrorBoundary>);
};
exports.PatternAnalysisView = PatternAnalysisView;
