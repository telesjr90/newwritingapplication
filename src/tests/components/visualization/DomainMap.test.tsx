import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { DomainMap } from '../../../components/visualization/DomainMap';
import type { DomainNode } from '../../../types/domain';

// Mock d3
vi.mock('d3', () => ({
  select: vi.fn(() => ({
    selectAll: vi.fn(() => ({
      remove: vi.fn()
    }))
  })),
  forceSimulation: vi.fn(() => ({
    force: vi.fn().mockReturnThis(),
    on: vi.fn().mockReturnThis(),
    stop: vi.fn()
  })),
  forceManyBody: vi.fn(() => ({
    strength: vi.fn()
  })),
  forceCenter: vi.fn(),
  forceCollide: vi.fn(() => ({
    radius: vi.fn()
  })),
  drag: vi.fn(() => ({
    on: vi.fn().mockReturnThis()
  }))
}));

const mockDomains: DomainNode[] = [
  {
    id: '1',
    name: 'Domain 1',
    type: 'core',
    metrics: {
      stability: 0.8,
      complexity: 0.5,
      coverage: 0.7
    },
    relationships: []
  }
];

describe('DomainMap', () => {
  it('renders svg element', () => {
    render(<DomainMap domains={mockDomains} />);
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('handles domain selection', () => {
    const onSelect = vi.fn();
    render(<DomainMap domains={mockDomains} onDomainSelect={onSelect} />);
    fireEvent.click(screen.getByText('Domain 1'));
    expect(onSelect).toHaveBeenCalledWith('1');
  });

  it('highlights selected domain', () => {
    render(<DomainMap domains={mockDomains} selectedDomainId="1" />);
    const svg = screen.getByRole('img');
    expect(svg).toHaveAttribute('stroke', '#2563eb');
  });

  it('renders empty state when no domains', () => {
    render(<DomainMap domains={[]} />);
    const svg = screen.getByRole('img');
    expect(svg.innerHTML).toBe('');
  });
}); 