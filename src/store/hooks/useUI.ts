import { useCallback } from 'react';
import {
  addNotification,
  clearNotifications,
  removeNotification,
  resetUI,
  setError,
  setLoading,
  setModalOpen,
  setSelectedCharacterId,
  setSelectedThemeId,
  toggleSidebar,
  toggleTheme,
} from '@/store/hooks/slices/uiSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks/store';

export const useUI = () => {
  const dispatch = useAppDispatch();
  const {
    theme,
    sidebarOpen,
    modalOpen,
    selectedCharacterId,
    selectedThemeId,
    loading,
    error,
    notifications,
  } = useAppSelector(state => state.ui);

  // Theme and sidebar actions
  const handleToggleTheme = useCallback(() => {
    dispatch(toggleTheme());
  }, [dispatch]);

  const handleToggleSidebar = useCallback(() => {
    dispatch(toggleSidebar());
  }, [dispatch]);

  // Modal actions
  const handleSetModalOpen = useCallback(
    (modal: keyof typeof modalOpen, open: boolean) => {
      dispatch(setModalOpen({ modal, open }));
    },
    [dispatch]
  );

  // Selection actions
  const handleSetSelectedCharacterId = useCallback(
    (characterId: string | null) => {
      dispatch(setSelectedCharacterId(characterId));
    },
    [dispatch]
  );

  const handleSetSelectedThemeId = useCallback(
    (themeId: string | null) => {
      dispatch(setSelectedThemeId(themeId));
    },
    [dispatch]
  );

  // Loading and error actions
  const handleSetLoading = useCallback(
    (type: keyof typeof loading, isLoading: boolean) => {
      dispatch(setLoading({ type, loading: isLoading }));
    },
    [dispatch]
  );

  const handleSetError = useCallback(
    (type: keyof typeof error, errorMessage: string | null) => {
      dispatch(setError({ type, error: errorMessage }));
    },
    [dispatch]
  );

  // Notification actions
  const handleAddNotification = useCallback(
    (notification: {
      type: 'success' | 'error' | 'info' | 'warning';
      message: string;
      duration?: number;
    }) => {
      dispatch(addNotification(notification));
    },
    [dispatch]
  );

  const handleRemoveNotification = useCallback(
    (notificationId: string) => {
      dispatch(removeNotification(notificationId));
    },
    [dispatch]
  );

  const handleClearNotifications = useCallback(() => {
    dispatch(clearNotifications());
  }, [dispatch]);

  const handleResetUI = useCallback(() => {
    dispatch(resetUI());
  }, [dispatch]);

  return {
    // State
    theme,
    sidebarOpen,
    modalOpen,
    selectedCharacterId,
    selectedThemeId,
    loading,
    error,
    notifications,

    // Theme and sidebar actions
    toggleTheme: handleToggleTheme,
    toggleSidebar: handleToggleSidebar,

    // Modal actions
    setModalOpen: handleSetModalOpen,

    // Selection actions
    setSelectedCharacterId: handleSetSelectedCharacterId,
    setSelectedThemeId: handleSetSelectedThemeId,

    // Loading and error actions
    setLoading: handleSetLoading,
    setError: handleSetError,

    // Notification actions
    addNotification: handleAddNotification,
    removeNotification: handleRemoveNotification,
    clearNotifications: handleClearNotifications,

    // Reset action
    resetUI: handleResetUI,
  };
};
