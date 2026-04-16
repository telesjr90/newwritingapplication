"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BeliefMetrics = void 0;
const react_1 = __importDefault(require("react"));
const novo_elements_1 = require("novo-elements");
const BeliefMetrics = ({ system }) => {
    const { metrics } = system;
    const formatMetric = (value) => {
        return `${(value * 100).toFixed(1)}%`;
    };
    return (<novo_elements_1.NovoCard className="belief-metrics p-4">
      <h3 className="text-lg font-semibold mb-4">System Metrics</h3>
      <div className="space-y-4">
        <div className="metric-item">
          <div className="flex justify-between mb-1">
            <span>Coherence</span>
            <span>{formatMetric(metrics.coherence)}</span>
          </div>
          <novo_elements_1.NovoProgress value={metrics.coherence * 100}/>
        </div>
        <div className="metric-item">
          <div className="flex justify-between mb-1">
            <span>Stability</span>
            <span>{formatMetric(metrics.stability)}</span>
          </div>
          <novo_elements_1.NovoProgress value={metrics.stability * 100}/>
        </div>
        <div className="metric-item">
          <div className="flex justify-between mb-1">
            <span>Impact</span>
            <span>{formatMetric(metrics.impact)}</span>
          </div>
          <novo_elements_1.NovoProgress value={metrics.impact * 100}/>
        </div>
        <div className="metric-item">
          <div className="flex justify-between mb-1">
            <span>Evidence</span>
            <span>{formatMetric(metrics.evidence)}</span>
          </div>
          <novo_elements_1.NovoProgress value={metrics.evidence * 100}/>
        </div>
        <div className="metric-item">
          <div className="flex justify-between mb-1">
            <span>Confidence</span>
            <span>{formatMetric(metrics.confidence)}</span>
          </div>
          <novo_elements_1.NovoProgress value={metrics.confidence * 100}/>
        </div>
      </div>
    </novo_elements_1.NovoCard>);
};
exports.BeliefMetrics = BeliefMetrics;
