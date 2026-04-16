import React, { ButtonHTMLAttributes } from 'react';
import { createTestId } from '../../utils/text';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'text';
  size?: 'small' | 'medium' | 'large';
  isLoading?: boolean;
  testId?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'medium',
  isLoading = false,
  disabled,
  testId,
  className = '',
  ...props
}) => {
  const baseStyles =
    'rounded font-medium transition-colors focus:outline-none focus:ring-2';
  const variantStyles = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary:
      'bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-500',
    text: 'bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-500',
  };
  const sizeStyles = {
    small: 'px-3 py-1 text-sm',
    medium: 'px-4 py-2',
    large: 'px-6 py-3 text-lg',
  };
  const disabledStyles = 'opacity-50 cursor-not-allowed';

  const buttonStyles = [
    baseStyles,
    variantStyles[variant],
    sizeStyles[size],
    disabled || isLoading ? disabledStyles : '',
    className,
  ].join(' ');

  return (
    <button
      {...props}
      disabled={disabled || isLoading}
      className={buttonStyles}
      data-testid={testId ? createTestId('button', testId) : undefined}
    >
      {isLoading ? (
        <span className="flex items-center justify-center">
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          Loading...
        </span>
      ) : (
        children
      )}
    </button>
  );
};
