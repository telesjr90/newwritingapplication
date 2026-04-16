"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainMetrics = void 0;
const react_1 = __importDefault(require("react"));
const DomainMetrics = ({ metrics, className = '' }) => {
    const getMetricColor = (value) => {
        if (value >= 0.8)
            return 'text-green-600';
        if (value >= 0.6)
            return 'text-yellow-600';
        return 'text-red-600';
    };
    const getMetricBg = (value) => {
        if (value >= 0.8)
            return 'bg-green-100';
        if (value >= 0.6)
            return 'bg-yellow-100';
        return 'bg-red-100';
    };
    const formatMetric = (value) => `${Math.round(value * 100)}%`;
    const metrics_display = [
        { label: 'Cohesion', value: metrics.cohesion, description: 'Internal relationships strength' },
        { label: 'Coupling', value: 1 - metrics.coupling, description: 'External dependency level' },
        { label: 'Complexity', value: 1 - metrics.complexity, description: 'Code and structure simplicity' },
        { label: 'Stability', value: metrics.stability, description: 'Resistance to change impact' },
        { label: 'Coverage', value: metrics.coverage, description: 'Test coverage level' }
    ];
    return (<div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Domain Metrics</h3>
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
          <span className="font-medium">Overall Health: </span>
          <span className={getMetricColor((metrics.stability * 0.3 +
            metrics.cohesion * 0.3 +
            (1 - metrics.coupling) * 0.2 +
            (1 - metrics.complexity) * 0.2))}>
            {formatMetric(metrics.stability * 0.3 +
            metrics.cohesion * 0.3 +
            (1 - metrics.coupling) * 0.2 +
            (1 - metrics.complexity) * 0.2)}
          </span>
        </div>
      </div>
    </div>);
};
exports.DomainMetrics = DomainMetrics;
