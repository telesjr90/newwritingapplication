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
exports.TrendChart = void 0;
const react_1 = __importStar(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const usePerformanceMonitor_1 = require("../../hooks/usePerformanceMonitor");
const monitoring_1 = require("../../services/monitoring");
const TrendChart = ({ trends, selectedMetric, onMetricSelect }) => {
    (0, usePerformanceMonitor_1.usePerformanceMonitor)('TrendChart');
    // Process chart data
    const chartData = (0, react_1.useMemo)(() => {
        // Sort data points by timestamp
        const sortedTrends = trends.map(trend => ({
            ...trend,
            dataPoints: [...trend.dataPoints].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
        }));
        return {
            labels: sortedTrends[0]?.dataPoints.map(point => new Date(point.timestamp).toLocaleDateString()) || [],
            datasets: sortedTrends.map(trend => ({
                label: trend.name,
                data: trend.dataPoints.map(point => point.value),
                borderColor: trend.direction === 'increasing' ? 'rgb(16, 185, 129)' : // green
                    trend.direction === 'decreasing' ? 'rgb(239, 68, 68)' : // red
                        'rgb(59, 130, 246)', // blue
                backgroundColor: trend.direction === 'increasing' ? 'rgba(16, 185, 129, 0.1)' :
                    trend.direction === 'decreasing' ? 'rgba(239, 68, 68, 0.1)' :
                        'rgba(59, 130, 246, 0.1)',
                borderWidth: trend.metricId === selectedMetric ? 3 : 1,
                tension: 0.4,
                fill: true,
                pointRadius: 4,
                pointHoverRadius: 6
            }))
        };
    }, [trends, selectedMetric]);
    const options = {
        responsive: true,
        interaction: {
            mode: 'index',
            intersect: false
        },
        plugins: {
            legend: {
                position: 'top'
            },
            tooltip: {
                callbacks: {
                    afterBody: (context) => {
                        const trend = trends[context[0].datasetIndex];
                        const point = trend.dataPoints[context[0].dataIndex];
                        return [
                            `Direction: ${trend.direction}`,
                            `Confidence: ${(trend.confidence * 100).toFixed(1)}%`,
                            trend.seasonality && `Seasonality: ${trend.seasonality.pattern} (${(trend.seasonality.strength * 100).toFixed(1)}%)`,
                            `Volatility: ${(point.volatility * 100).toFixed(1)}%`
                        ].filter(Boolean);
                    }
                }
            }
        },
        scales: {
            x: {
                title: {
                    display: true,
                    text: 'Time'
                }
            },
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Value'
                }
            }
        },
        onClick: (event, elements) => {
            if (elements.length > 0) {
                const trend = trends[elements[0].datasetIndex];
                onMetricSelect(trend.metricId === selectedMetric ? null : trend.metricId);
                monitoring_1.monitoring.logEvent('trend_chart_clicked', {
                    trendId: trend.id,
                    metricId: trend.metricId
                });
            }
        }
    };
    return (<div className="relative">
      <react_chartjs_2_1.Line data={chartData} options={options} aria-label="Trend analysis chart"/>
      {trends.length === 0 && (<div className="absolute inset-0 flex items-center justify-center bg-gray-50 bg-opacity-90">
          <p className="text-gray-500">No trend data available</p>
        </div>)}
    </div>);
};
exports.TrendChart = TrendChart;
