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
exports.PerformanceDashboard = void 0;
const react_1 = __importStar(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const PerformanceMetricsCollector_1 = require("././services/PerformanceMetricsCollector");
const PerformanceDashboard = () => {
    const [metrics, setMetrics] = (0, react_1.useState)([]);
    const [selectedOperation, setSelectedOperation] = (0, react_1.useState)('all');
    const collector = PerformanceMetricsCollector_1.PerformanceMetricsCollector.getInstance();
    (0, react_1.useEffect)(() => {
        const updateMetrics = () => {
            const newMetrics = selectedOperation === 'all'
                ? collector.getMetrics()
                : collector.getMetrics(selectedOperation);
            setMetrics(newMetrics);
        };
        updateMetrics();
        const interval = setInterval(updateMetrics, 5000);
        return () => clearInterval(interval);
    }, [selectedOperation]);
    const operations = Array.from(new Set(metrics.map(m => m.operation)));
    const chartData = {
        labels: metrics.map(m => new Date(m.timestamp).toLocaleTimeString()),
        datasets: [
            {
                label: 'Duration (ms)',
                data: metrics.map(m => m.duration || 0),
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1
            },
            {
                label: 'Memory Usage (MB)',
                data: metrics.map(m => (m.memory?.usedJSHeapSize || 0) / 1048576),
                borderColor: 'rgb(255, 99, 132)',
                tension: 0.1
            }
        ]
    };
    const averageMetrics = selectedOperation !== 'all'
        ? collector.getAverageMetrics(selectedOperation)
        : null;
    return (<div className="bg-white p-6 rounded-lg shadow">
      <header className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Performance Metrics</h2>
        <div className="mt-2">
          <select value={selectedOperation} onChange={(e) => setSelectedOperation(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
            <option value="all">All Operations</option>
            {operations.map(op => (<option key={op} value={op}>{op}</option>))}
          </select>
        </div>
      </header>

      <div className="space-y-6">
        {averageMetrics && (<div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-gray-500">Average Duration</h3>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {averageMetrics.averageDuration.toFixed(2)} ms
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-gray-500">Average Memory Usage</h3>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {(averageMetrics.averageMemoryUsage / 1048576).toFixed(2)} MB
              </p>
            </div>
          </div>)}

        <div className="h-80">
          <react_chartjs_2_1.Line data={chartData} options={{
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }}/>
        </div>
      </div>
    </div>);
};
exports.PerformanceDashboard = PerformanceDashboard;
