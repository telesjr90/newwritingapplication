import { selector, selectorFamily } from 'recoil';
import { navigationState, themeState, toastState, uiState } from '@/store/recoil/atoms/ui';

// Layout selectors
export const layoutSelector = selector({
  key: 'layoutSelector',
  get: ({ get }) => {
    const ui = get(uiState);
    return {
      sidebarOpen: ui.sidebarOpen,
      inspectorOpen: ui.inspectorOpen,
      minimapOpen: ui.minimapOpen
    };
  }
});

// Panel selectors
export const panelSelector = selector({
  key: 'panelSelector',
  get: ({ get }) => {
    const ui = get(uiState);
    return {
      activePanels: ui.activePanels,
      panelSizes: ui.panelSizes
    };
  }
});

// Modal state selector
export const modalSelector = selectorFamily<boolean, string>({
  key: 'modalSelector',
  get: (modalId) => ({ get }) => {
    const ui = get(uiState);
    return ui.modalState[modalId] || false;
  }
});

// Drawer state selector
export const drawerSelector = selectorFamily<boolean, string>({
  key: 'drawerSelector',
  get: (drawerId) => ({ get }) => {
    const ui = get(uiState);
    return ui.drawerState[drawerId] || false;
  }
});

// View state selectors
export const viewStateSelector = selector({
  key: 'viewStateSelector',
  get: ({ get }) => {
    const ui = get(uiState);
    return {
      viewMode: ui.viewMode,
      zoomLevel: ui.zoomLevel
    };
  }
});

// Focus state selectors
export const focusStateSelector = selector({
  key: 'focusStateSelector',
  get: ({ get }) => {
    const ui = get(uiState);
    return {
      focusedElementId: ui.focusedElementId,
      selectedElementIds: ui.selectedElementIds
    };
  }
});

// Navigation selectors
export const navigationSelector = selector({
  key: 'navigationSelector',
  get: ({ get }) => {
    const nav = get(navigationState);
    return {
      currentPath: nav.currentPath,
      previousPath: nav.previousPath,
      breadcrumbs: nav.breadcrumbs,
      activeTab: nav.activeTab
    };
  }
});

// Toast selectors
export const activeToastsSelector = selector({
  key: 'activeToastsSelector',
  get: ({ get }) => {
    const toast = get(toastState);
    return toast.messages;
  }
});

// Toolbar selectors
export const toolbarSelector = selector({
  key: 'toolbarSelector',
  get: ({ get }) => {
    const ui = get(uiState);
    return {
      collapsed: ui.toolbarCollapsed,
      activeTools: ui.activeTools
    };
  }
});

export const isDarkMode = selector({
  key: 'isDarkMode',
  get: ({ get }) => {
    const theme = get(themeState);
    return theme === 'dark';
  },
});

export const navigationHistory = selector({
  key: 'navigationHistory',
  get: ({ get }) => {
    const nav = get(navigationState);
    return {
      current: nav.currentPath,
      previous: nav.previousPath,
      canGoBack: nav.previousPath !== null,
    };
  },
});
