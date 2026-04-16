import React from 'react';
import { createTestId } from '../../utils/text';

export interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  testId?: string;
  onClick?: () => void;
  hoverable?: boolean;
  padding?: 'none' | 'small' | 'medium' | 'large';
}

export const Card: React.FC<CardProps> = ({
  title,
  children,
  className = '',
  testId,
  onClick,
  hoverable = false,
  padding = 'medium',
}) => {
  const baseStyles = 'bg-white rounded-lg shadow-sm border border-gray-200';
  const hoverStyles = hoverable
    ? 'transition-shadow hover:shadow-md cursor-pointer'
    : '';
  const paddingStyles = {
    none: '',
    small: 'p-3',
    medium: 'p-4',
    large: 'p-6',
  };

  const cardStyles = [
    baseStyles,
    hoverStyles,
    paddingStyles[padding],
    className,
  ].join(' ');

  return (
    <div
      className={cardStyles}
      onClick={onClick}
      data-testid={testId ? createTestId('card', testId) : undefined}
    >
      {title && (
        <h3
          className="text-lg font-medium text-gray-900 mb-2"
          data-testid={testId ? createTestId('card-title', testId) : undefined}
        >
          {title}
        </h3>
      )}
      {children}
    </div>
  );
};
