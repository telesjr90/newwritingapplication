import { selector, selectorFamily } from 'recoil';
import { UserPreferences, userPreferencesState } from '@/store/recoil/atoms/preferences';

// Get a specific preference value
export const preferenceSelector = selectorFamily<any, keyof UserPreferences>({
  key: 'preferenceSelector',
  get: (key) => ({ get }) => {
    const preferences = get(userPreferencesState);
    return preferences[key];
  }
});

// Editor preferences
export const editorPreferencesSelector = selector({
  key: 'editorPreferencesSelector',
  get: ({ get }) => {
    const preferences = get(userPreferencesState);
    return {
      fontSize: preferences.editorFontSize,
      fontFamily: preferences.editorFontFamily,
      lineHeight: preferences.editorLineHeight,
      wordWrap: preferences.editorWordWrap,
      minimap: preferences.editorMinimap,
      tabSize: preferences.editorTabSize
    };
  }
});

// UI preferences
export const uiPreferencesSelector = selector({
  key: 'uiPreferencesSelector',
  get: ({ get }) => {
    const preferences = get(userPreferencesState);
    return {
      sidebarPosition: preferences.sidebarPosition,
      navigationStyle: preferences.navigationStyle,
      contentWidth: preferences.contentWidth,
      animationsEnabled: preferences.animationsEnabled
    };
  }
});

// Accessibility preferences
export const accessibilityPreferencesSelector = selector({
  key: 'accessibilityPreferencesSelector',
  get: ({ get }) => {
    const preferences = get(userPreferencesState);
    return {
      highContrastMode: preferences.highContrastMode,
      reducedMotion: preferences.reducedMotion,
      fontSize: preferences.fontSize
    };
  }
});

// Notification preferences
export const notificationPreferencesSelector = selector({
  key: 'notificationPreferencesSelector',
  get: ({ get }) => {
    const preferences = get(userPreferencesState);
    return {
      emailNotifications: preferences.emailNotifications,
      desktopNotifications: preferences.desktopNotifications,
      notificationSound: preferences.notificationSound
    };
  }
});

// Localization preferences
export const localizationPreferencesSelector = selector({
  key: 'localizationPreferencesSelector',
  get: ({ get }) => {
    const preferences = get(userPreferencesState);
    return {
      language: preferences.language,
      timezone: preferences.timezone,
      dateFormat: preferences.dateFormat,
      timeFormat: preferences.timeFormat
    };
  }
});
