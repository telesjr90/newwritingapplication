import { alpha } from '@mui/material/styles';

export const colors = {
  // Base colors
  background: 'hsl(var(--background))',
  foreground: 'hsl(var(--foreground))',

  // Card colors
  card: {
    DEFAULT: 'hsl(var(--card))',
    foreground: 'hsl(var(--card-foreground))',
  },

  // Popover colors
  popover: {
    DEFAULT: 'hsl(var(--popover))',
    foreground: 'hsl(var(--popover-foreground))',
  },

  // Primary colors
  primary: {
    DEFAULT: 'hsl(var(--primary))',
    foreground: 'hsl(var(--primary-foreground))',
    50: 'hsl(var(--primary-50))',
    100: 'hsl(var(--primary-100))',
    200: 'hsl(var(--primary-200))',
    300: 'hsl(var(--primary-300))',
    400: 'hsl(var(--primary-400))',
    500: 'hsl(var(--primary-500))',
    600: 'hsl(var(--primary-600))',
    700: 'hsl(var(--primary-700))',
    800: 'hsl(var(--primary-800))',
    900: 'hsl(var(--primary-900))',
  },

  // Secondary colors
  secondary: {
    DEFAULT: 'hsl(var(--secondary))',
    foreground: 'hsl(var(--secondary-foreground))',
  },

  // Muted colors
  muted: {
    DEFAULT: 'hsl(var(--muted))',
    foreground: 'hsl(var(--muted-foreground))',
  },

  // Accent colors
  accent: {
    DEFAULT: 'hsl(var(--accent))',
    foreground: 'hsl(var(--accent-foreground))',
  },

  // Semantic colors
  destructive: {
    DEFAULT: 'hsl(var(--destructive))',
    foreground: 'hsl(var(--destructive-foreground))',
  },
  success: {
    DEFAULT: 'hsl(var(--success))',
    foreground: 'hsl(var(--success-foreground))',
  },
  warning: {
    DEFAULT: 'hsl(var(--warning))',
    foreground: 'hsl(var(--warning-foreground))',
  },
  info: {
    DEFAULT: 'hsl(var(--info))',
    foreground: 'hsl(var(--info-foreground))',
  },

  // Border
  border: 'hsl(var(--border))',

  // Input
  input: 'hsl(var(--input))',

  // Ring
  ring: 'hsl(var(--ring))',

  grey: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#eeeeee',
    300: '#e0e0e0',
    400: '#bdbdbd',
    500: '#9e9e9e',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
    A100: '#f5f5f5',
    A200: '#eeeeee',
    A400: '#bdbdbd',
    A700: '#616161'
  },
  light: {
    primary: {
      main: '#1976D2',
      dark: '#1565C0',
      light: '#42A5F5',
      rgb: '25, 118, 210'
    },
    secondary: {
      main: '#455A64',
      dark: '#37474F',
      light: '#607D8B',
      rgb: '69, 90, 100'
    },
    success: {
      main: '#2E7D32',
      rgb: '46, 125, 50'
    },
    warning: {
      main: '#ED6C02',
      rgb: '237, 108, 2'
    },
    error: {
      main: '#D32F2F',
      rgb: '211, 47, 47'
    },
    info: {
      main: '#0288D1',
      rgb: '2, 136, 209'
    },
    background: {
      default: '#FFFFFF',
      paper: '#F5F5F5',
      disabled: '#FAFAFA'
    },
    text: {
      primary: '#1A1A1A',
      secondary: '#757575',
      disabled: '#BDBDBD',
      inverse: '#FFFFFF'
    },
    border: {
      main: '#E0E0E0',
      hover: '#BDBDBD'
    }
  },
  dark: {
    primary: {
      main: '#90CAF9',
      dark: '#42A5F5',
      light: '#BBDEFB',
      rgb: '144, 202, 249'
    },
    secondary: {
      main: '#B0BEC5',
      dark: '#78909C',
      light: '#CFD8DC',
      rgb: '176, 190, 197'
    },
    background: {
      default: '#121212',
      paper: '#1E1E1E',
      disabled: '#2D2D2D'
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#B0B0B0',
      disabled: '#757575',
      inverse: '#1A1A1A'
    },
    border: {
      main: '#424242',
      hover: '#616161'
    }
  },
  action: {
    active: 'rgba(0, 0, 0, 0.54)',
    hover: 'rgba(0, 0, 0, 0.04)',
    selected: 'rgba(0, 0, 0, 0.08)',
    disabled: 'rgba(0, 0, 0, 0.26)',
    disabledBackground: 'rgba(0, 0, 0, 0.12)',
    focus: 'rgba(0, 0, 0, 0.12)'
  }
};

export const createAlphas = (color: string) => ({
  4: alpha(color, 0.04),
  8: alpha(color, 0.08),
  12: alpha(color, 0.12),
  16: alpha(color, 0.16),
  24: alpha(color, 0.24),
  32: alpha(color, 0.32),
  48: alpha(color, 0.48),
  56: alpha(color, 0.56),
  80: alpha(color, 0.80)
});

export type Colors = typeof colors;
export type ColorPalette = typeof colors;
