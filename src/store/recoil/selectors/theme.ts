import { selector } from 'recoil';
import { themeState } from '@/store/recoil/atoms/theme';

export const selectThemeMode = selector({
  key: 'selectThemeMode',
  get: ({ get }) => {
    const theme = get(themeState);
    if (theme.mode === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return theme.mode;
  },
});

export const selectThemeWithDefaults = selector({
  key: 'selectThemeWithDefaults',
  get: ({ get }) => {
    const theme = get(themeState);
    const mode = get(selectThemeMode);

    // Default color schemes
    const colorSchemes = {
      light: {
        background: '#ffffff',
        foreground: '#000000',
        primary: theme.accentColor,
        secondary: '#666666',
        muted: '#f6f6f6',
        border: '#e2e2e2',
      },
      dark: {
        background: '#1a1a1a',
        foreground: '#ffffff',
        primary: theme.accentColor,
        secondary: '#a0a0a0',
        muted: '#2a2a2a',
        border: '#404040',
      },
    };

    // Font size scale
    const fontSizes = {
      small: {
        base: '14px',
        scale: 1.2,
      },
      medium: {
        base: '16px',
        scale: 1.25,
      },
      large: {
        base: '18px',
        scale: 1.333,
      },
    };

    // Spacing scale
    const spacingScales = {
      compact: 0.75,
      comfortable: 1,
      spacious: 1.5,
    };

    // Border radius scale
    const borderRadiusScale = {
      none: '0px',
      small: '4px',
      medium: '8px',
      large: '12px',
      full: '9999px',
    };

    return {
      ...theme,
      computed: {
        colors: {
          ...colorSchemes[mode],
          ...theme.customColors,
        },
        typography: {
          fontFamily: theme.fontFamily,
          ...fontSizes[theme.fontSize],
        },
        spacing: {
          scale: spacingScales[theme.spacing],
          base: '16px',
        },
        borderRadius: borderRadiusScale[theme.borderRadius],
        motionSafe: theme.animations && !theme.reducedMotion,
      },
    };
  },
});

export const selectThemedValue = selector({
  key: 'selectThemedValue',
  get: ({ get }) => (path: string) => {
    const theme = get(selectThemeWithDefaults);
    return path.split('.').reduce((obj, key) => obj?.[key], theme);
  },
});
