"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetricsPanel = void 0;
const react_1 = __importDefault(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const MetricsPanel = ({ data, events }) => {
    return (<div className="space-y-6">
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="font-medium mb-4">System Metrics</h3>
        <react_chartjs_2_1.Line data={data} options={{
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 1
                }
            }
        }}/>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-medium mb-4">Memory Usage</h3>
          <div className="text-3xl font-bold">
            {(events
            .filter(e => e.data.name === 'memory_usage')
            .slice(-1)[0]?.data.value * 100).toFixed(1)}%
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-medium mb-4">CPU Usage</h3>
          <div className="text-3xl font-bold">
            {(events
            .filter(e => e.data.name === 'cpu_usage')
            .slice(-1)[0]?.data.value * 100).toFixed(1)}%
          </div>
        </div>
      </div>
    </div>);
};
exports.MetricsPanel = MetricsPanel;
