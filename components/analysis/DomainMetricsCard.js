"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainMetricsCard = void 0;
const react_1 = __importDefault(require("react"));
const DomainMetricsCard = ({ metrics, title = 'Domain Metrics', showTrends = false }) => {
    const getMetricColor = (value) => {
        if (value >= 0.8)
            return 'text-green-500';
        if (value >= 0.6)
            return 'text-yellow-500';
        return 'text-red-500';
    };
    const getMetricTrend = (current, previous = 0) => {
        const diff = current - previous;
        if (Math.abs(diff) < 0.05)
            return '→';
        return diff > 0 ? '↑' : '↓';
    };
    const formatMetric = (value) => {
        return `${(value * 100).toFixed(0)}%`;
    };
    return (<div className="bg-white shadow rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <div className="grid grid-cols-3 gap-6">
        <div>
          <p className="text-sm text-gray-600 mb-1">Stability</p>
          <div className="flex items-center gap-2">
            <span className={`text-2xl font-bold ${getMetricColor(metrics.stability)}`}>
              {formatMetric(metrics.stability)}
            </span>
            {showTrends && (<span className="text-gray-500">
                {getMetricTrend(metrics.stability)}
              </span>)}
          </div>
        </div>
        <div>
          <p className="text-sm text-gray-600 mb-1">Complexity</p>
          <div className="flex items-center gap-2">
            <span className={`text-2xl font-bold ${getMetricColor(1 - metrics.complexity)}`}>
              {formatMetric(metrics.complexity)}
            </span>
            {showTrends && (<span className="text-gray-500">
                {getMetricTrend(1 - metrics.complexity)}
              </span>)}
          </div>
        </div>
        <div>
          <p className="text-sm text-gray-600 mb-1">Coverage</p>
          <div className="flex items-center gap-2">
            <span className={`text-2xl font-bold ${getMetricColor(metrics.coverage)}`}>
              {formatMetric(metrics.coverage)}
            </span>
            {showTrends && (<span className="text-gray-500">
                {getMetricTrend(metrics.coverage)}
              </span>)}
          </div>
        </div>
      </div>
    </div>);
};
exports.DomainMetricsCard = DomainMetricsCard;
