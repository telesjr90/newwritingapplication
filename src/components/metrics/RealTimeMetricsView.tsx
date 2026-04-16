import React, { useCallback, useState } from 'react';
import { MetricsAnalysis } from '@/components/metrics/services/processing/metrics/MetricsProcessor';
import { MetricsSnapshot } from '@/components/metrics/services/processing/metrics/RealTimeMetrics';

interface RealTimeMetricsViewProps {
  currentMetrics: MetricsSnapshot;
  metricsAnalysis: MetricsAnalysis;
  onThresholdChange: (metric: string, value: number) => void;
}

export const RealTimeMetricsView: React.FC<RealTimeMetricsViewProps> = ({
  currentMetrics,
  metricsAnalysis,
  onThresholdChange,
}) => {
  const [selectedView, setSelectedView] = useState<
    'overview' | 'performance' | 'memory' | 'progress'
  >('overview');

  const formatBytes = useCallback((bytes: number): string => {
    const units = ['B', 'KB', 'MB', 'GB'];
    let value = bytes;
    let unitIndex = 0;

    while (value >= 1024 && unitIndex < units.length - 1) {
      value /= 1024;
      unitIndex++;
    }

    return `${value.toFixed(2)} ${units[unitIndex]}`;
  }, []);

  const formatDuration = useCallback((ms: number): string => {
    if (ms === Infinity) {return 'Unknown';}
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    return hours > 0
      ? `${hours}h ${minutes % 60}m`
      : minutes > 0
      ? `${minutes}m ${seconds % 60}s`
      : `${seconds}s`;
  }, []);

  const renderOverview = () => (
    <div className="metrics-section">
      <h3>System Overview</h3>
      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Processing Rate</span>
          <span className="metric-value">
            {metricsAnalysis.performance.averageThroughput.toFixed(2)} tasks/s
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Memory Usage</span>
          <span className="metric-value">
            {formatBytes(currentMetrics.memoryUsage.heapUsed)} /{' '}
            {formatBytes(currentMetrics.memoryUsage.heapTotal)}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Queue Size</span>
          <span className="metric-value">
            {currentMetrics.performance.queueSize}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Completion</span>
          <span className="metric-value">
            {currentMetrics.progress.percentComplete.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );

  const renderPerformance = () => (
    <div className="metrics-section">
      <h3>Performance Metrics</h3>
      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Avg Processing Time</span>
          <span className="metric-value">
            {metricsAnalysis.performance.averageProcessingTime.toFixed(2)}ms
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Peak Processing Time</span>
          <span className="metric-value">
            {metricsAnalysis.performance.peakProcessingTime.toFixed(2)}ms
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Avg Throughput</span>
          <span className="metric-value">
            {metricsAnalysis.performance.averageThroughput.toFixed(2)} tasks/s
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Peak Throughput</span>
          <span className="metric-value">
            {metricsAnalysis.performance.peakThroughput.toFixed(2)} tasks/s
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Avg Latency</span>
          <span className="metric-value">
            {metricsAnalysis.performance.averageLatency.toFixed(2)}ms
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Efficiency Score</span>
          <span className="metric-value">
            {(metricsAnalysis.performance.efficiency * 100).toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );

  const renderMemory = () => (
    <div className="metrics-section">
      <h3>Memory Usage</h3>
      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Heap Used</span>
          <span className="metric-value">
            {formatBytes(currentMetrics.memoryUsage.heapUsed)}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Heap Total</span>
          <span className="metric-value">
            {formatBytes(currentMetrics.memoryUsage.heapTotal)}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">External Memory</span>
          <span className="metric-value">
            {formatBytes(currentMetrics.memoryUsage.external)}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">RSS</span>
          <span className="metric-value">
            {formatBytes(currentMetrics.memoryUsage.rss)}
          </span>
        </div>
      </div>
    </div>
  );

  const renderProgress = () => (
    <div className="metrics-section">
      <h3>Progress Tracking</h3>
      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Completion Rate</span>
          <span className="metric-value">
            {metricsAnalysis.progress.completionRate.toFixed(2)} tasks/s
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Failure Rate</span>
          <span className="metric-value">
            {metricsAnalysis.progress.failureRate.toFixed(1)}%
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Time Remaining</span>
          <span className="metric-value">
            {formatDuration(metricsAnalysis.progress.estimatedTimeRemaining)}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Task Trend</span>
          <span className="metric-value">
            {metricsAnalysis.progress.taskTrend}
          </span>
        </div>
      </div>
    </div>
  );

  const renderAlerts = () => (
    <div className="alerts-section">
      <h3>Active Alerts</h3>
      <div className="alerts-list">
        {metricsAnalysis.alerts.map((alert, index) => (
          <div key={index} className={`alert-item alert-${alert.type}`}>
            <span className="alert-message">{alert.message}</span>
            <span className="alert-value">
              {alert.value.toFixed(2)} / {alert.threshold.toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPredictions = () => (
    <div className="predictions-section">
      <h3>Predictions</h3>
      <div className="predictions-list">
        <div className="prediction-item">
          <span className="prediction-label">Estimated Completion</span>
          <span className="prediction-value">
            {new Date(
              metricsAnalysis.predictions.estimatedCompletion
            ).toLocaleString()}
          </span>
        </div>
        <div className="prediction-item">
          <span className="prediction-label">Predicted Memory Usage</span>
          <span className="prediction-value">
            {(metricsAnalysis.predictions.predictedMemoryUsage * 100).toFixed(
              1
            )}
            %
          </span>
        </div>
        <div className="prediction-item">
          <span className="prediction-label">Predicted Throughput</span>
          <span className="prediction-value">
            {metricsAnalysis.predictions.predictedThroughput.toFixed(2)} tasks/s
          </span>
        </div>
      </div>
      {metricsAnalysis.predictions.predictedBottlenecks.length > 0 && (
        <div className="bottlenecks-list">
          <h4>Potential Bottlenecks</h4>
          <ul>
            {metricsAnalysis.predictions.predictedBottlenecks.map(
              (bottleneck, index) => (
                <li key={index}>{bottleneck}</li>
              )
            )}
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <div className="metrics-view">
      <div className="metrics-nav">
        <button
          className={selectedView === 'overview' ? 'active' : ''}
          onClick={() => setSelectedView('overview')}
        >
          Overview
        </button>
        <button
          className={selectedView === 'performance' ? 'active' : ''}
          onClick={() => setSelectedView('performance')}
        >
          Performance
        </button>
        <button
          className={selectedView === 'memory' ? 'active' : ''}
          onClick={() => setSelectedView('memory')}
        >
          Memory
        </button>
        <button
          className={selectedView === 'progress' ? 'active' : ''}
          onClick={() => setSelectedView('progress')}
        >
          Progress
        </button>
      </div>

      <div className="metrics-content">
        {selectedView === 'overview' && renderOverview()}
        {selectedView === 'performance' && renderPerformance()}
        {selectedView === 'memory' && renderMemory()}
        {selectedView === 'progress' && renderProgress()}
      </div>

      {renderAlerts()}
      {renderPredictions()}

      <style jsx>{`
        .metrics-view {
          padding: 1rem;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        .metrics-nav {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .metrics-nav button {
          padding: 0.5rem 1rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          color: #2c3e50;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .metrics-nav button.active {
          background: #3498db;
          color: white;
          border-color: #2980b9;
        }

        .metrics-section {
          margin-bottom: 2rem;
        }

        h3 {
          margin: 0 0 1rem;
          color: #2c3e50;
          font-size: 1.2rem;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
        }

        .metric-card {
          padding: 1rem;
          background: #f8f9fa;
          border-radius: 4px;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .metric-label {
          font-size: 0.9rem;
          color: #7f8c8d;
        }

        .metric-value {
          font-size: 1.1rem;
          color: #2c3e50;
          font-weight: 500;
        }

        .alerts-section {
          margin-top: 2rem;
          padding-top: 1rem;
          border-top: 1px solid #eee;
        }

        .alerts-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .alert-item {
          padding: 0.75rem;
          border-radius: 4px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .alert-warning {
          background: #fff3cd;
          color: #856404;
        }

        .alert-error {
          background: #f8d7da;
          color: #721c24;
        }

        .alert-info {
          background: #cce5ff;
          color: #004085;
        }

        .predictions-section {
          margin-top: 2rem;
          padding-top: 1rem;
          border-top: 1px solid #eee;
        }

        .predictions-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .prediction-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem;
          background: #f8f9fa;
          border-radius: 4px;
        }

        .prediction-label {
          color: #7f8c8d;
        }

        .prediction-value {
          color: #2c3e50;
          font-weight: 500;
        }

        .bottlenecks-list {
          margin-top: 1rem;
        }

        .bottlenecks-list h4 {
          margin: 0 0 0.5rem;
          color: #2c3e50;
          font-size: 1rem;
        }

        .bottlenecks-list ul {
          margin: 0;
          padding-left: 1.5rem;
          color: #e74c3c;
        }

        @media (max-width: 768px) {
          .metrics-nav {
            flex-direction: column;
          }

          .metrics-grid {
            grid-template-columns: 1fr;
          }

          .prediction-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.25rem;
          }
        }
      `}</style>
    </div>
  );
};
