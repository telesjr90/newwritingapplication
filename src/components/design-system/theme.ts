import { createTheme, Theme } from '@mui/material/styles';

export interface CustomThemeOptions {
  mode: 'light' | 'dark';
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  borderRadius: number;
  spacing: number;
}

// WCAG 2.1 AA compliant color palette
const colorPalette = {
  light: {
    primary: '#1976d2',
    secondary: '#dc004e',
    background: '#ffffff',
    surface: '#f5f5f5',
    text: {
      primary: '#1a1a1a',
      secondary: '#616161',
      disabled: '#9e9e9e',
    },
    error: '#d32f2f',
    warning: '#ed6c02',
    success: '#2e7d32',
  },
  dark: {
    primary: '#90caf9',
    secondary: '#f48fb1',
    background: '#121212',
    surface: '#1e1e1e',
    text: {
      primary: '#ffffff',
      secondary: '#b0b0b0',
      disabled: '#6b6b6b',
    },
    error: '#f44336',
    warning: '#ffa726',
    success: '#66bb6a',
  },
};

const defaultThemeOptions: CustomThemeOptions = {
  mode: 'light',
  primaryColor: colorPalette.light.primary,
  secondaryColor: colorPalette.light.secondary,
  fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  borderRadius: 4,
  spacing: 8,
};

// Responsive breakpoints following mobile-first approach
const breakpoints = {
  values: {
    xs: 0,
    sm: 600,
    md: 960,
    lg: 1280,
    xl: 1920,
  },
};

export function createCustomTheme(options: Partial<CustomThemeOptions> = {}): Theme {
  const themeOptions = { ...defaultThemeOptions, ...options };
  const colors = themeOptions.mode === 'light' ? colorPalette.light : colorPalette.dark;

  return createTheme({
    palette: {
      mode: themeOptions.mode,
      primary: {
        main: colors.primary,
        contrastText: themeOptions.mode === 'light' ? '#ffffff' : '#000000',
      },
      secondary: {
        main: colors.secondary,
        contrastText: themeOptions.mode === 'light' ? '#ffffff' : '#000000',
      },
      background: {
        default: colors.background,
        paper: colors.surface,
      },
      text: colors.text,
      error: {
        main: colors.error,
      },
      warning: {
        main: colors.warning,
      },
      success: {
        main: colors.success,
      },
    },
    typography: {
      fontFamily: themeOptions.fontFamily,
      // Ensure minimum font sizes for readability
      fontSize: 16,
      h1: { fontSize: '2.5rem', fontWeight: 500 },
      h2: { fontSize: '2rem', fontWeight: 500 },
      h3: { fontSize: '1.75rem', fontWeight: 500 },
      h4: { fontSize: '1.5rem', fontWeight: 500 },
      h5: { fontSize: '1.25rem', fontWeight: 500 },
      h6: { fontSize: '1rem', fontWeight: 500 },
      body1: { fontSize: '1rem', lineHeight: 1.5 },
      body2: { fontSize: '0.875rem', lineHeight: 1.43 },
    },
    shape: {
      borderRadius: themeOptions.borderRadius,
    },
    spacing: themeOptions.spacing,
    breakpoints,
    components: {
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: themeOptions.borderRadius,
            padding: '8px 16px',
            // Focus visible styles for keyboard navigation
            '&.Mui-focusVisible': {
              outline: `3px solid ${colors.primary}`,
              outlineOffset: 2,
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: themeOptions.borderRadius * 2,
            // Ensure sufficient color contrast
            backgroundColor: colors.surface,
            color: colors.text.primary,
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          variant: 'outlined',
          fullWidth: true,
        },
        styleOverrides: {
          root: {
            borderRadius: themeOptions.borderRadius,
            '& .MuiOutlinedInput-root': {
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: colors.primary,
                borderWidth: 2,
              },
            },
          },
        },
      },
      // Add skip-to-main-content link styles
      MuiCssBaseline: {
        styleOverrides: {
          '#skip-to-main': {
            position: 'absolute',
            left: -9999,
            zIndex: 9999,
            padding: '1rem',
            background: colors.background,
            color: colors.text.primary,
            textDecoration: 'none',
            '&:focus': {
              left: 0,
              top: 0,
            },
          },
        },
      },
    },
  });
}

export const lightTheme = createCustomTheme();
export const darkTheme = createCustomTheme({ mode: 'dark' });
