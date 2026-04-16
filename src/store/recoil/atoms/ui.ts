import { atom } from 'recoil';
import { ThemeColorScheme } from '@/styles/theme';

export interface UIState {
  // Navigation and layout
  sidebarOpen: boolean;
  inspectorOpen: boolean;
  minimapOpen: boolean;

  // Modal and drawer states
  modalState: {
    [key: string]: boolean;
  };
  drawerState: {
    [key: string]: boolean;
  };

  // Panel states
  activePanels: string[];
  panelSizes: {
    [key: string]: number;
  };

  // Toolbar states
  toolbarCollapsed: boolean;
  activeTools: string[];

  // View states
  viewMode: 'edit' | 'preview' | 'split';
  zoomLevel: number;

  // Focus states
  focusedElementId: string | null;
  selectedElementIds: string[];
}

export const uiState = atom<UIState>({
  key: 'uiState',
  default: {
    // Navigation and layout
    sidebarOpen: true,
    inspectorOpen: true,
    minimapOpen: true,

    // Modal and drawer states
    modalState: {},
    drawerState: {},

    // Panel states
    activePanels: [],
    panelSizes: {},

    // Toolbar states
    toolbarCollapsed: false,
    activeTools: [],

    // View states
    viewMode: 'edit',
    zoomLevel: 1,

    // Focus states
    focusedElementId: null,
    selectedElementIds: []
  }
});

export const themeState = atom<ThemeColorScheme>({
  key: 'themeState',
  default: 'light'
});

export const navigationState = atom<{
  currentPath: string;
  previousPath: string | null;
  breadcrumbs: string[];
  activeTab: string | null;
}>({
  key: 'navigationState',
  default: {
    currentPath: '/',
    previousPath: null,
    breadcrumbs: [],
    activeTab: null
  }
});

export const toastState = atom<{
  messages: Array<{
    id: string;
    type: 'info' | 'success' | 'warning' | 'error';
    message: string;
    duration?: number;
  }>;
}>({
  key: 'toastState',
  default: {
    messages: []
  }
});
