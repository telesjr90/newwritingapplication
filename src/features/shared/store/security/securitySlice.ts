import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/features/shared/store/security/store';

// Types
export interface User {
  id: string;
  username: string;
  email: string;
  roles: string[];
  permissions: string[];
  metadata: Record<string, any>;
}

export interface Session {
  id: string;
  userId: string;
  token: string;
  refreshToken: string;
  expiresAt: number;
  lastActivity: number;
  metadata: Record<string, any>;
}

export interface SecurityState {
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  lastAuthCheck: number | null;
}

// Initial state
const initialState: SecurityState = {
  user: null,
  session: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  lastAuthCheck: null,
};

// Async thunks
export const login = createAsyncThunk(
  'security/login',
  async (
    credentials: { username: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      // Implementation will be added when auth system is ready
      return {
        user: {
          id: 'temp',
          username: credentials.username,
          email: '',
          roles: [],
          permissions: [],
          metadata: {},
        },
        session: {
          id: 'temp',
          userId: 'temp',
          token: 'temp',
          refreshToken: 'temp',
          expiresAt: Date.now() + 3600000,
          lastActivity: Date.now(),
          metadata: {},
        },
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Login failed');
    }
  }
);

export const logout = createAsyncThunk(
  'security/logout',
  async (_, { rejectWithValue }) => {
    try {
      // Implementation will be added when auth system is ready
      return true;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Logout failed');
    }
  }
);

export const refreshToken = createAsyncThunk(
  'security/refreshToken',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const currentSession = state.security.session;
      
      if (!currentSession?.refreshToken) {
        throw new Error('No refresh token available');
      }

      // Implementation will be added when auth system is ready
      return {
        token: 'temp',
        refreshToken: 'temp',
        expiresAt: Date.now() + 3600000,
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Token refresh failed');
    }
  }
);

// Slice
const securitySlice = createSlice({
  name: 'security',
  initialState,
  reducers: {
    updateSession: (state, action: PayloadAction<Partial<Session>>) => {
      if (state.session) {
        state.session = { ...state.session, ...action.payload };
      }
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    setLastAuthCheck: (state) => {
      state.lastAuthCheck = Date.now();
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.session = action.payload.session;
        state.lastAuthCheck = Date.now();
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
        state.user = null;
        state.session = null;
      })
      // Logout
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.session = null;
        state.lastAuthCheck = null;
      })
      .addCase(logout.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Refresh Token
      .addCase(refreshToken.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.session) {
          state.session = {
            ...state.session,
            token: action.payload.token,
            refreshToken: action.payload.refreshToken,
            expiresAt: action.payload.expiresAt,
            lastActivity: Date.now(),
          };
        }
      })
      .addCase(refreshToken.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
        state.user = null;
        state.session = null;
      });
  },
});

// Actions
export const {
  updateSession,
  updateUser,
  clearError,
  setLastAuthCheck,
} = securitySlice.actions;

// Selectors
export const selectUser = (state: RootState) => state.security.user;
export const selectSession = (state: RootState) => state.security.session;
export const selectIsAuthenticated = (state: RootState) => state.security.isAuthenticated;
export const selectIsLoading = (state: RootState) => state.security.isLoading;
export const selectSecurityError = (state: RootState) => state.security.error;
export const selectLastAuthCheck = (state: RootState) => state.security.lastAuthCheck;

export const selectUserRoles = (state: RootState) => state.security.user?.roles || [];
export const selectUserPermissions = (state: RootState) => state.security.user?.permissions || [];

export const selectHasRole = (role: string) => (state: RootState) =>
  state.security.user?.roles.includes(role) || false;

export const selectHasPermission = (permission: string) => (state: RootState) =>
  state.security.user?.permissions.includes(permission) || false;

export const selectIsSessionExpired = (state: RootState) =>
  state.security.session ? Date.now() >= state.security.session.expiresAt : true;

export default securitySlice.reducer; 
