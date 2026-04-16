import React, { useEffect } from 'react';
import {
  PerformanceHistory,
  usePerformanceHistory,
} from './PerformanceHistory';
import { usePerformanceMonitor } from './PerformanceMonitor';
import { PerformanceRecommendations } from './PerformanceRecommendations';

export const PerformanceDashboard: React.FC = () => {
  const metrics = usePerformanceMonitor();
  const { history, addDataPoint } = usePerformanceHistory();

  useEffect(() => {
    // Update history every second
    const interval = setInterval(() => {
      addDataPoint(metrics);
    }, 1000);

    return () => clearInterval(interval);
  }, [metrics, addDataPoint]);

  return (
    <div
      style={{
        padding: '24px',
        backgroundColor: '#f5f5f5',
        minHeight: '100vh',
      }}
    >
      <h2>Performance Dashboard</h2>
      <div
        style={{
          display: 'grid',
          gap: '24px',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          marginTop: '24px',
        }}
      >
        <div
          style={{
            backgroundColor: '#fff',
            padding: '16px',
            borderRadius: '4px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
        >
          <h3>Current Metrics</h3>
          <div style={{ marginTop: '16px' }}>
            <div>
              <strong>FPS:</strong> {metrics.fps}
            </div>
            <div>
              <strong>Memory Usage:</strong>{' '}
              {(metrics.memory.usedJSHeapSize / (1024 * 1024)).toFixed(2)} MB /{' '}
              {(metrics.memory.totalJSHeapSize / (1024 * 1024)).toFixed(2)} MB
            </div>
            <div>
              <strong>Web Vitals:</strong>
              <ul>
                <li>FCP: {metrics.timing.fcp.toFixed(2)}ms</li>
                <li>LCP: {metrics.timing.lcp.toFixed(2)}ms</li>
                <li>FID: {metrics.timing.fid.toFixed(2)}ms</li>
                <li>CLS: {metrics.timing.cls.toFixed(3)}</li>
              </ul>
            </div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#fff',
            padding: '16px',
            borderRadius: '4px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
        >
          <PerformanceRecommendations metrics={metrics} />
        </div>
      </div>

      <div
        style={{
          backgroundColor: '#fff',
          padding: '16px',
          borderRadius: '4px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginTop: '24px',
        }}
      >
        <PerformanceHistory history={history} />
      </div>

      <div
        style={{
          marginTop: '24px',
          padding: '16px',
          backgroundColor: '#fff',
          borderRadius: '4px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        }}
      >
        <h3>Performance Tips</h3>
        <ul style={{ marginTop: '16px' }}>
          <li>
            <strong>FPS Target:</strong> Aim for 60 FPS for smooth animations
            and interactions.
          </li>
          <li>
            <strong>Memory Management:</strong> Keep memory usage below 70% of
            total available memory.
          </li>
          <li>
            <strong>Web Vitals Targets:</strong>
            <ul>
              <li>FCP: Less than 1.8 seconds</li>
              <li>LCP: Less than 2.5 seconds</li>
              <li>FID: Less than 100 milliseconds</li>
              <li>CLS: Less than 0.1</li>
            </ul>
          </li>
          <li>
            <strong>Optimization Tips:</strong>
            <ul>
              <li>Use code splitting to reduce initial bundle size</li>
              <li>Implement lazy loading for images and components</li>
              <li>Minimize main thread blocking operations</li>
              <li>Optimize asset delivery and caching strategies</li>
            </ul>
          </li>
        </ul>
      </div>
    </div>
  );
};
