import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { Card } from '../Card';

describe('Card', () => {
  it('renders children correctly', () => {
    render(
      <Card>
        <div>Card content</div>
      </Card>
    );
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('renders title when provided', () => {
    render(
      <Card title="Card Title">
        <div>Card content</div>
      </Card>
    );
    expect(screen.getByText('Card Title')).toBeInTheDocument();
  });

  it('applies correct padding based on prop', () => {
    const { rerender } = render(
      <Card padding="small">
        <div>Card content</div>
      </Card>
    );
    expect(screen.getByText('Card content').parentElement).toHaveClass('p-3');

    rerender(
      <Card padding="medium">
        <div>Card content</div>
      </Card>
    );
    expect(screen.getByText('Card content').parentElement).toHaveClass('p-4');

    rerender(
      <Card padding="large">
        <div>Card content</div>
      </Card>
    );
    expect(screen.getByText('Card content').parentElement).toHaveClass('p-6');

    rerender(
      <Card padding="none">
        <div>Card content</div>
      </Card>
    );
    expect(screen.getByText('Card content').parentElement).not.toHaveClass(
      'p-3',
      'p-4',
      'p-6'
    );
  });

  it('applies hover styles when hoverable', () => {
    render(
      <Card hoverable>
        <div>Card content</div>
      </Card>
    );
    expect(screen.getByText('Card content').parentElement).toHaveClass(
      'transition-shadow',
      'hover:shadow-md',
      'cursor-pointer'
    );
  });

  it('handles click events', () => {
    const handleClick = jest.fn();
    render(
      <Card onClick={handleClick}>
        <div>Card content</div>
      </Card>
    );

    fireEvent.click(screen.getByText('Card content').parentElement!);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies custom className', () => {
    render(
      <Card className="custom-class">
        <div>Card content</div>
      </Card>
    );
    expect(screen.getByText('Card content').parentElement).toHaveClass(
      'custom-class'
    );
  });

  it('applies correct test ID', () => {
    render(
      <Card testId="feature-card">
        <div>Card content</div>
      </Card>
    );
    expect(screen.getByTestId('card-feature-card')).toBeInTheDocument();
  });

  it('applies test ID to title when provided', () => {
    render(
      <Card testId="feature-card" title="Card Title">
        <div>Card content</div>
      </Card>
    );
    expect(screen.getByTestId('card-title-feature-card')).toBeInTheDocument();
  });

  it('combines all style variations correctly', () => {
    render(
      <Card
        hoverable
        padding="large"
        className="custom-class"
        title="Card Title"
      >
        <div>Card content</div>
      </Card>
    );

    const card = screen.getByText('Card content').parentElement;
    expect(card).toHaveClass(
      'bg-white',
      'rounded-lg',
      'shadow-sm',
      'border',
      'border-gray-200',
      'transition-shadow',
      'hover:shadow-md',
      'cursor-pointer',
      'p-6',
      'custom-class'
    );
  });
});
