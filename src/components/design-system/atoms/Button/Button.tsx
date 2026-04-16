import styled from '@emotion/styled';
import React, { createContext, useContext, useMemo } from 'react';
import { theme } from '@/styles/theme';

// Button Context for compound components
interface ButtonContextValue {
  size: ButtonProps['size'];
  variant: ButtonProps['variant'];
  color: ButtonProps['color'];
  disabled: boolean;
  loading: boolean;
}

const ButtonContext = createContext<ButtonContextValue | undefined>(undefined);

const useButtonContext = () => {
  const context = useContext(ButtonContext);
  if (!context) {
    throw new Error('Button compound components must be used within a Button');
  }
  return context;
};

// Button Props
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant of the button */
  variant?: 'solid' | 'outline' | 'ghost';
  /** Color scheme from the theme */
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Loading state */
  loading?: boolean;
  /** Full width button */
  fullWidth?: boolean;
  /** Optional tracking ID for analytics */
  trackingId?: string;
  /** Optional click handler override */
  onClickCapture?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

// Styled Components
const StyledButton = styled.button<ButtonProps>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${theme.spacing.component.xs};
  border-radius: ${theme.spacing.borderRadius.md};
  font-family: ${theme.typography.fontFamily.base};
  font-weight: ${theme.typography.fontWeight.medium};
  cursor: pointer;
  transition: ${theme.transitions.base};
  outline: none;
  white-space: nowrap;
  text-decoration: none;
  width: ${props => props.fullWidth ? '100%' : 'auto'};

  ${props => {
    const colors = theme.colors;
    const baseColor = colors[props.color || 'primary'];

    switch (props.variant) {
      case 'outline':
        return {
          color: baseColor.main,
          backgroundColor: 'transparent',
          border: `1px solid ${baseColor.main}`,
          '&:hover:not(:disabled)': {
            backgroundColor: theme.utils.createAlphas(baseColor.main)[8],
          },
        };
      case 'ghost':
        return {
          color: baseColor.main,
          backgroundColor: 'transparent',
          border: 'none',
          '&:hover:not(:disabled)': {
            backgroundColor: theme.utils.createAlphas(baseColor.main)[8],
          },
        };
      default:
        return {
          color: baseColor.contrastText,
          backgroundColor: baseColor.main,
          border: 'none',
          '&:hover:not(:disabled)': {
            backgroundColor: baseColor.dark,
          },
        };
    }
  }}

  ${props => {
    const spacing = theme.spacing.component;
    const typography = theme.typography;

    switch (props.size) {
      case 'sm':
        return {
          padding: `${spacing.xs} ${spacing.sm}`,
          fontSize: typography.fontSize.sm,
        };
      case 'lg':
        return {
          padding: `${spacing.md} ${spacing.lg}`,
          fontSize: typography.fontSize.lg,
        };
      default:
        return {
          padding: `${spacing.sm} ${spacing.md}`,
          fontSize: typography.fontSize.md,
        };
    }
  }}

  &:focus-visible {
    box-shadow: 0 0 0 2px ${theme.utils.createAlphas(theme.colors.primary.main)[24]};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  ${props => props.loading && `
    opacity: 0.7;
    cursor: wait;
    pointer-events: none;
  `}
`;

const LoadingSpinner = styled.span`
  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  display: inline-block;
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.75s linear infinite;
`;

// Compound Components
const ButtonIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1em;
  height: 1em;
`;

export const StartIcon: React.FC<React.PropsWithChildren> = ({ children }) => {
  useButtonContext();
  return <ButtonIcon>{children}</ButtonIcon>;
};

export const EndIcon: React.FC<React.PropsWithChildren> = ({ children }) => {
  useButtonContext();
  return <ButtonIcon>{children}</ButtonIcon>;
};

// Main Button Component
export const Button = React.memo(React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    children,
    variant = 'solid',
    color = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    fullWidth = false,
    trackingId,
    onClick,
    onClickCapture,
    ...props
  }, ref) => {
    // Memoize context value
    const contextValue = useMemo(
      () => ({ variant, color, size, disabled: disabled || loading, loading }),
      [variant, color, size, disabled, loading]
    );

    // Memoize click handler
    const handleClick = useMemo(
      () => (event: React.MouseEvent<HTMLButtonElement>) => {
        if (trackingId) {
          // Track event using your analytics system
          console.log('Track event:', trackingId);
        }

        // Allow capturing clicks before the main handler
        onClickCapture?.(event);

        // If not captured and prevented, call the main click handler
        if (!event.defaultPrevented) {
          onClick?.(event);
        }
      },
      [onClick, onClickCapture, trackingId]
    );

    return (
      <ButtonContext.Provider value={contextValue}>
        <StyledButton
          ref={ref}
          variant={variant}
          color={color}
          size={size}
          disabled={disabled || loading}
          aria-disabled={disabled || loading}
          aria-busy={loading}
          fullWidth={fullWidth}
          onClick={handleClick}
          {...props}
        >
          {loading && <LoadingSpinner aria-hidden />}
          {children}
        </StyledButton>
      </ButtonContext.Provider>
    );
  }
));

Button.displayName = 'Button';

// Export the button namespace
export default Object.assign(Button, {
  StartIcon,
  EndIcon,
});
