import React, { InputHTMLAttributes } from 'react';
import { createTestId } from '../../utils/text';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  testId?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  testId,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  const baseStyles =
    'w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-colors';
  const defaultStyles =
    'border-gray-300 focus:border-blue-500 focus:ring-blue-500';
  const errorStyles = 'border-red-500 focus:border-red-500 focus:ring-red-500';
  const disabledStyles = 'bg-gray-100 cursor-not-allowed';

  const inputStyles = [
    baseStyles,
    error ? errorStyles : defaultStyles,
    props.disabled ? disabledStyles : '',
    className,
  ].join(' ');

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 mb-1"
          data-testid={testId ? createTestId('input-label', testId) : undefined}
        >
          {label}
        </label>
      )}
      <input
        {...props}
        id={inputId}
        className={inputStyles}
        aria-invalid={!!error}
        aria-describedby={
          error
            ? `${inputId}-error`
            : helperText
            ? `${inputId}-helper-text`
            : undefined
        }
        data-testid={testId ? createTestId('input', testId) : undefined}
      />
      {error && (
        <p
          id={`${inputId}-error`}
          className="mt-1 text-sm text-red-600"
          data-testid={testId ? createTestId('input-error', testId) : undefined}
        >
          {error}
        </p>
      )}
      {!error && helperText && (
        <p
          id={`${inputId}-helper-text`}
          className="mt-1 text-sm text-gray-500"
          data-testid={
            testId ? createTestId('input-helper', testId) : undefined
          }
        >
          {helperText}
        </p>
      )}
    </div>
  );
};
