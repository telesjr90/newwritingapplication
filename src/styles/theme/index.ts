import { breakpoints, mediaQueries } from '@/styles/theme/foundations/breakpoints';
import { colors } from '@/styles/theme/foundations/colors';
import { spacing } from '@/styles/theme/foundations/spacing';
import { typography } from '@/styles/theme/foundations/typography';

// Additional theme configurations
const shadows = {
  none: 'none',
  sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)'
} as const;

const transitions = {
  base: 'all 0.2s ease-in-out',
  fast: 'all 0.15s ease-in-out',
  slow: 'all 0.3s ease-in-out',
  timing: {
    'ease-in': 'cubic-bezier(0.4, 0, 1, 1)',
    'ease-out': 'cubic-bezier(0, 0, 0.2, 1)',
    'ease-in-out': 'cubic-bezier(0.4, 0, 0.2, 1)'
  },
  duration: {
    fast: '150ms',
    normal: '200ms',
    slow: '300ms'
  }
} as const;

const zIndex = {
  hide: -1,
  auto: 'auto',
  base: 0,
  docked: 10,
  dropdown: 1000,
  sticky: 1100,
  banner: 1200,
  overlay: 1300,
  modal: 1400,
  popover: 1500,
  skipLink: 1600,
  toast: 1700,
  tooltip: 1800
} as const;

// Theme object that combines all foundations and additional configurations
export const theme = {
  colors,
  typography,
  spacing,
  breakpoints,
  mediaQueries,
  shadows,
  transitions,
  zIndex,
  utils: {
    createAlphas
  },

  // Common component styles
  components: {
    // Button variants
    button: {
      primary: {
        background: colors.light.primary.main,
        color: colors.light.text.inverse,
        hover: colors.light.primary.dark
      },
      secondary: {
        background: colors.light.secondary.main,
        color: colors.light.text.inverse,
        hover: colors.light.secondary.dark
      }
    },

    // Input styles
    input: {
      background: colors.light.background.paper,
      border: colors.light.border.main,
      focus: colors.light.primary.main
    },

    // Card styles
    card: {
      background: colors.light.background.paper,
      border: colors.light.border.main,
      shadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
    }
  }
} as const;

// Dark theme overrides
export const darkTheme = {
  ...theme,
  colors: {
    ...theme.colors,
    ...colors.dark
  },
  components: {
    ...theme.components,
    button: {
      primary: {
        background: colors.dark.primary.main,
        color: colors.dark.text.inverse,
        hover: colors.dark.primary.dark
      },
      secondary: {
        background: colors.dark.secondary.main,
        color: colors.dark.text.inverse,
        hover: colors.dark.secondary.dark
      }
    },
    input: {
      background: colors.dark.background.paper,
      border: colors.dark.border.main,
      focus: colors.dark.primary.main
    },
    card: {
      background: colors.dark.background.paper,
      border: colors.dark.border.main,
      shadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
    }
  }
};

// Helper type to extract the value type from a const object
type ValueOf<T> = T[keyof T];

// Theme type definitions
export interface Theme {
  colors: typeof colors;
  typography: typeof typography;
  spacing: typeof spacing;
  breakpoints: typeof breakpoints;
  shadows: typeof shadows;
  transitions: typeof transitions;
  zIndex: typeof zIndex;
  utils: {
    createAlphas: typeof createAlphas;
  };
  components: {
    button: {
      primary: {
        background: string;
        color: string;
        hover: string;
      };
      secondary: {
        background: string;
        color: string;
        hover: string;
      };
    };
    input: {
      background: string;
      border: string;
      focus: string;
    };
    card: {
      background: string;
      border: string;
      shadow: string;
    };
  };
}

// Re-export foundation types
export type { BreakpointKey, Breakpoints } from './foundations/breakpoints';
export type { ColorPalette, Colors } from './foundations/colors';
export type { Spacing } from './foundations/spacing';
export type { Typography } from './foundations/typography';

// Export additional theme type utilities
export type ThemeColorScheme = keyof typeof colors;
export type ThemeShadow = keyof typeof shadows;
export type ThemeTransition = keyof typeof transitions;
export type ThemeZIndex = keyof typeof zIndex;

// Utility types for theme values
export type ThemeSpacingValue = ValueOf<typeof spacing>;
export type ThemeBreakpointValue = ValueOf<typeof breakpoints.values>;
export type ThemeTypographyVariant = keyof typeof typography.variants;

// Default export
export default theme;

export type ThemeColors = typeof colors;
export type ThemeTypography = typeof typography;
export type ThemeSpacing = typeof spacing;
export type ThemeBreakpoints = typeof breakpoints;

// Export individual foundations
export * from './foundations/breakpoints';
export * from './foundations/colors';
export * from './foundations/spacing';
export * from './foundations/typography';

