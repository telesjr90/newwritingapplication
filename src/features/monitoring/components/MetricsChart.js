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
exports.MetricsChart = void 0;
const react_1 = __importStar(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const metrics_1 = require("././services/metrics");
const MetricsChart = () => {
    const [selectedMetric, setSelectedMetric] = (0, react_1.useState)();
    const [timeRange, setTimeRange] = (0, react_1.useState)('1h');
    const allMetrics = metrics_1.metrics.getMetrics();
    const metricNames = (0, react_1.useMemo)(() => Array.from(new Set(allMetrics.map(m => m.name))), [allMetrics]);
    const chartData = (0, react_1.useMemo)(() => {
        if (!selectedMetric)
            return null;
        const metricData = allMetrics.filter(m => m.name === selectedMetric);
        const timeLimit = Date.now() - getTimeRangeInMs(timeRange);
        const filteredData = metricData.filter(m => m.timestamp >= timeLimit);
        return {
            labels: filteredData.map(m => new Date(m.timestamp).toLocaleTimeString()),
            datasets: [{
                    label: selectedMetric,
                    data: filteredData.map(m => m.value),
                    borderColor: 'rgb(59, 130, 246)',
                    tension: 0.4
                }]
        };
    }, [selectedMetric, allMetrics, timeRange]);
    const getTimeRangeInMs = (range) => {
        switch (range) {
            case '1h': return 60 * 60 * 1000;
            case '6h': return 6 * 60 * 60 * 1000;
            case '24h': return 24 * 60 * 60 * 1000;
            case '7d': return 7 * 24 * 60 * 60 * 1000;
            default: return 60 * 60 * 1000;
        }
    };
    return (<div className="space-y-4">
      <div className="flex justify-between items-center">
        <select value={selectedMetric} onChange={(e) => setSelectedMetric(e.target.value)} className="px-2 py-1 border rounded">
          <option value="">Select Metric</option>
          {metricNames.map(name => (<option key={name} value={name}>{name}</option>))}
        </select>
        <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="px-2 py-1 border rounded">
          <option value="1h">Last Hour</option>
          <option value="6h">Last 6 Hours</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
        </select>
      </div>

      {chartData ? (<div className="bg-white rounded-lg shadow p-4">
          <react_chartjs_2_1.Line data={chartData} options={{
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }}/>
        </div>) : (<div className="text-center text-gray-500">
          Select a metric to view data
        </div>)}
    </div>);
};
exports.MetricsChart = MetricsChart;
