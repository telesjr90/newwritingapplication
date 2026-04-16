import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';

// Extend Performance API types
declare global {
  interface Performance {
    memory?: {
      usedJSHeapSize: number;
      totalJSHeapSize: number;
      jsHeapSizeLimit: number;
    };
  }
}

interface LayoutShift extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

export interface PerformanceMetrics {
  fps: number;
  memory: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
  timing: {
    fcp: number; // First Contentful Paint
    lcp: number; // Largest Contentful Paint
    fid: number; // First Input Delay
    cls: number; // Cumulative Layout Shift
  };
}

export const usePerformanceMonitor = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 60,
    memory: {
      usedJSHeapSize: 0,
      totalJSHeapSize: 0,
      jsHeapSizeLimit: 0,
    },
    timing: {
      fcp: 0,
      lcp: 0,
      fid: 0,
      cls: 0,
    },
  });

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animationFrameId: number;

    const measureFPS = () => {
      const currentTime = performance.now();
      frameCount++;

      if (currentTime >= lastTime + 1000) {
        setMetrics(prev => ({
          ...prev,
          fps: Math.round((frameCount * 1000) / (currentTime - lastTime)),
        }));
        frameCount = 0;
        lastTime = currentTime;
      }

      animationFrameId = requestAnimationFrame(measureFPS);
    };

    const measureMemory = async () => {
      if (performance.memory) {
        const { usedJSHeapSize, totalJSHeapSize, jsHeapSizeLimit } =
          performance.memory;
        setMetrics(prev => ({
          ...prev,
          memory: {
            usedJSHeapSize,
            totalJSHeapSize,
            jsHeapSizeLimit,
          },
        }));
      }
    };

    const measureWebVitals = () => {
      // First Contentful Paint
      const paintEntries = performance.getEntriesByType('paint');
      const fcp = paintEntries.find(
        entry => entry.name === 'first-contentful-paint'
      );
      if (fcp) {
        setMetrics(prev => ({
          ...prev,
          timing: {
            ...prev.timing,
            fcp: fcp.startTime,
          },
        }));
      }

      // Largest Contentful Paint
      const lcpObserver = new PerformanceObserver(entryList => {
        const entries = entryList.getEntries();
        const lastEntry = entries[entries.length - 1];
        setMetrics(prev => ({
          ...prev,
          timing: {
            ...prev.timing,
            lcp: lastEntry.startTime,
          },
        }));
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

      // First Input Delay
      const fidObserver = new PerformanceObserver(entryList => {
        const firstInput = entryList.getEntries()[0] as PerformanceEventTiming;
        setMetrics(prev => ({
          ...prev,
          timing: {
            ...prev.timing,
            fid: firstInput.processingStart - firstInput.startTime,
          },
        }));
      });
      fidObserver.observe({ entryTypes: ['first-input'] });

      // Cumulative Layout Shift
      const clsObserver = new PerformanceObserver(entryList => {
        let clsValue = 0;
        for (const entry of entryList.getEntries() as LayoutShift[]) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        }
        setMetrics(prev => ({
          ...prev,
          timing: {
            ...prev.timing,
            cls: clsValue,
          },
        }));
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });

      return () => {
        lcpObserver.disconnect();
        fidObserver.disconnect();
        clsObserver.disconnect();
      };
    };

    measureFPS();
    measureMemory();
    const cleanupWebVitals = measureWebVitals();

    const memoryInterval = setInterval(measureMemory, 1000);

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearInterval(memoryInterval);
      cleanupWebVitals();
    };
  }, []);

  return metrics;
};

export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

export const PerformanceMonitor: React.FC = () => {
  const metrics = usePerformanceMonitor();

  return (
    <Card>
      <CardHeader title="Performance Metrics" />
      <CardContent>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1">FPS: {metrics.fps}</Typography>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1">
                Memory Usage: {formatBytes(metrics.memory.usedJSHeapSize)} /{' '}
                {formatBytes(metrics.memory.totalJSHeapSize)}
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Box>
              <Typography variant="subtitle1">Web Vitals:</Typography>
              <Box sx={{ pl: 2 }}>
                <Typography>FCP: {metrics.timing.fcp.toFixed(2)}ms</Typography>
                <Typography>LCP: {metrics.timing.lcp.toFixed(2)}ms</Typography>
                <Typography>FID: {metrics.timing.fid.toFixed(2)}ms</Typography>
                <Typography>CLS: {metrics.timing.cls.toFixed(3)}</Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};
