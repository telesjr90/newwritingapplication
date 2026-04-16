import React from 'react';

export enum TrendDirection {
  UP = 'up',
  DOWN = 'down',
  STABLE = 'stable',
}

export interface TrendPoint {
  value: number;
  timestamp: number;
}

export interface TrendData {
  id: string;
  name: string;
  direction: TrendDirection;
  currentValue: number;
  previousValue: number;
  history: TrendPoint[];
  color: string;
}

interface TrendIndicatorsProps {
  trends: TrendData[];
  onTrendClick?: (trendId: string) => void;
}

const getTrendIcon = (direction: TrendDirection) => {
  switch (direction) {
    case TrendDirection.UP:
      return '↗';
    case TrendDirection.DOWN:
      return '↘';
    case TrendDirection.STABLE:
      return '→';
  }
};

const getChangePercentage = (current: number, previous: number): string => {
  if (previous === 0) {return '+0%';}
  const change = ((current - previous) / previous) * 100;
  return `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
};

export const TrendIndicators: React.FC<TrendIndicatorsProps> = ({
  trends,
  onTrendClick,
}) => {
  return (
    <div className="trend-indicators">
      {trends.map(trend => (
        <div
          key={trend.id}
          className="trend-item"
          onClick={() => onTrendClick?.(trend.id)}
          style={{ borderColor: trend.color }}
        >
          <div className="trend-header">
            <span className="trend-name">{trend.name}</span>
            <span
              className={`trend-direction ${trend.direction.toLowerCase()}`}
              title={`${trend.direction} trend`}
            >
              {getTrendIcon(trend.direction)}
            </span>
          </div>
          <div className="trend-values">
            <span className="current-value">
              {trend.currentValue.toFixed(1)}
            </span>
            <span className="change-percentage">
              {getChangePercentage(trend.currentValue, trend.previousValue)}
            </span>
          </div>
          <div className="trend-chart">
            {trend.history.map((point, index) => (
              <div
                key={index}
                className="chart-bar"
                style={{
                  height: `${
                    (point.value /
                      Math.max(...trend.history.map(p => p.value))) *
                    100
                  }%`,
                  backgroundColor: trend.color,
                }}
                title={`Value: ${point.value.toFixed(1)}`}
              />
            ))}
          </div>
        </div>
      ))}

      <style jsx>{`
        .trend-indicators {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          padding: 1rem;
        }

        .trend-item {
          background: #fff;
          border-radius: 8px;
          padding: 1rem;
          border-left: 4px solid;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .trend-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
        }

        .trend-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .trend-name {
          font-weight: 500;
          color: #333;
        }

        .trend-direction {
          font-size: 1.2rem;
          font-weight: bold;
        }

        .trend-direction.up {
          color: #2ecc71;
        }

        .trend-direction.down {
          color: #e74c3c;
        }

        .trend-direction.stable {
          color: #3498db;
        }

        .trend-values {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 1rem;
        }

        .current-value {
          font-size: 1.5rem;
          font-weight: bold;
          color: #2c3e50;
        }

        .change-percentage {
          font-size: 0.9rem;
          color: #7f8c8d;
        }

        .trend-chart {
          height: 40px;
          display: flex;
          align-items: flex-end;
          gap: 2px;
          padding-top: 0.5rem;
          border-top: 1px solid #eee;
        }

        .chart-bar {
          flex: 1;
          min-height: 1px;
          background-color: #3498db;
          border-radius: 2px 2px 0 0;
          transition: height 0.3s ease;
        }
      `}</style>
    </div>
  );
};
