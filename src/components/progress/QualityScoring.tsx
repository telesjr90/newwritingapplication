import React, { useCallback, useMemo } from 'react';

export interface QualityMetric {
  id: string;
  name: string;
  score: number;
  weight: number;
  description: string;
  recommendations: string[];
}

export interface QualityCategory {
  id: string;
  name: string;
  metrics: QualityMetric[];
  weight: number;
}

interface QualityScoreProps {
  categories: QualityCategory[];
  onMetricClick?: (metricId: string) => void;
  onCategoryClick?: (categoryId: string) => void;
}

export const QualityScoring: React.FC<QualityScoreProps> = ({
  categories,
  onMetricClick,
  onCategoryClick,
}) => {
  const overallScore = useMemo(() => {
    const totalWeight = categories.reduce(
      (sum, category) => sum + category.weight,
      0
    );
    const weightedScore = categories.reduce((sum, category) => {
      const categoryScore =
        category.metrics.reduce((metricSum, metric) => {
          return metricSum + metric.score * metric.weight;
        }, 0) /
        category.metrics.reduce(
          (weightSum, metric) => weightSum + metric.weight,
          0
        );
      return sum + categoryScore * category.weight;
    }, 0);
    return weightedScore / totalWeight;
  }, [categories]);

  const getScoreColor = useCallback((score: number): string => {
    if (score >= 90) {return '#2ecc71';}
    if (score >= 80) {return '#3498db';}
    if (score >= 70) {return '#f1c40f';}
    if (score >= 60) {return '#e67e22';}
    return '#e74c3c';
  }, []);

  const getGradeLabel = useCallback((score: number): string => {
    if (score >= 97) {return 'A+';}
    if (score >= 93) {return 'A';}
    if (score >= 90) {return 'A-';}
    if (score >= 87) {return 'B+';}
    if (score >= 83) {return 'B';}
    if (score >= 80) {return 'B-';}
    if (score >= 77) {return 'C+';}
    if (score >= 73) {return 'C';}
    if (score >= 70) {return 'C-';}
    if (score >= 67) {return 'D+';}
    if (score >= 63) {return 'D';}
    if (score >= 60) {return 'D-';}
    return 'F';
  }, []);

  return (
    <div className="quality-scoring">
      <div className="scoring-header">
        <h3>Quality Score</h3>
        <div className="overall-score">
          <div
            className="score-circle"
            style={{
              background: `conic-gradient(${getScoreColor(
                overallScore
              )} ${overallScore}%, #eee ${overallScore}% 100%)`,
            }}
          >
            <span className="score-value">{Math.round(overallScore)}</span>
            <span className="score-grade">{getGradeLabel(overallScore)}</span>
          </div>
        </div>
      </div>

      <div className="categories-list">
        {categories.map(category => (
          <div
            key={category.id}
            className="category-item"
            onClick={() => onCategoryClick?.(category.id)}
          >
            <div className="category-header">
              <h4>{category.name}</h4>
              <span className="category-score">
                {getGradeLabel(
                  category.metrics.reduce(
                    (sum, metric) => sum + metric.score * metric.weight,
                    0
                  ) /
                    category.metrics.reduce(
                      (sum, metric) => sum + metric.weight,
                      0
                    )
                )}
              </span>
            </div>

            <div className="metrics-list">
              {category.metrics.map(metric => (
                <div
                  key={metric.id}
                  className="metric-item"
                  onClick={e => {
                    e.stopPropagation();
                    onMetricClick?.(metric.id);
                  }}
                >
                  <div className="metric-header">
                    <span className="metric-name">{metric.name}</span>
                    <span
                      className="metric-score"
                      style={{ color: getScoreColor(metric.score) }}
                    >
                      {getGradeLabel(metric.score)}
                    </span>
                  </div>
                  <div className="metric-bar">
                    <div
                      className="metric-fill"
                      style={{
                        width: `${metric.score}%`,
                        backgroundColor: getScoreColor(metric.score),
                      }}
                    />
                  </div>
                  {metric.recommendations.length > 0 && (
                    <div className="metric-recommendations">
                      <ul>
                        {metric.recommendations.map((recommendation, index) => (
                          <li key={index}>{recommendation}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        .quality-scoring {
          background: #fff;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .scoring-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .scoring-header h3 {
          margin: 0;
          color: #2c3e50;
          font-size: 1.2rem;
        }

        .overall-score {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .score-circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .score-value {
          font-size: 1.5rem;
          font-weight: bold;
          color: #2c3e50;
        }

        .score-grade {
          font-size: 0.9rem;
          color: #7f8c8d;
        }

        .categories-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .category-item {
          background: #f8f9fa;
          border-radius: 6px;
          padding: 1rem;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .category-item:hover {
          transform: translateY(-2px);
        }

        .category-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .category-header h4 {
          margin: 0;
          color: #2c3e50;
          font-size: 1.1rem;
        }

        .category-score {
          font-weight: bold;
          color: #2c3e50;
        }

        .metrics-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .metric-item {
          background: white;
          border-radius: 4px;
          padding: 1rem;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .metric-item:hover {
          transform: translateX(4px);
        }

        .metric-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .metric-name {
          color: #2c3e50;
          font-weight: 500;
        }

        .metric-score {
          font-weight: bold;
        }

        .metric-bar {
          height: 4px;
          background: #eee;
          border-radius: 2px;
          overflow: hidden;
          margin-bottom: 0.5rem;
        }

        .metric-fill {
          height: 100%;
          transition: width 0.3s ease, background-color 0.3s ease;
        }

        .metric-recommendations {
          margin-top: 0.5rem;
          font-size: 0.9rem;
        }

        .metric-recommendations ul {
          margin: 0;
          padding-left: 1.5rem;
          color: #7f8c8d;
        }

        .metric-recommendations li {
          margin-bottom: 0.25rem;
        }

        @media (max-width: 768px) {
          .scoring-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }

          .overall-score {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};
