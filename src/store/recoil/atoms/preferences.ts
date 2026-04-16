import { atom } from 'recoil';

export interface UserPreferences {
  // Editor preferences
  editorFontSize: number;
  editorFontFamily: string;
  editorLineHeight: number;
  editorWordWrap: boolean;
  editorMinimap: boolean;
  editorTabSize: number;

  // UI preferences
  sidebarPosition: 'left' | 'right';
  navigationStyle: 'expanded' | 'collapsed' | 'icons';
  contentWidth: 'full' | 'contained';
  animationsEnabled: boolean;

  // Accessibility
  highContrastMode: boolean;
  reducedMotion: boolean;
  fontSize: 'small' | 'medium' | 'large';

  // Notifications
  emailNotifications: boolean;
  desktopNotifications: boolean;
  notificationSound: boolean;

  // Autosave
  autosaveEnabled: boolean;
  autosaveInterval: number; // in minutes

  // Language and localization
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
}

export const defaultPreferences: UserPreferences = {
  // Editor defaults
  editorFontSize: 14,
  editorFontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, source-code-pro, monospace',
  editorLineHeight: 1.5,
  editorWordWrap: true,
  editorMinimap: true,
  editorTabSize: 2,

  // UI defaults
  sidebarPosition: 'left',
  navigationStyle: 'expanded',
  contentWidth: 'contained',
  animationsEnabled: true,

  // Accessibility defaults
  highContrastMode: false,
  reducedMotion: false,
  fontSize: 'medium',

  // Notification defaults
  emailNotifications: true,
  desktopNotifications: true,
  notificationSound: true,

  // Autosave defaults
  autosaveEnabled: true,
  autosaveInterval: 5,

  // Language and localization defaults
  language: 'en',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  dateFormat: 'MM/DD/YYYY',
  timeFormat: '12h'
};

export const userPreferencesState = atom<UserPreferences>({
  key: 'userPreferencesState',
  default: defaultPreferences
});
