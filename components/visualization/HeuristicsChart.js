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
exports.HeuristicsChart = void 0;
const react_1 = __importStar(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const chart_js_1 = require("chart.js");
chart_js_1.Chart.register(chart_js_1.CategoryScale, chart_js_1.LinearScale, chart_js_1.BarElement, chart_js_1.Title, chart_js_1.Tooltip, chart_js_1.Legend);
const HeuristicsChart = ({ heuristics, onHeuristicSelect }) => {
    const [activeIndex, setActiveIndex] = (0, react_1.useState)(null);
    const [effectivenessFilter, setEffectivenessFilter] = (0, react_1.useState)('all');
    const [sortBy, setSortBy] = (0, react_1.useState)('effectiveness');
    const filteredHeuristics = heuristics
        .filter(h => {
        if (effectivenessFilter === 'high')
            return h.effectiveness >= 0.7;
        if (effectivenessFilter === 'low')
            return h.effectiveness < 0.7;
        return true;
    })
        .sort((a, b) => {
        if (sortBy === 'name')
            return a.name.localeCompare(b.name);
        return b.effectiveness - a.effectiveness;
    });
    const data = {
        labels: filteredHeuristics.map(h => h.name),
        datasets: [
            {
                label: 'Effectiveness',
                data: filteredHeuristics.map(h => h.effectiveness * 100),
                backgroundColor: filteredHeuristics.map((_, index) => activeIndex === index
                    ? 'rgba(75, 192, 192, 0.8)'
                    : 'rgba(75, 192, 192, 0.5)'),
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1,
                hoverBackgroundColor: 'rgba(75, 192, 192, 0.8)',
            },
        ],
    };
    const options = {
        responsive: true,
        animation: {
            duration: 500,
            easing: 'easeInOutQuart'
        },
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Heuristics Effectiveness',
            },
            tooltip: {
                callbacks: {
                    label: (context) => {
                        const heuristic = filteredHeuristics[context.dataIndex];
                        return [
                            `Effectiveness: ${context.formattedValue}%`,
                            `Applications: ${heuristic.applications.length}`
                        ];
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                max: 100,
            },
        },
        onClick: (event, elements) => {
            if (elements.length > 0) {
                const index = elements[0].index;
                setActiveIndex(index);
                onHeuristicSelect?.(filteredHeuristics[index]);
            }
        },
        onHover: (event, elements) => {
            if (elements.length > 0) {
                setActiveIndex(elements[0].index);
            }
            else {
                setActiveIndex(null);
            }
        }
    };
    return (<div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="space-x-2">
          <select value={effectivenessFilter} onChange={(e) => setEffectivenessFilter(e.target.value)} className="text-sm border rounded px-2 py-1">
            <option value="all">All Effectiveness</option>
            <option value="high">High Effectiveness (≥70%)</option>
            <option value="low">Low Effectiveness (&lt;70%)</option>
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="text-sm border rounded px-2 py-1">
            <option value="effectiveness">Sort by Effectiveness</option>
            <option value="name">Sort by Name</option>
          </select>
        </div>
        <div className="text-sm text-gray-600">
          Showing {filteredHeuristics.length} of {heuristics.length} heuristics
        </div>
      </div>
      <react_chartjs_2_1.Bar data={data} options={options}/>
    </div>);
};
exports.HeuristicsChart = HeuristicsChart;
