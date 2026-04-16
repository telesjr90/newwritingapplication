"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConflictAnalysis = void 0;
const react_1 = __importDefault(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const chart_js_1 = require("chart.js");
// Register Chart.js components
chart_js_1.Chart.register(chart_js_1.CategoryScale, chart_js_1.LinearScale, chart_js_1.PointElement, chart_js_1.LineElement, chart_js_1.Title, chart_js_1.Tooltip, chart_js_1.Legend);
const ConflictAnalysis = ({ analysis }) => {
    return (<div className="space-y-6">
      <h2 className="text-xl font-semibold">Conflict Analysis</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-4">Conflict Progression</h3>
          <react_chartjs_2_1.Line data={{
            labels: analysis.conflicts.map(c => c.stage),
            datasets: [{
                    label: 'Intensity',
                    data: analysis.conflicts.map(c => c.intensity),
                    borderColor: 'rgb(59, 130, 246)',
                    tension: 0.1
                }]
        }} options={{
            responsive: true,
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
exports.ConflictAnalysis = ConflictAnalysis;
