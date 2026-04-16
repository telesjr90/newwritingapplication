import { atom } from 'recoil';
import { recoilPersist } from 'recoil-persist';

const { persistAtom } = recoilPersist({
  key: 'recoil-theme-persist',
  storage: localStorage,
});

export interface ThemeState {
  mode: 'light' | 'dark' | 'system';
  accentColor: string;
  fontSize: 'small' | 'medium' | 'large';
  fontFamily: string;
  spacing: 'compact' | 'comfortable' | 'spacious';
  borderRadius: 'none' | 'small' | 'medium' | 'large' | 'full';
  animations: boolean;
  reducedMotion: boolean;
  customColors: {
    [key: string]: string;
  };
  overrides: {
    [key: string]: unknown;
  };
}

const defaultTheme: ThemeState = {
  mode: 'system',
  accentColor: '#0066cc',
  fontSize: 'medium',
  fontFamily: 'Inter, system-ui, sans-serif',
  spacing: 'comfortable',
  borderRadius: 'medium',
  animations: true,
  reducedMotion: false,
  customColors: {},
  overrides: {},
};

export const themeState = atom<ThemeState>({
  key: 'themeState',
  default: defaultTheme,
  effects: [persistAtom],
});
