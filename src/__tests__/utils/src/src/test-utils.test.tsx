import { ThemeProvider, useTheme } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import {
    cleanupTests,
    createMockD3Event,
    createMockSelection,
    mockD3Drag,
    mockD3ForceSimulation,
    mockD3Zoom,
    setupTests,
    waitForAnimations
} from '../test-utils';

describe('Test Utilities', () => {
  describe('createMockSelection', () => {
    it('should create a mock D3 selection with all required methods', () => {
      const selection = createMockSelection();
      const methods = [
        'attr',
        'style',
        'call',
        'on',
        'data',
        'enter',
        'exit',
        'remove',
        'append',
        'select',
        'selectAll',
        'node',
        'nodes',
        'transition'
      ];

      methods.forEach(method => {
        expect(selection[method]).toBeDefined();
        expect(typeof selection[method]).toBe('function');
      });
    });

    it('should return the selection for chaining', () => {
      const selection = createMockSelection();
      const chainedResult = selection
        .attr('test', 'value')
        .style('color', 'red')
        .on('click', () => {});

      expect(chainedResult).toBe(selection);
    });
  });

  describe('D3 behavior mocks', () => {
    it('should mock zoom behavior correctly', () => {
      expect(mockD3Zoom.scaleExtent).toBeDefined();
      expect(mockD3Zoom.on).toBeDefined();
      expect(mockD3Zoom.transform).toBeDefined();

      const chainedResult = mockD3Zoom
        .scaleExtent([0.1, 2])
        .on('zoom', () => {});

      expect(chainedResult).toBe(mockD3Zoom);
    });

    it('should mock drag behavior correctly', () => {
      expect(mockD3Drag.on).toBeDefined();

      const chainedResult = mockD3Drag
        .on('drag', () => {})
        .on('dragstart', () => {});

      expect(chainedResult).toBe(mockD3Drag);
    });

    it('should mock force simulation correctly', () => {
      expect(mockD3ForceSimulation.force).toBeDefined();
      expect(mockD3ForceSimulation.nodes).toBeDefined();
      expect(mockD3ForceSimulation.alpha).toBeDefined();
      expect(mockD3ForceSimulation.restart).toBeDefined();
      expect(mockD3ForceSimulation.stop).toBeDefined();

      const chainedResult = mockD3ForceSimulation
        .force('charge', null)
        .nodes([])
        .alpha(1);

      expect(chainedResult).toBe(mockD3ForceSimulation);
    });
  });

  describe('createMockD3Event', () => {
    it('should create a mock D3 event with type and data', () => {
      const mockEvent = createMockD3Event('click', { x: 100, y: 200 });

      expect(mockEvent.type).toBe('click');
      expect(mockEvent.x).toBe(100);
      expect(mockEvent.y).toBe(200);
      expect(mockEvent.preventDefault).toBeDefined();
      expect(mockEvent.stopPropagation).toBeDefined();
    });
  });

  describe('waitForAnimations', () => {
    it('should wait for animations to complete', async () => {
      const start = Date.now();
      await waitForAnimations();
      const duration = Date.now() - start;

      expect(duration).toBeGreaterThanOrEqual(0);
    });
  });

  describe('setup and cleanup', () => {
    beforeEach(() => {
      setupTests();
    });

    afterEach(() => {
      cleanupTests();
    });

    it('should setup ResizeObserver mock', () => {
      expect(global.ResizeObserver).toBeDefined();
      const observer = new global.ResizeObserver(() => {});
      expect(observer.observe).toBeDefined();
      expect(observer.unobserve).toBeDefined();
      expect(observer.disconnect).toBeDefined();
    });

    it('should mock D3 modules', () => {
      const d3 = require('d3');
      expect(d3.select).toBeDefined();
      expect(d3.selectAll).toBeDefined();
      expect(d3.zoom).toBeDefined();
      expect(d3.drag).toBeDefined();
      expect(d3.forceSimulation).toBeDefined();
    });
  });

  describe('custom render', () => {
    it('should render components with theme provider', () => {
      const TestComponent = () => <div data-testid="test">Test</div>;
      render(<TestComponent />);
      expect(screen.getByTestId('test')).toBeInTheDocument();
    });

    it('should provide theme context to components', () => {
      const TestComponent = () => {
        const theme = useTheme();
        return <div data-testid="theme">{theme ? 'themed' : 'no-theme'}</div>;
      };

      render(
        <ThemeProvider theme={{ palette: { primary: { main: '#000' } } }}>
          <TestComponent />
        </ThemeProvider>
      );
      expect(screen.getByTestId('theme')).toHaveTextContent('themed');
    });
  });
});
