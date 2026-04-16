import React, { useCallback, useEffect, useState } from 'react';

export enum SystemStatus {
  OPTIMAL = 'optimal',
  WARNING = 'warning',
  CRITICAL = 'critical',
}

export interface SystemMetrics {
  cpuUsage: number;
  memoryUsage: number;
  storageUsage: number;
  analysisEngine: SystemStatus;
  cloudSync: SystemStatus;
  mlModels: SystemStatus;
}

export interface ResourceThresholds {
  cpu: {
    warning: number;
    critical: number;
  };
  memory: {
    warning: number;
    critical: number;
  };
  storage: {
    warning: number;
    critical: number;
  };
}

export interface SystemReport {
  timestamp: number;
  metrics: SystemMetrics;
  recommendations: string[];
  optimizationNeeded: boolean;
}

interface ResourceMonitorProps {
  metrics: SystemMetrics;
  thresholds: ResourceThresholds;
  onOptimize?: () => void;
  onGenerateReport?: (report: SystemReport) => void;
}

export const ResourceMonitor: React.FC<ResourceMonitorProps> = ({
  metrics,
  thresholds,
  onOptimize,
  onGenerateReport,
}) => {
  const [report, setReport] = useState<SystemReport>({
    timestamp: Date.now(),
    metrics,
    recommendations: [],
    optimizationNeeded: false,
  });

  const getStatusColor = useCallback((status: SystemStatus): string => {
    switch (status) {
      case SystemStatus.OPTIMAL:
        return '#2ecc71';
      case SystemStatus.WARNING:
        return '#f1c40f';
      case SystemStatus.CRITICAL:
        return '#e74c3c';
    }
  }, []);

  const getStatusIcon = useCallback((status: SystemStatus): string => {
    switch (status) {
      case SystemStatus.OPTIMAL:
        return '🟢';
      case SystemStatus.WARNING:
        return '🟡';
      case SystemStatus.CRITICAL:
        return '🔴';
    }
  }, []);

  const generateHealthReport = useCallback(() => {
    const recommendations: string[] = [];
    let optimizationNeeded = false;

    // CPU checks
    if (metrics.cpuUsage >= thresholds.cpu.critical) {
      recommendations.push(
        'Critical CPU usage detected. Consider closing unused applications.'
      );
      optimizationNeeded = true;
    } else if (metrics.cpuUsage >= thresholds.cpu.warning) {
      recommendations.push('High CPU usage. Monitor system performance.');
    }

    // Memory checks
    if (metrics.memoryUsage >= thresholds.memory.critical) {
      recommendations.push(
        'Critical memory usage. Clear cache and close unused applications.'
      );
      optimizationNeeded = true;
    } else if (metrics.memoryUsage >= thresholds.memory.warning) {
      recommendations.push('High memory usage. Consider optimization.');
    }

    // Storage checks
    if (metrics.storageUsage >= thresholds.storage.critical) {
      recommendations.push('Critical storage usage. Free up disk space.');
      optimizationNeeded = true;
    } else if (metrics.storageUsage >= thresholds.storage.warning) {
      recommendations.push('Storage space running low.');
    }

    // System status checks
    if (metrics.analysisEngine === SystemStatus.CRITICAL) {
      recommendations.push('Analysis engine needs attention.');
      optimizationNeeded = true;
    }

    if (metrics.cloudSync === SystemStatus.CRITICAL) {
      recommendations.push('Cloud sync issues detected.');
      optimizationNeeded = true;
    }

    if (metrics.mlModels === SystemStatus.CRITICAL) {
      recommendations.push('ML models need updating.');
      optimizationNeeded = true;
    }

    return {
      timestamp: Date.now(),
      metrics,
      recommendations,
      optimizationNeeded,
    };
  }, [metrics, thresholds]);

  useEffect(() => {
    const newReport = generateHealthReport();
    setReport(newReport);
    onGenerateReport?.(newReport);
  }, [metrics, generateHealthReport, onGenerateReport]);

  return (
    <div className="resource-monitor">
      <div className="monitor-header">
        <h3>Resource Monitor</h3>
        <button
          className={`optimize-button ${
            report.optimizationNeeded ? 'warning' : ''
          }`}
          onClick={onOptimize}
        >
          Optimize
        </button>
      </div>

      <div className="metrics-grid">
        <div className="metric-item">
          <span className="label">CPU Usage</span>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${metrics.cpuUsage}%`,
                backgroundColor:
                  metrics.cpuUsage >= thresholds.cpu.critical
                    ? '#e74c3c'
                    : metrics.cpuUsage >= thresholds.cpu.warning
                    ? '#f1c40f'
                    : '#2ecc71',
              }}
            />
          </div>
          <span className="value">{Math.round(metrics.cpuUsage)}%</span>
        </div>

        <div className="metric-item">
          <span className="label">Memory Usage</span>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${metrics.memoryUsage}%`,
                backgroundColor:
                  metrics.memoryUsage >= thresholds.memory.critical
                    ? '#e74c3c'
                    : metrics.memoryUsage >= thresholds.memory.warning
                    ? '#f1c40f'
                    : '#2ecc71',
              }}
            />
          </div>
          <span className="value">{Math.round(metrics.memoryUsage)}%</span>
        </div>

        <div className="metric-item">
          <span className="label">Storage Usage</span>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${metrics.storageUsage}%`,
                backgroundColor:
                  metrics.storageUsage >= thresholds.storage.critical
                    ? '#e74c3c'
                    : metrics.storageUsage >= thresholds.storage.warning
                    ? '#f1c40f'
                    : '#2ecc71',
              }}
            />
          </div>
          <span className="value">{Math.round(metrics.storageUsage)}%</span>
        </div>
      </div>

      <div className="system-status">
        <div className="status-item">
          <span
            className="status-icon"
            style={{ color: getStatusColor(metrics.analysisEngine) }}
          >
            {getStatusIcon(metrics.analysisEngine)}
          </span>
          <span className="status-label">Analysis Engine</span>
          <span className="status-text">{metrics.analysisEngine}</span>
        </div>

        <div className="status-item">
          <span
            className="status-icon"
            style={{ color: getStatusColor(metrics.cloudSync) }}
          >
            {getStatusIcon(metrics.cloudSync)}
          </span>
          <span className="status-label">Cloud Sync</span>
          <span className="status-text">{metrics.cloudSync}</span>
        </div>

        <div className="status-item">
          <span
            className="status-icon"
            style={{ color: getStatusColor(metrics.mlModels) }}
          >
            {getStatusIcon(metrics.mlModels)}
          </span>
          <span className="status-label">ML Models</span>
          <span className="status-text">{metrics.mlModels}</span>
        </div>
      </div>

      {report.recommendations.length > 0 && (
        <div className="recommendations">
          <h4>Recommendations</h4>
          <ul>
            {report.recommendations.map((recommendation, index) => (
              <li key={index}>{recommendation}</li>
            ))}
          </ul>
        </div>
      )}

      <style jsx>{`
        .resource-monitor {
          background: #fff;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .monitor-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .monitor-header h3 {
          margin: 0;
          color: #2c3e50;
          font-size: 1.2rem;
        }

        .optimize-button {
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 4px;
          background: #3498db;
          color: white;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .optimize-button.warning {
          background: #f1c40f;
          animation: pulse 2s infinite;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .metric-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .progress-bar {
          height: 8px;
          background: #eee;
          border-radius: 4px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          transition: width 0.3s ease, background-color 0.3s ease;
        }

        .system-status {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .status-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem;
          background: #f8f9fa;
          border-radius: 4px;
        }

        .status-icon {
          font-size: 1.2rem;
        }

        .status-label {
          color: #7f8c8d;
          font-size: 0.9rem;
        }

        .status-text {
          margin-left: auto;
          font-weight: 500;
          color: #2c3e50;
        }

        .recommendations {
          background: #fff3cd;
          border-radius: 4px;
          padding: 1rem;
        }

        .recommendations h4 {
          margin: 0 0 0.5rem;
          color: #856404;
        }

        .recommendations ul {
          margin: 0;
          padding-left: 1.5rem;
          color: #856404;
        }

        .recommendations li {
          margin-bottom: 0.25rem;
        }

        .label {
          color: #7f8c8d;
          font-size: 0.9rem;
        }

        .value {
          font-weight: 500;
          color: #2c3e50;
        }

        @keyframes pulse {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.05);
            opacity: 0.8;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @media (max-width: 768px) {
          .metrics-grid,
          .system-status {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};
