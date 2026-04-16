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
exports.ImpactTimeline = void 0;
const react_1 = __importStar(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const usePerformanceMonitor_1 = require("../../hooks/usePerformanceMonitor");
const monitoring_1 = require("../../services/monitoring");
const ImpactTimeline = ({ timeline, selectedCategory }) => {
    (0, usePerformanceMonitor_1.usePerformanceMonitor)('ImpactTimeline');
    // Process timeline data
    const processedData = (0, react_1.useMemo)(() => {
        let filtered = timeline;
        if (selectedCategory) {
            filtered = timeline.filter(event => event.category === selectedCategory);
        }
        // Sort by date
        filtered = [...filtered].sort((a, b) => a.date.getTime() - b.date.getTime());
        // Group by type
        const byType = filtered.reduce((acc, event) => {
            acc[event.type] = (acc[event.type] || 0) + 1;
            return acc;
        }, {});
        // Calculate cumulative impact
        const cumulativeImpact = filtered.reduce((acc, event) => {
            const lastValue = acc[acc.length - 1]?.value || 0;
            acc.push({
                date: event.date,
                value: lastValue + event.magnitude
            });
            return acc;
        }, []);
        return { filtered, byType, cumulativeImpact };
    }, [timeline, selectedCategory]);
    const data = {
        labels: processedData.filtered.map(event => event.date.toLocaleDateString()),
        datasets: [
            {
                label: 'Impact Magnitude',
                data: processedData.filtered.map(event => event.magnitude),
                borderColor: 'rgb(59, 130, 246)', // blue
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                pointBackgroundColor: processedData.filtered.map(event => event.type === 'onset' ? 'rgb(16, 185, 129)' : // green
                    event.type === 'peak' ? 'rgb(239, 68, 68)' : // red
                        event.type === 'milestone' ? 'rgb(245, 158, 11)' : // yellow
                            event.type === 'mitigation' ? 'rgb(139, 92, 246)' : // purple
                                'rgb(107, 114, 128)' // gray
                ),
                pointRadius: 6,
                tension: 0.4
            },
            {
                label: 'Cumulative Impact',
                data: processedData.cumulativeImpact.map(point => point.value),
                borderColor: 'rgb(107, 114, 128)', // gray
                borderDash: [5, 5],
                pointRadius: 0,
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
                        const event = processedData.filtered[context[0].dataIndex];
                        return [
                            `Type: ${event.type}`,
                            `Category: ${event.category}`,
                            `Description: ${event.description}`,
                            `Indicators: ${event.indicators.length}`,
                            ...event.indicators.map(i => `• ${i.name}: ${i.value}${i.unit}`)
                        ];
                    }
                }
            }
        },
        scales: {
            x: {
                title: {
                    display: true,
                    text: 'Date'
                }
            },
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Impact Magnitude'
                }
            }
        },
        onClick: (event, elements) => {
            if (elements.length > 0) {
                const index = elements[0].index;
                const timelineEvent = processedData.filtered[index];
                monitoring_1.monitoring.logEvent('impact_timeline_event_clicked', {
                    eventId: timelineEvent.id,
                    type: timelineEvent.type,
                    category: timelineEvent.category
                });
            }
        }
    };
    return (<div className="space-y-6">
      {/* Main Timeline */}
      <div className="bg-white p-4 rounded-lg shadow">
        <react_chartjs_2_1.Line data={data} options={options}/>
      </div>

      {/* Event Type Summary */}
      <div className="grid grid-cols-5 gap-2">
        {['onset', 'peak', 'milestone', 'mitigation', 'resolution'].map(type => (<div key={type} className="text-center">
            <div className={`text-sm font-medium ${type === 'onset' ? 'text-green-600' :
                type === 'peak' ? 'text-red-600' :
                    type === 'milestone' ? 'text-yellow-600' :
                        type === 'mitigation' ? 'text-purple-600' :
                            'text-gray-600'}`}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </div>
            <div className="text-lg font-bold">
              {processedData.byType[type] || 0}
            </div>
          </div>))}
      </div>

      {/* Timeline Legend */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Total Events</div>
          <div className="font-medium">{processedData.filtered.length}</div>
        </div>
        <div className="bg-gray-50 p-3 rounded">
          <div className="text-gray-600">Cumulative Impact</div>
          <div className="font-medium">
            {processedData.cumulativeImpact[processedData.cumulativeImpact.length - 1]?.value.toFixed(2) || 0}
          </div>
        </div>
      </div>
    </div>);
};
exports.ImpactTimeline = ImpactTimeline;
