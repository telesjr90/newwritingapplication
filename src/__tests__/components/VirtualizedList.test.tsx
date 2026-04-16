import { fireEvent, render, screen } from '../utils/test-utils';
;
import { vi } from 'vitest';
import { VirtualizedList } from '../../components/VirtualizedList';

// Mock performance monitor
vi.mock('../../performance/monitor', () => ({
  performanceMonitor: {
    startMeasurement: vi.fn(),
    endMeasurement: vi.fn(),
    getLastMeasurement: vi.fn().mockReturnValue(10),
  },
}));

// Mock logger
vi.mock('../../logging/config', () => ({
  logger: {
    debug: vi.fn(),
  },
}));

describe('VirtualizedList', () => {
  const mockItems = Array.from({ length: 1000 }, (_, i) => ({
    id: i,
    content: `Item ${i}`,
  }));

  const renderItem = (item: { id: number; content: string }) => (
    <div data-testid={`item-${item.id}`}>{item.content}</div>
  );

  it('renders visible items correctly', () => {
    const { container } = render(
      <div style={{ height: '400px' }}>
        <VirtualizedList
          items={mockItems}
          renderItem={renderItem}
          itemHeight={40}
        />
      </div>
    );

    // Check if some items are rendered
    const visibleItems = screen.getAllByTestId(/^item-/);
    expect(visibleItems.length).toBeGreaterThan(0);
    expect(visibleItems.length).toBeLessThan(mockItems.length);
  });

  it('handles scroll events', () => {
    const onScroll = jest.fn();
    const { container } = render(
      <div style={{ height: '400px' }}>
        <VirtualizedList
          items={mockItems}
          renderItem={renderItem}
          itemHeight={40}
          onScroll={onScroll}
        />
      </div>
    );

    const virtualizedList = container.querySelector('.overflow-auto');
    if (!virtualizedList) throw new Error('List not found');

    fireEvent.scroll(virtualizedList, { target: { scrollTop: 500 } });

    expect(onScroll).toHaveBeenCalledWith(500);
  });

  it('updates visible items on scroll', () => {
    const { container } = render(
      <div style={{ height: '400px' }}>
        <VirtualizedList
          items={mockItems}
          renderItem={renderItem}
          itemHeight={40}
        />
      </div>
    );

    const virtualizedList = container.querySelector('.overflow-auto');
    if (!virtualizedList) throw new Error('List not found');

    // Get initial visible items
    const initialItems = screen.getAllByTestId(/^item-/);
    const initialIds = initialItems.map(item =>
      parseInt(item.getAttribute('data-testid')?.replace('item-', '') || '-1')
    );

    // Scroll down
    fireEvent.scroll(virtualizedList, { target: { scrollTop: 1000 } });

    // Get new visible items
    const newItems = screen.getAllByTestId(/^item-/);
    const newIds = newItems.map(item =>
      parseInt(item.getAttribute('data-testid')?.replace('item-', '') || '-1')
    );

    // Check if visible items have changed
    expect(newIds).not.toEqual(initialIds);
    expect(Math.min(...newIds)).toBeGreaterThan(Math.min(...initialIds));
  });

  it('handles empty items array', () => {
    render(
      <div style={{ height: '400px' }}>
        <VirtualizedList items={[]} renderItem={renderItem} itemHeight={40} />
      </div>
    );

    const items = screen.queryAllByTestId(/^item-/);
    expect(items).toHaveLength(0);
  });

  it('respects overscan parameter', () => {
    const overscan = 2;
    const { container } = render(
      <div style={{ height: '400px' }}>
        <VirtualizedList
          items={mockItems}
          renderItem={renderItem}
          itemHeight={40}
          overscan={overscan}
        />
      </div>
    );

    const visibleItems = screen.getAllByTestId(/^item-/);
    const visibleHeight = 400; // container height
    const expectedVisibleItems = Math.ceil(visibleHeight / 40); // itemHeight
    const expectedTotalItems = expectedVisibleItems + 2 * overscan;

    // Allow for small variations due to rounding
    expect(visibleItems.length).toBeGreaterThanOrEqual(expectedVisibleItems);
    expect(visibleItems.length).toBeLessThanOrEqual(expectedTotalItems);
  });

  it('applies custom className', () => {
    const customClass = 'custom-list';
    const { container } = render(
      <div style={{ height: '400px' }}>
        <VirtualizedList
          items={mockItems}
          renderItem={renderItem}
          itemHeight={40}
          className={customClass}
        />
      </div>
    );

    const list = container.querySelector(`.${customClass}`);
    expect(list).toBeInTheDocument();
  });
});
