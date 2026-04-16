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
exports.TrendMetrics = void 0;
const react_1 = __importStar(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const usePerformanceMonitor_1 = require("../../hooks/usePerformanceMonitor");
const TrendMetrics = ({ metrics, selectedMetric }) => {
    (0, usePerformanceMonitor_1.usePerformanceMonitor)('TrendMetrics');
    // Process metrics data
    const processedData = (0, react_1.useMemo)(() => {
        let filtered = metrics;
        if (selectedMetric) {
            filtered = metrics.filter(m => m.id === selectedMetric);
        }
        // Calculate statistics
        const stats = {
            averageValue: filtered.reduce((sum, m) => sum + m.currentValue, 0) / filtered.length,
            averageVolatility: filtered.reduce((sum, m) => sum + m.volatility, 0) / filtered.length,
            aboveTarget: filtered.filter(m => m.currentValue > (m.target || 0)).length,
            belowTarget: filtered.filter(m => m.currentValue < (m.target || 0)).length
        };
        return { filtered, stats };
    }, [metrics, selectedMetric]);
    const data = {
        labels: processedData.filtered.map(m => m.name),
        datasets: [
            {
                label: 'Current Value',
                data: processedData.filtered.map(m => m.currentValue),
                backgroundColor: 'rgba(59, 130, 246, 0.5)', // blue
                borderColor: 'rgb(59, 130, 246)',
                borderWidth: 1
            },
            {
                label: 'Historical Average',
                data: processedData.filtered.map(m => m.historicalAverage),
                backgroundColor: 'rgba(107, 114, 128, 0.5)', // gray
                borderColor: 'rgb(107, 114, 128)',
                borderWidth: 1
            },
            {
                label: 'Target',
                data: processedData.filtered.map(m => m.target),
                type: 'line',
                borderColor: 'rgb(139, 92, 246)', // purple
                borderDash: [5, 5],
                fill: false
            }
        ]
    };
    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top'
            },
            tooltip: {
                callbacks: {
                    afterBody: (context) => {
                        const metric = processedData.filtered[context[0].dataIndex];
                        return [
                            `Category: ${metric.category}`,
                            `Unit: ${metric.unit}`,
                            `Volatility: ${(metric.volatility * 100).toFixed(1)}%`,
                            metric.target && `Target Gap: ${(metric.currentValue - metric.target).toFixed(2)}`,
                            `Historical Δ: ${((metric.currentValue - metric.historicalAverage) / metric.historicalAverage * 100).toFixed(1)}%`
                        ].filter(Boolean);
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true
            }
        }
    };
    return (<div className="space-y-6">
      {/* Metrics Chart */}
      <div className="bg-white p-4 rounded-lg shadow">
        <react_chartjs_2_1.Bar data={data} options={options}/>
      </div>

      {/* Statistics Summary */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Average Value</div>
          <div className="font-medium">{processedData.stats.averageValue.toFixed(2)}</div>
        </div>
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Average Volatility</div>
          <div className="font-medium">
            {(processedData.stats.averageVolatility * 100).toFixed(1)}%
          </div>
        </div>
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Above Target</div>
          <div className="font-medium">{processedData.stats.aboveTarget}</div>
        </div>
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Below Target</div>
          <div className="font-medium">{processedData.stats.belowTarget}</div>
        </div>
      </div>
    </div>);
};
exports.TrendMetrics = TrendMetrics;
