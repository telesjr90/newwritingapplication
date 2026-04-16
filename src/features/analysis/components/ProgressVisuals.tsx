import React, { useEffect, useRef } from 'react';
import { TrendDirection } from '@/features/analysis/components/TrendIndicators';

export interface ProgressMetrics {
  tension: number;
  pacing: number;
  flow: TrendDirection;
  quality: TrendDirection;
}

interface ProgressSection {
  id: string;
  name: string;
  value: number;
  color: string;
  description: string;
}

interface ProgressVisualsProps {
  metrics: ProgressMetrics;
  sections: ProgressSection[];
  onSectionClick?: (sectionId: string) => void;
  animate?: boolean;
}

export const ProgressVisuals: React.FC<ProgressVisualsProps> = ({
  metrics,
  sections,
  onSectionClick,
  animate = true,
}) => {
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (animate && progressRef.current) {
      const bars = progressRef.current.querySelectorAll('.progress-bar');
      bars.forEach(bar => {
        bar.classList.add('animate');
      });
    }
  }, [animate, metrics]);

  const getTrendIndicator = (direction: TrendDirection) => {
    const indicators = {
      [TrendDirection.UP]: { symbol: '↗', color: '#2ecc71' },
      [TrendDirection.DOWN]: { symbol: '↘', color: '#e74c3c' },
      [TrendDirection.STABLE]: { symbol: '→', color: '#3498db' },
    };
    return indicators[direction];
  };

  return (
    <div className="progress-visuals" ref={progressRef}>
      <div className="metrics-grid">
        <div className="metric-item">
          <div className="metric-header">
            <span className="metric-label">Tension</span>
            <span className="metric-value">{metrics.tension}%</span>
          </div>
          <div className="progress-container">
            <div
              className="progress-bar"
              style={{
                width: `${metrics.tension}%`,
                backgroundColor: '#e74c3c',
              }}
            />
          </div>
        </div>

        <div className="metric-item">
          <div className="metric-header">
            <span className="metric-label">Pacing</span>
            <span className="metric-value">{metrics.pacing}%</span>
          </div>
          <div className="progress-container">
            <div
              className="progress-bar"
              style={{
                width: `${metrics.pacing}%`,
                backgroundColor: '#3498db',
              }}
            />
          </div>
        </div>

        <div className="metric-item trend">
          <div className="metric-header">
            <span className="metric-label">Flow</span>
            <span
              className="trend-indicator"
              style={{ color: getTrendIndicator(metrics.flow).color }}
            >
              {getTrendIndicator(metrics.flow).symbol}
            </span>
          </div>
        </div>

        <div className="metric-item trend">
          <div className="metric-header">
            <span className="metric-label">Quality</span>
            <span
              className="trend-indicator"
              style={{ color: getTrendIndicator(metrics.quality).color }}
            >
              {getTrendIndicator(metrics.quality).symbol}
            </span>
          </div>
        </div>
      </div>

      <div className="sections">
        {sections.map(section => (
          <div
            key={section.id}
            className="section-item"
            onClick={() => onSectionClick?.(section.id)}
          >
            <div className="section-header">
              <span className="section-name">{section.name}</span>
              <span className="section-value">{section.value}%</span>
            </div>
            <div className="progress-container">
              <div
                className="progress-bar"
                style={{
                  width: `${section.value}%`,
                  backgroundColor: section.color,
                }}
              />
            </div>
            <div className="section-description">{section.description}</div>
          </div>
        ))}
      </div>

      <style jsx>{`
        .progress-visuals {
          background: #fff;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .metric-item {
          background: #f8f9fa;
          padding: 1rem;
          border-radius: 6px;
        }

        .metric-item.trend {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .metric-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .metric-label {
          font-weight: 500;
          color: #2c3e50;
        }

        .metric-value {
          font-weight: bold;
          color: #34495e;
        }

        .trend-indicator {
          font-size: 1.5rem;
          font-weight: bold;
        }

        .progress-container {
          height: 8px;
          background: #eee;
          border-radius: 4px;
          overflow: hidden;
        }

        .progress-bar {
          height: 100%;
          width: 0;
          border-radius: 4px;
          transition: width 1s ease-out;
        }

        .progress-bar.animate {
          width: var(--progress-width);
        }

        .sections {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .section-item {
          background: #f8f9fa;
          padding: 1rem;
          border-radius: 6px;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .section-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .section-name {
          font-weight: 500;
          color: #2c3e50;
        }

        .section-value {
          font-weight: bold;
          color: #34495e;
        }

        .section-description {
          margin-top: 0.5rem;
          font-size: 0.9rem;
          color: #7f8c8d;
        }
      `}</style>
    </div>
  );
};
