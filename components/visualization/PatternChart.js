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
exports.PatternChart = void 0;
const react_1 = __importStar(require("react"));
const chart_js_1 = require("chart.js");
const react_chartjs_2_1 = require("react-chartjs-2");
chart_js_1.Chart.register(chart_js_1.ArcElement, chart_js_1.Tooltip, chart_js_1.Legend);
const PatternChart = ({ patterns, onPatternTypeSelect }) => {
    const [activeIndex, setActiveIndex] = (0, react_1.useState)(null);
    const [focusedIndex, setFocusedIndex] = (0, react_1.useState)(null);
    const handleKeyDown = (0, react_1.useCallback)((e) => {
        if (focusedIndex === null)
            return;
        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowDown':
                e.preventDefault();
                setFocusedIndex((prev) => (prev === null ? 0 : (prev + 1) % 3));
                break;
            case 'ArrowLeft':
            case 'ArrowUp':
                e.preventDefault();
                setFocusedIndex((prev) => (prev === null ? 2 : (prev - 1 + 3) % 3));
                break;
            case 'Enter':
            case ' ':
                e.preventDefault();
                onPatternTypeSelect?.(['thinking', 'decision', 'behavior'][focusedIndex]);
                break;
        }
    }, [focusedIndex, onPatternTypeSelect]);
    (0, react_1.useEffect)(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);
    const data = {
        labels: ['Thinking', 'Decision', 'Behavior'],
        datasets: [
            {
                data: [
                    patterns.filter(p => p.type === 'thinking').length,
                    patterns.filter(p => p.type === 'decision').length,
                    patterns.filter(p => p.type === 'behavior').length,
                ],
                backgroundColor: [
                    'rgba(54, 162, 235, 0.2)',
                    'rgba(75, 192, 192, 0.2)',
                    'rgba(153, 102, 255, 0.2)',
                ].map((color, index) => activeIndex === index ? color.replace('0.2', '0.4') : color),
                borderColor: [
                    'rgba(54, 162, 235, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                ],
                borderWidth: activeIndex !== null ? 2 : 1,
                hoverBackgroundColor: [
                    'rgba(54, 162, 235, 0.4)',
                    'rgba(75, 192, 192, 0.4)',
                    'rgba(153, 102, 255, 0.4)',
                ],
            },
        ],
    };
    const options = {
        responsive: true,
        animation: {
            animateScale: true,
            animateRotate: true,
            duration: 500
        },
        onClick: (event, elements) => {
            if (elements.length > 0) {
                const index = elements[0].index;
                setActiveIndex(index);
                onPatternTypeSelect?.(['thinking', 'decision', 'behavior'][index]);
            }
        },
        onHover: (event, elements) => {
            if (elements.length > 0) {
                setActiveIndex(elements[0].index);
            }
            else {
                setActiveIndex(null);
            }
        },
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    generateLabels: (chart) => {
                        const labels = chart_js_1.Chart.defaults.plugins.legend.labels.generateLabels(chart);
                        return labels.map((label, i) => ({
                            ...label,
                            fillStyle: activeIndex === i ? label.fillStyle.replace('0.2', '0.4') : label.fillStyle,
                            hidden: false,
                            lineCap: focusedIndex === i ? 'round' : 'butt',
                            lineWidth: focusedIndex === i ? 2 : 1
                        }));
                    }
                }
            },
            tooltip: {
                callbacks: {
                    label: (context) => {
                        const type = ['thinking', 'decision', 'behavior'][context.dataIndex];
                        const count = patterns.filter(p => p.type === type).length;
                        const examples = patterns
                            .filter(p => p.type === type)
                            .slice(0, 2)
                            .map(p => p.description);
                        return [
                            `${type}: ${count} patterns`,
                            ...examples.map(ex => `• ${ex}`)
                        ];
                    }
                }
            }
        }
    };
    return (<div className="w-full max-w-md mx-auto" tabIndex={0} role="group" aria-label="Pattern type distribution" onFocus={() => setFocusedIndex(0)} onBlur={() => setFocusedIndex(null)}>
      <react_chartjs_2_1.Pie data={data} options={options}/>
      <div className="mt-4 text-sm text-gray-600" role="status" aria-live="polite">
        {focusedIndex !== null && (<p>
            Use arrow keys to navigate. Press Enter to select 
            {' '}{['thinking', 'decision', 'behavior'][focusedIndex]} patterns.
          </p>)}
      </div>
    </div>);
};
exports.PatternChart = PatternChart;
