"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProgressChart = void 0;
const react_1 = __importDefault(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const ProgressChart = ({ history, timeRange }) => {
    const data = {
        labels: history.map(h => new Date(h.timestamp).toLocaleDateString()),
        datasets: [{
                label: 'Progress',
                data: history.map(h => h.progress),
                fill: false,
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1
            }]
    };
    const options = {
        responsive: true,
        scales: {
            y: {
                beginAtZero: true,
                max: 100
            }
        }
    };
    return (<div className="progress-chart">
      <h3>Progress Over Time</h3>
      <react_chartjs_2_1.Line data={data} options={options}/>
    </div>);
};
exports.ProgressChart = ProgressChart;
