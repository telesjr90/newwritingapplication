import React from 'react';
import { createTestId } from '../../utils/text';

export interface LayoutProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  sidebar?: React.ReactNode;
  className?: string;
  testId?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  header,
  footer,
  sidebar,
  className = '',
  testId,
  maxWidth = 'xl',
}) => {
  const maxWidthStyles = {
    sm: 'max-w-screen-sm',
    md: 'max-w-screen-md',
    lg: 'max-w-screen-lg',
    xl: 'max-w-screen-xl',
    '2xl': 'max-w-screen-2xl',
    full: 'max-w-full',
  };

  return (
    <div
      className="min-h-screen bg-gray-50"
      data-testid={testId ? createTestId('layout', testId) : undefined}
    >
      {header && (
        <header
          className="bg-white shadow-sm"
          data-testid={
            testId ? createTestId('layout-header', testId) : undefined
          }
        >
          <div
            className={`mx-auto px-4 sm:px-6 lg:px-8 ${maxWidthStyles[maxWidth]}`}
          >
            {header}
          </div>
        </header>
      )}
      <div className="flex flex-1 min-h-0">
        {sidebar && (
          <aside
            className="w-64 border-r border-gray-200 bg-white"
            data-testid={
              testId ? createTestId('layout-sidebar', testId) : undefined
            }
          >
            {sidebar}
          </aside>
        )}
        <main
          className={`flex-1 ${className}`}
          data-testid={testId ? createTestId('layout-main', testId) : undefined}
        >
          <div
            className={`mx-auto px-4 sm:px-6 lg:px-8 ${maxWidthStyles[maxWidth]}`}
          >
            {children}
          </div>
        </main>
      </div>
      {footer && (
        <footer
          className="bg-white border-t border-gray-200"
          data-testid={
            testId ? createTestId('layout-footer', testId) : undefined
          }
        >
          <div
            className={`mx-auto px-4 sm:px-6 lg:px-8 ${maxWidthStyles[maxWidth]}`}
          >
            {footer}
          </div>
        </footer>
      )}
    </div>
  );
};
