import { useCallback } from 'react';
import {
  logout,
  setError,
  setLoading,
  setToken,
  setUser,
  updateUserPreferences,
} from '@/store/hooks/slices/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks/store';

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const { user, token, loading, error, isAuthenticated } = useAppSelector(
    state => state.auth
  );

  // Auth actions
  const handleSetUser = useCallback(
    (user: any) => {
      dispatch(setUser(user));
    },
    [dispatch]
  );

  const handleSetToken = useCallback(
    (token: string | null) => {
      dispatch(setToken(token));
    },
    [dispatch]
  );

  const handleUpdateUserPreferences = useCallback(
    (preferences: { theme: 'light' | 'dark'; notifications: boolean }) => {
      dispatch(updateUserPreferences(preferences));
    },
    [dispatch]
  );

  const handleLogout = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);

  // Loading and error actions
  const handleSetLoading = useCallback(
    (isLoading: boolean) => {
      dispatch(setLoading(isLoading));
    },
    [dispatch]
  );

  const handleSetError = useCallback(
    (error: string | null) => {
      dispatch(setError(error));
    },
    [dispatch]
  );

  return {
    // State
    user,
    token,
    loading,
    error,
    isAuthenticated,

    // Auth actions
    setUser: handleSetUser,
    setToken: handleSetToken,
    updateUserPreferences: handleUpdateUserPreferences,
    logout: handleLogout,

    // Loading and error actions
    setLoading: handleSetLoading,
    setError: handleSetError,
  };
};
