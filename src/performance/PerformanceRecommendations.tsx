import React from 'react';
import { PerformanceMetrics } from './PerformanceMonitor';

interface Recommendation {
  type: 'warning' | 'error' | 'success';
  message: string;
  action: string;
}

const analyzeMetrics = (metrics: PerformanceMetrics): Recommendation[] => {
  const recommendations: Recommendation[] = [];

  // FPS Analysis
  if (metrics.fps < 30) {
    recommendations.push({
      type: 'error',
      message: 'Low frame rate detected',
      action: 'Consider reducing animations and optimizing render performance.',
    });
  } else if (metrics.fps < 50) {
    recommendations.push({
      type: 'warning',
      message: 'Frame rate could be improved',
      action: 'Review animations and heavy computations.',
    });
  }

  // Memory Analysis
  const memoryUsageRatio =
    metrics.memory.usedJSHeapSize / metrics.memory.totalJSHeapSize;
  if (memoryUsageRatio > 0.9) {
    recommendations.push({
      type: 'error',
      message: 'High memory usage',
      action: 'Check for memory leaks and optimize data structures.',
    });
  } else if (memoryUsageRatio > 0.7) {
    recommendations.push({
      type: 'warning',
      message: 'Memory usage is getting high',
      action: 'Consider implementing memory optimization strategies.',
    });
  }

  // Web Vitals Analysis
  if (metrics.timing.fcp > 2000) {
    recommendations.push({
      type: 'error',
      message: 'Slow First Contentful Paint',
      action: 'Optimize initial render and reduce blocking resources.',
    });
  }

  if (metrics.timing.lcp > 2500) {
    recommendations.push({
      type: 'error',
      message: 'Poor Largest Contentful Paint',
      action: 'Optimize critical rendering path and largest content element.',
    });
  }

  if (metrics.timing.fid > 100) {
    recommendations.push({
      type: 'warning',
      message: 'High First Input Delay',
      action: 'Optimize JavaScript execution and reduce main thread blocking.',
    });
  }

  if (metrics.timing.cls > 0.1) {
    recommendations.push({
      type: 'warning',
      message: 'Layout shifts detected',
      action:
        'Reserve space for dynamic content and optimize loading sequences.',
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      type: 'success',
      message: 'Performance metrics are within acceptable ranges',
      action: 'Continue monitoring for any changes.',
    });
  }

  return recommendations;
};

interface Props {
  metrics: PerformanceMetrics;
}

export const PerformanceRecommendations: React.FC<Props> = ({ metrics }) => {
  const recommendations = analyzeMetrics(metrics);

  const getRecommendationStyle = (type: Recommendation['type']) => {
    const baseStyle = {
      padding: '12px',
      marginBottom: '8px',
      borderRadius: '4px',
      border: '1px solid',
    };

    switch (type) {
      case 'error':
        return {
          ...baseStyle,
          backgroundColor: '#ffebee',
          borderColor: '#ef5350',
          color: '#c62828',
        };
      case 'warning':
        return {
          ...baseStyle,
          backgroundColor: '#fff3e0',
          borderColor: '#ffb74d',
          color: '#ef6c00',
        };
      case 'success':
        return {
          ...baseStyle,
          backgroundColor: '#e8f5e9',
          borderColor: '#66bb6a',
          color: '#2e7d32',
        };
      default:
        return baseStyle;
    }
  };

  return (
    <div style={{ marginTop: '16px' }}>
      <h3>Performance Recommendations</h3>
      {recommendations.map((recommendation, index) => (
        <div key={index} style={getRecommendationStyle(recommendation.type)}>
          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
            {recommendation.message}
          </div>
          <div>{recommendation.action}</div>
        </div>
      ))}
    </div>
  );
};
