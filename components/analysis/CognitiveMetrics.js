"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CognitiveMetrics = void 0;
const react_1 = __importDefault(require("react"));
const CognitiveMetrics = ({ metrics, className = '' }) => {
    const getMetricColor = (value) => {
        if (value >= 0.8)
            return 'text-emerald-600';
        if (value >= 0.6)
            return 'text-amber-600';
        return 'text-rose-600';
    };
    const getMetricBg = (value) => {
        if (value >= 0.8)
            return 'bg-emerald-100';
        if (value >= 0.6)
            return 'bg-amber-100';
        return 'bg-rose-100';
    };
    const formatMetric = (value) => `${Math.round(value * 100)}%`;
    const metrics_display = [
        { label: 'Clarity', value: metrics.clarity, description: 'Clear understanding and expression of concepts' },
        { label: 'Consistency', value: metrics.consistency, description: 'Logical coherence across beliefs and decisions' },
        { label: 'Adaptability', value: metrics.adaptability, description: 'Ability to update beliefs with new information' },
        { label: 'Rationality', value: metrics.rationality, description: 'Evidence-based reasoning and decision making' },
        { label: 'Awareness', value: metrics.awareness, description: 'Recognition of cognitive biases and limitations' }
    ];
    return (<div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Cognitive Health Metrics</h3>
      <div className="grid grid-cols-1 gap-4">
        {metrics_display.map(({ label, value, description }) => (<div key={label} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-medium text-gray-900">{label}</span>
                <span className={`text-sm font-semibold ${getMetricColor(value)}`}>
                  {formatMetric(value)}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">{description}</p>
            </div>
            <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${getMetricBg(value)}`} style={{ width: `${value * 100}%` }}/>
            </div>
          </div>))}
      </div>
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-500">
          <span className="font-medium">Overall Cognitive Health: </span>
          <span className={getMetricColor((metrics.clarity * 0.2 +
            metrics.consistency * 0.2 +
            metrics.adaptability * 0.2 +
            metrics.rationality * 0.2 +
            metrics.awareness * 0.2))}>
            {formatMetric(metrics.clarity * 0.2 +
            metrics.consistency * 0.2 +
            metrics.adaptability * 0.2 +
            metrics.rationality * 0.2 +
            metrics.awareness * 0.2)}
          </span>
        </div>
      </div>
    </div>);
};
exports.CognitiveMetrics = CognitiveMetrics;
