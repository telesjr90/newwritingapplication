"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainMetricsChart = void 0;
const react_1 = __importDefault(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const DomainMetricsChart = ({ metrics, timeRange, height = 300 }) => {
    const labels = metrics.map((_, index) => `T-${metrics.length - index}`);
    const data = {
        labels,
        datasets: [
            {
                label: 'Stability',
                data: metrics.map(m => m.stability * 100),
                borderColor: '#10b981', // emerald-500
                tension: 0.1
            },
            {
                label: 'Complexity',
                data: metrics.map(m => (1 - m.complexity) * 100), // Inverted for better visualization
                borderColor: '#3b82f6', // blue-500
                tension: 0.1
            },
            {
                label: 'Coverage',
                data: metrics.map(m => m.coverage * 100),
                borderColor: '#f59e0b', // amber-500
                tension: 0.1
            }
        ]
    };
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: true,
                max: 100,
                ticks: {
                    callback: (value) => `${value}%`
                }
            }
        },
        plugins: {
            legend: {
                position: 'top'
            },
            tooltip: {
                callbacks: {
                    label: (context) => `${context.dataset.label}: ${context.parsed.y.toFixed(1)}%`
                }
            }
        }
    };
    return (<div className="bg-white shadow rounded-lg p-6">
      <div className="h-[300px]" style={{ height }}>
        <react_chartjs_2_1.Line data={data} options={options}/>
      </div>
    </div>);
};
exports.DomainMetricsChart = DomainMetricsChart;
