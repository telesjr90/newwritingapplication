import { act, render } from '../utils/test-utils';
import { performance } from 'perf_hooks';
;
import { Progress } from '../../components/design-system/Progress';

describe('Progress Component Performance Tests', () => {
  beforeEach(() => {
    // Reset performance metrics
    performance.clearMarks();
    performance.clearMeasures();
  });

  it('renders within performance budget', () => {
    performance.mark('render-start');
    
    const { rerender } = render(
      <Progress
        variant="linear"
        value={0}
        showValue
        label="Performance Test"
      />
    );

    performance.mark('render-end');
    performance.measure('render-time', 'render-start', 'render-end');
    
    const measure = performance.getEntriesByName('render-time')[0];
    expect(measure.duration).toBeLessThan(16); // Target: 60fps
  });

  it('handles rapid updates efficiently', () => {
    const { rerender } = render(
      <Progress
        variant="linear"
        value={0}
        showValue
        label="Performance Test"
      />
    );

    performance.mark('updates-start');
    
    // Simulate 60 updates in 1 second
    for (let i = 0; i <= 100; i++) {
      act(() => {
        rerender(
          <Progress
            variant="linear"
            value={i}
            showValue
            label="Performance Test"
          />
        );
      });
    }

    performance.mark('updates-end');
    performance.measure('updates-time', 'updates-start', 'updates-end');
    
    const measure = performance.getEntriesByName('updates-time')[0];
    expect(measure.duration).toBeLessThan(1000); // Should complete within 1 second
  });

  it('maintains performance with multiple instances', () => {
    performance.mark('multi-start');
    
    const { container } = render(
      <>
        {Array.from({ length: 100 }).map((_, i) => (
          <Progress
            key={i}
            variant="linear"
            value={Math.random() * 100}
            showValue
            label={`Progress ${i}`}
          />
        ))}
      </>
    );

    performance.mark('multi-end');
    performance.measure('multi-time', 'multi-start', 'multi-end');
    
    const measure = performance.getEntriesByName('multi-time')[0];
    expect(measure.duration).toBeLessThan(100); // 100ms budget for 100 instances
  });

  it('animates smoothly without frame drops', async () => {
    const frameDrops: number[] = [];
    let lastFrameTime = performance.now();

    const { rerender } = render(
      <Progress
        variant="linear"
        value={0}
        animation="smooth"
        label="Animation Test"
      />
    );

    // Monitor frame times for 1 second
    const startTime = performance.now();
    while (performance.now() - startTime < 1000) {
      const now = performance.now();
      const frameDuration = now - lastFrameTime;
      
      if (frameDuration > 16.7) { // 60fps threshold
        frameDrops.push(frameDuration);
      }
      
      lastFrameTime = now;
      
      // Update progress
      const progress = ((now - startTime) / 1000) * 100;
      act(() => {
        rerender(
          <Progress
            variant="linear"
            value={Math.min(progress, 100)}
            animation="smooth"
            label="Animation Test"
          />
        );
      });
      
      // Wait for next frame
      await new Promise(requestAnimationFrame);
    }

    expect(frameDrops.length).toBeLessThan(5); // Allow max 5 dropped frames
  });

  it('handles theme changes efficiently', () => {
    const { rerender } = render(
      <Progress
        variant="linear"
        value={50}
        showValue
        label="Theme Test"
      />
    );

    performance.mark('theme-start');
    
    // Simulate theme changes
    ['light', 'dark', 'system'].forEach(theme => {
      act(() => {
        document.documentElement.setAttribute('data-theme', theme);
        rerender(
          <Progress
            variant="linear"
            value={50}
            showValue
            label="Theme Test"
          />
        );
      });
    });

    performance.mark('theme-end');
    performance.measure('theme-time', 'theme-start', 'theme-end');
    
    const measure = performance.getEntriesByName('theme-time')[0];
    expect(measure.duration).toBeLessThan(50); // 50ms budget for theme changes
  });

  it('maintains performance under memory pressure', () => {
    const initialMemory = process.memoryUsage().heapUsed;
    const instances: any[] = [];

    // Create and destroy many instances
    for (let i = 0; i < 1000; i++) {
      const { unmount } = render(
        <Progress
          variant="linear"
          value={Math.random() * 100}
          showValue
          label={`Memory Test ${i}`}
        />
      );
      instances.push(unmount);
    }

    // Cleanup
    instances.forEach(unmount => unmount());

    const finalMemory = process.memoryUsage().heapUsed;
    const memoryIncrease = finalMemory - initialMemory;
    
    // Memory increase should be reasonable
    expect(memoryIncrease).toBeLessThan(5 * 1024 * 1024); // 5MB limit
  });
}); 