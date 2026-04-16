import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { DomainRelationships } from '../../../components/visualization/DomainRelationships';
import type { DomainNode } from '../../../types/domain';

// Mock d3
vi.mock('d3', () => ({
  select: vi.fn(() => ({
    selectAll: vi.fn(() => ({
      remove: vi.fn()
    }))
  })),
  hierarchy: vi.fn(() => ({
    descendants: vi.fn().mockReturnValue([]),
    links: vi.fn().mockReturnValue([])
  })),
  tree: vi.fn(() => (data: any) => ({
    ...data,
    x: 100,
    y: 100
  })),
  linkVertical: vi.fn(() => ({
    x: vi.fn().mockReturnValue(0),
    y: vi.fn().mockReturnValue(0)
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

describe('DomainRelationships', () => {
  it('renders svg element', () => {
    render(<DomainRelationships domains={mockDomains} />);
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('handles domain selection', () => {
    const onSelect = vi.fn();
    render(<DomainRelationships domains={mockDomains} onDomainSelect={onSelect} />);
    fireEvent.click(screen.getByText('Domain 1'));
    expect(onSelect).toHaveBeenCalledWith('1');
  });

  it('highlights selected domain', () => {
    render(<DomainRelationships domains={mockDomains} selectedDomainId="1" />);
    const svg = screen.getByRole('img');
    expect(svg).toHaveAttribute('stroke', '#2563eb');
  });

  it('renders empty state when no domains', () => {
    render(<DomainRelationships domains={[]} />);
    const svg = screen.getByRole('img');
    expect(svg.innerHTML).toBe('');
  });
}); 