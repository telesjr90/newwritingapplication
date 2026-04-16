import React from 'react';
import { Box } from '@/design-system/Box';
import { useTheme } from '@/components/loading/styles/theme';

interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
  animation?: 'pulse' | 'wave' | 'none';
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  width,
  height,
  animation = 'pulse',
  className = '',
}) => {
  const { theme } = useTheme();

  const getVariantStyles = () => {
    switch (variant) {
      case 'circular':
        return {
          borderRadius: '50%',
          width: width || '40px',
          height: height || '40px',
        };
      case 'rectangular':
        return {
          borderRadius: theme.borderRadius.sm,
          width: width || '100%',
          height: height || '100px',
        };
      case 'text':
      default:
        return {
          borderRadius: theme.borderRadius.sm,
          width: width || '100%',
          height: height || '1em',
        };
    }
  };

  const getAnimationStyles = () => {
    const baseStyles = {
      backgroundColor: theme.colors.gray[200],
      position: 'relative' as const,
      overflow: 'hidden',
    };

    if (animation === 'none') {
      return baseStyles;
    }

    const keyframes = animation === 'pulse'
      ? `
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.4; }
          100% { opacity: 1; }
        }
      `
      : `
        @keyframes wave {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
          100% { transform: translateX(100%); }
        }
      `;

    const animationStyles = animation === 'pulse'
      ? {
          animation: 'pulse 1.5s ease-in-out infinite',
        }
      : {
          '&::after': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `linear-gradient(90deg, transparent, ${theme.colors.gray[100]}, transparent)`,
            animation: 'wave 1.5s linear infinite',
          },
        };

    return {
      ...baseStyles,
      ...animationStyles,
    };
  };

  return (
    <>
      <Box
        className={`skeleton ${variant} ${animation} ${className}`}
        style={{
          ...getVariantStyles(),
          ...getAnimationStyles(),
        }}
        role="progressbar"
        aria-busy="true"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext="Loading..."
      />
      <style>
        {`
          @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.4; }
            100% { opacity: 1; }
          }

          @keyframes wave {
            0% { transform: translateX(-100%); }
            50% { transform: translateX(100%); }
            100% { transform: translateX(100%); }
          }
        `}
      </style>
    </>
  );
}; 
