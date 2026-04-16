import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  modalOpen: {
    newProject: boolean;
    editProject: boolean;
    deleteProject: boolean;
    newCharacter: boolean;
    editCharacter: boolean;
    deleteCharacter: boolean;
    newTheme: boolean;
    editTheme: boolean;
    deleteTheme: boolean;
  };
  selectedCharacterId: string | null;
  selectedThemeId: string | null;
  loading: {
    project: boolean;
    character: boolean;
    theme: boolean;
  };
  error: {
    project: string | null;
    character: string | null;
    theme: string | null;
  };
  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
    duration?: number;
  }>;
}

const initialState: UIState = {
  theme: 'light',
  sidebarOpen: true,
  modalOpen: {
    newProject: false,
    editProject: false,
    deleteProject: false,
    newCharacter: false,
    editCharacter: false,
    deleteCharacter: false,
    newTheme: false,
    editTheme: false,
    deleteTheme: false,
  },
  selectedCharacterId: null,
  selectedThemeId: null,
  loading: {
    project: false,
    character: false,
    theme: false,
  },
  error: {
    project: null,
    character: null,
    theme: null,
  },
  notifications: [],
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleTheme: state => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    toggleSidebar: state => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setModalOpen: (
      state,
      action: PayloadAction<{
        modal: keyof UIState['modalOpen'];
        open: boolean;
      }>
    ) => {
      state.modalOpen[action.payload.modal] = action.payload.open;
    },
    setSelectedCharacterId: (state, action: PayloadAction<string | null>) => {
      state.selectedCharacterId = action.payload;
    },
    setSelectedThemeId: (state, action: PayloadAction<string | null>) => {
      state.selectedThemeId = action.payload;
    },
    setLoading: (
      state,
      action: PayloadAction<{
        type: keyof UIState['loading'];
        loading: boolean;
      }>
    ) => {
      state.loading[action.payload.type] = action.payload.loading;
    },
    setError: (
      state,
      action: PayloadAction<{
        type: keyof UIState['error'];
        error: string | null;
      }>
    ) => {
      state.error[action.payload.type] = action.payload.error;
    },
    addNotification: (
      state,
      action: PayloadAction<Omit<UIState['notifications'][0], 'id'>>
    ) => {
      state.notifications.push({
        ...action.payload,
        id: Date.now().toString(),
      });
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(
        n => n.id !== action.payload
      );
    },
    clearNotifications: state => {
      state.notifications = [];
    },
    resetUI: () => initialState,
  },
});

export const {
  toggleTheme,
  toggleSidebar,
  setModalOpen,
  setSelectedCharacterId,
  setSelectedThemeId,
  setLoading,
  setError,
  addNotification,
  removeNotification,
  clearNotifications,
  resetUI,
} = uiSlice.actions;

export default uiSlice.reducer;
