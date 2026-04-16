import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { Button } from '../Button';

describe('Button', () => {
  it('renders children correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('applies correct variant styles', () => {
    const { rerender } = render(<Button variant="primary">Button</Button>);
    expect(screen.getByText('Button')).toHaveClass('bg-blue-600');

    rerender(<Button variant="secondary">Button</Button>);
    expect(screen.getByText('Button')).toHaveClass('bg-gray-200');

    rerender(<Button variant="text">Button</Button>);
    expect(screen.getByText('Button')).toHaveClass('bg-transparent');
  });

  it('applies correct size styles', () => {
    const { rerender } = render(<Button size="small">Button</Button>);
    expect(screen.getByText('Button')).toHaveClass('px-3 py-1 text-sm');

    rerender(<Button size="medium">Button</Button>);
    expect(screen.getByText('Button')).toHaveClass('px-4 py-2');

    rerender(<Button size="large">Button</Button>);
    expect(screen.getByText('Button')).toHaveClass('px-6 py-3 text-lg');
  });

  it('handles click events', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('shows loading state', () => {
    render(<Button isLoading>Click me</Button>);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.queryByText('Click me')).not.toBeInTheDocument();
  });

  it('disables button when loading or disabled', () => {
    const { rerender } = render(<Button isLoading>Button</Button>);
    expect(screen.getByRole('button')).toBeDisabled();

    rerender(<Button disabled>Button</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('applies custom className', () => {
    render(<Button className="custom-class">Button</Button>);
    expect(screen.getByText('Button')).toHaveClass('custom-class');
  });

  it('applies correct test ID', () => {
    render(<Button testId="submit-button">Button</Button>);
    expect(screen.getByTestId('button-submit-button')).toBeInTheDocument();
  });

  it('handles disabled click events', () => {
    const handleClick = jest.fn();
    render(
      <Button onClick={handleClick} disabled>
        Click me
      </Button>
    );

    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('forwards additional props to button element', () => {
    render(
      <Button type="submit" aria-label="Submit form">
        Submit
      </Button>
    );

    const button = screen.getByText('Submit');
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toHaveAttribute('aria-label', 'Submit form');
  });
});
