import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { Input } from '../Input';

describe('Input', () => {
  it('renders input element correctly', () => {
    render(<Input />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('renders label when provided', () => {
    render(<Input label="Email" />);
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('renders helper text when provided', () => {
    render(<Input helperText="Please enter your email" />);
    expect(screen.getByText('Please enter your email')).toBeInTheDocument();
  });

  it('renders error message when provided', () => {
    render(<Input error="Invalid email address" />);
    expect(screen.getByText('Invalid email address')).toBeInTheDocument();
  });

  it('prioritizes error over helper text', () => {
    render(
      <Input
        helperText="Please enter your email"
        error="Invalid email address"
      />
    );
    expect(screen.getByText('Invalid email address')).toBeInTheDocument();
    expect(
      screen.queryByText('Please enter your email')
    ).not.toBeInTheDocument();
  });

  it('applies error styles when error is present', () => {
    render(<Input error="Invalid input" />);
    expect(screen.getByRole('textbox')).toHaveClass('border-red-500');
  });

  it('applies disabled styles when disabled', () => {
    render(<Input disabled />);
    expect(screen.getByRole('textbox')).toHaveClass('bg-gray-100');
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('handles value changes', () => {
    const handleChange = jest.fn();
    render(<Input onChange={handleChange} />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'test' },
    });

    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it('applies custom className', () => {
    render(<Input className="custom-class" />);
    expect(screen.getByRole('textbox')).toHaveClass('custom-class');
  });

  it('applies correct test ID', () => {
    render(<Input testId="email-input" />);
    expect(screen.getByTestId('input-email-input')).toBeInTheDocument();
  });

  it('generates correct aria attributes', () => {
    render(
      <Input
        id="email"
        label="Email"
        error="Invalid email"
        aria-label="Email input"
      />
    );

    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'email-error');
    expect(input).toHaveAttribute('aria-label', 'Email input');
  });

  it('uses label text as id when no id provided', () => {
    render(<Input label="Email Address" />);
    const input = screen.getByRole('textbox');
    expect(input.id).toBe('email-address');
  });

  it('forwards additional props to input element', () => {
    render(
      <Input type="email" placeholder="Enter email" maxLength={50} required />
    );

    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('type', 'email');
    expect(input).toHaveAttribute('placeholder', 'Enter email');
    expect(input).toHaveAttribute('maxLength', '50');
    expect(input).toHaveAttribute('required');
  });
});
