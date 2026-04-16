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
exports.TrendComparison = void 0;
const react_1 = __importStar(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const usePerformanceMonitor_1 = require("../../hooks/usePerformanceMonitor");
const monitoring_1 = require("../../services/monitoring");
const TrendComparison = ({ trends, correlations, selectedMetric }) => {
    (0, usePerformanceMonitor_1.usePerformanceMonitor)('TrendComparison');
    // Process correlation data
    const processedData = (0, react_1.useMemo)(() => {
        let filteredCorrelations = correlations;
        if (selectedMetric) {
            filteredCorrelations = correlations.filter(c => c.sourceId === selectedMetric || c.targetId === selectedMetric);
        }
        // Group correlations by significance
        const bySignificance = filteredCorrelations.reduce((acc, corr) => {
            const level = corr.significance >= 0.8 ? 'high' :
                corr.significance >= 0.5 ? 'medium' : 'low';
            acc[level] = (acc[level] || 0) + 1;
            return acc;
        }, {});
        return { filteredCorrelations, bySignificance };
    }, [correlations, selectedMetric]);
    // Create scatter plot data
    const chartData = (0, react_1.useMemo)(() => {
        return {
            datasets: processedData.filteredCorrelations.map(correlation => {
                const sourceTrend = trends.find(t => t.id === correlation.sourceId);
                const targetTrend = trends.find(t => t.id === correlation.targetId);
                if (!sourceTrend || !targetTrend)
                    return null;
                // Create paired data points
                const points = sourceTrend.dataPoints.map((_, index) => ({
                    x: sourceTrend.dataPoints[index].value,
                    y: targetTrend.dataPoints[Math.min(index + (correlation.lag || 0), targetTrend.dataPoints.length - 1)].value
                }));
                return {
                    label: `${sourceTrend.name} vs ${targetTrend.name}`,
                    data: points,
                    backgroundColor: correlation.direction === 'positive' ?
                        'rgba(16, 185, 129, 0.5)' : // green
                        'rgba(239, 68, 68, 0.5)', // red
                    borderColor: correlation.direction === 'positive' ?
                        'rgb(16, 185, 129)' :
                        'rgb(239, 68, 68)',
                    borderWidth: correlation.sourceId === selectedMetric || correlation.targetId === selectedMetric ? 2 : 1,
                    pointRadius: 4,
                    pointHoverRadius: 6
                };
            }).filter(Boolean)
        };
    }, [trends, processedData.filteredCorrelations, selectedMetric]);
    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top'
            },
            tooltip: {
                callbacks: {
                    afterBody: (context) => {
                        const correlation = processedData.filteredCorrelations[context.datasetIndex];
                        return [
                            `Direction: ${correlation.direction}`,
                            `Strength: ${(correlation.strength * 100).toFixed(1)}%`,
                            `Significance: ${(correlation.significance * 100).toFixed(1)}%`,
                            correlation.lag && `Lag: ${correlation.lag} periods`
                        ].filter(Boolean);
                    }
                }
            }
        },
        scales: {
            x: {
                title: {
                    display: true,
                    text: 'Source Metric Value'
                }
            },
            y: {
                title: {
                    display: true,
                    text: 'Target Metric Value'
                }
            }
        },
        onClick: (event, elements) => {
            if (elements.length > 0) {
                const correlation = processedData.filteredCorrelations[elements[0].datasetIndex];
                monitoring_1.monitoring.logEvent('trend_correlation_clicked', {
                    sourceId: correlation.sourceId,
                    targetId: correlation.targetId,
                    strength: correlation.strength
                });
            }
        }
    };
    return (<div className="space-y-6">
      {/* Correlation Scatter Plot */}
      <div className="bg-white p-4 rounded-lg shadow">
        <react_chartjs_2_1.Scatter data={chartData} options={options} aria-label="Trend correlation scatter plot"/>
        {processedData.filteredCorrelations.length === 0 && (<div className="absolute inset-0 flex items-center justify-center bg-gray-50 bg-opacity-90">
            <p className="text-gray-500">No correlation data available</p>
          </div>)}
      </div>

      {/* Correlation Summary */}
      <div className="grid grid-cols-3 gap-4 text-sm">
        {['high', 'medium', 'low'].map(level => (<div key={level} className="bg-gray-50 p-3 rounded">
            <div className={`text-sm font-medium ${level === 'high' ? 'text-green-600' :
                level === 'medium' ? 'text-yellow-600' :
                    'text-red-600'}`}>
              {level.charAt(0).toUpperCase() + level.slice(1)} Significance
            </div>
            <div className="text-lg font-bold">
              {processedData.bySignificance[level] || 0}
            </div>
          </div>))}
      </div>
    </div>);
};
exports.TrendComparison = TrendComparison;
