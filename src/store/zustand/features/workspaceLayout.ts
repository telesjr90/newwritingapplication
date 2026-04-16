import create from 'zustand';
import { persist } from 'zustand/middleware';

export interface PanelState {
  id: string;
  isOpen: boolean;
  size: number;
  position: 'left' | 'right' | 'bottom';
  order: number;
}

export interface ToolbarState {
  id: string;
  isVisible: boolean;
  position: 'top' | 'bottom';
  order: number;
}

export interface TabState {
  id: string;
  title: string;
  icon?: string;
  panelId: string;
  isActive: boolean;
  order: number;
}

export interface WorkspaceLayout {
  // State
  panels: Record<string, PanelState>;
  toolbars: Record<string, ToolbarState>;
  tabs: Record<string, TabState>;
  activePanel: string | null;
  maximizedPanel: string | null;
  layoutMode: 'default' | 'focused' | 'presentation';
  splitView: boolean;
  splitRatio: number;

  // Panel Actions
  addPanel: (panel: Omit<PanelState, 'id'>) => string;
  updatePanel: (id: string, updates: Partial<PanelState>) => void;
  removePanel: (id: string) => void;
  togglePanel: (id: string) => void;
  resizePanel: (id: string, size: number) => void;
  reorderPanel: (id: string, order: number) => void;

  // Toolbar Actions
  addToolbar: (toolbar: Omit<ToolbarState, 'id'>) => string;
  updateToolbar: (id: string, updates: Partial<ToolbarState>) => void;
  removeToolbar: (id: string) => void;
  toggleToolbar: (id: string) => void;
  reorderToolbar: (id: string, order: number) => void;

  // Tab Actions
  addTab: (tab: Omit<TabState, 'id'>) => string;
  updateTab: (id: string, updates: Partial<TabState>) => void;
  removeTab: (id: string) => void;
  activateTab: (id: string) => void;
  reorderTab: (id: string, order: number) => void;

  // Layout Actions
  setActivePanel: (id: string | null) => void;
  maximizePanel: (id: string | null) => void;
  setLayoutMode: (mode: WorkspaceLayout['layoutMode']) => void;
  toggleSplitView: () => void;
  setSplitRatio: (ratio: number) => void;
}

export const useWorkspaceLayout = create<WorkspaceLayout>()(
  persist(
    (set) => ({
      // Initial state
      panels: {},
      toolbars: {},
      tabs: {},
      activePanel: null,
      maximizedPanel: null,
      layoutMode: 'default',
      splitView: false,
      splitRatio: 0.5,

      // Panel Actions
      addPanel: (panel) => {
        const id = crypto.randomUUID();
        set((state) => ({
          panels: {
            ...state.panels,
            [id]: {
              ...panel,
              id,
            },
          },
        }));
        return id;
      },

      updatePanel: (id, updates) =>
        set((state) => ({
          panels: {
            ...state.panels,
            [id]: {
              ...state.panels[id],
              ...updates,
            },
          },
        })),

      removePanel: (id) =>
        set((state) => {
          const { [id]: _, ...remainingPanels } = state.panels;
          return { panels: remainingPanels };
        }),

      togglePanel: (id) =>
        set((state) => ({
          panels: {
            ...state.panels,
            [id]: {
              ...state.panels[id],
              isOpen: !state.panels[id].isOpen,
            },
          },
        })),

      resizePanel: (id, size) =>
        set((state) => ({
          panels: {
            ...state.panels,
            [id]: {
              ...state.panels[id],
              size,
            },
          },
        })),

      reorderPanel: (id, order) =>
        set((state) => ({
          panels: {
            ...state.panels,
            [id]: {
              ...state.panels[id],
              order,
            },
          },
        })),

      // Toolbar Actions
      addToolbar: (toolbar) => {
        const id = crypto.randomUUID();
        set((state) => ({
          toolbars: {
            ...state.toolbars,
            [id]: {
              ...toolbar,
              id,
            },
          },
        }));
        return id;
      },

      updateToolbar: (id, updates) =>
        set((state) => ({
          toolbars: {
            ...state.toolbars,
            [id]: {
              ...state.toolbars[id],
              ...updates,
            },
          },
        })),

      removeToolbar: (id) =>
        set((state) => {
          const { [id]: _, ...remainingToolbars } = state.toolbars;
          return { toolbars: remainingToolbars };
        }),

      toggleToolbar: (id) =>
        set((state) => ({
          toolbars: {
            ...state.toolbars,
            [id]: {
              ...state.toolbars[id],
              isVisible: !state.toolbars[id].isVisible,
            },
          },
        })),

      reorderToolbar: (id, order) =>
        set((state) => ({
          toolbars: {
            ...state.toolbars,
            [id]: {
              ...state.toolbars[id],
              order,
            },
          },
        })),

      // Tab Actions
      addTab: (tab) => {
        const id = crypto.randomUUID();
        set((state) => ({
          tabs: {
            ...state.tabs,
            [id]: {
              ...tab,
              id,
            },
          },
        }));
        return id;
      },

      updateTab: (id, updates) =>
        set((state) => ({
          tabs: {
            ...state.tabs,
            [id]: {
              ...state.tabs[id],
              ...updates,
            },
          },
        })),

      removeTab: (id) =>
        set((state) => {
          const { [id]: _, ...remainingTabs } = state.tabs;
          return { tabs: remainingTabs };
        }),

      activateTab: (id) =>
        set((state) => ({
          tabs: Object.entries(state.tabs).reduce(
            (acc, [tabId, tab]) => ({
              ...acc,
              [tabId]: {
                ...tab,
                isActive: tabId === id,
              },
            }),
            {}
          ),
        })),

      reorderTab: (id, order) =>
        set((state) => ({
          tabs: {
            ...state.tabs,
            [id]: {
              ...state.tabs[id],
              order,
            },
          },
        })),

      // Layout Actions
      setActivePanel: (id) =>
        set(() => ({
          activePanel: id,
        })),

      maximizePanel: (id) =>
        set(() => ({
          maximizedPanel: id,
        })),

      setLayoutMode: (mode) =>
        set(() => ({
          layoutMode: mode,
        })),

      toggleSplitView: () =>
        set((state) => ({
          splitView: !state.splitView,
        })),

      setSplitRatio: (ratio) =>
        set(() => ({
          splitRatio: ratio,
        })),
    }),
    {
      name: 'workspace-layout-storage',
      getStorage: () => localStorage,
    }
  )
);
