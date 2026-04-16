import AuthService from '../AuthService';

// Mock the fetch API
global.fetch = jest.fn();
const mockFetch = global.fetch as jest.Mock;

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

// Mock encryptionService
jest.mock('../EncryptionService', () => ({
  encryptionService: {
    encrypt: jest.fn(data => JSON.stringify(data)),
    decrypt: jest.fn(data => JSON.parse(data)),
    hash: jest.fn(data => `hashed_${data}`),
  },
}));

describe('AuthService', () => {
  let authService: AuthService;
  const mockUser = {
    id: '123',
    email: 'test@example.com',
    username: 'testuser',
    roles: ['user'],
  };
  const mockToken = {
    token: 'test-token',
    refreshToken: 'refresh-token',
    expiresAt: Date.now() + 3600000, // 1 hour from now
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(null);
    authService = new AuthService();
  });

  describe('initialization', () => {
    it('should initialize with default state when no stored state exists', () => {
      expect(authService.isAuthenticated()).toBe(false);
      expect(authService.getCurrentUser()).toBeNull();
    });

    it('should load state from localStorage if it exists', () => {
      const storedState = {
        user: mockUser,
        token: mockToken,
        isAuthenticated: true,
      };
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(storedState));
      authService = new AuthService();

      expect(authService.isAuthenticated()).toBe(true);
      expect(authService.getCurrentUser()).toEqual(mockUser);
    });
  });

  describe('login', () => {
    const loginCredentials = {
      email: 'test@example.com',
      password: 'password123',
    };

    beforeEach(() => {
      mockFetch.mockImplementation(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ user: mockUser, token: mockToken }),
        })
      );
    });

    it('should successfully login user', async () => {
      await authService.login(loginCredentials.email, loginCredentials.password);

      expect(authService.isAuthenticated()).toBe(true);
      expect(authService.getCurrentUser()).toEqual(mockUser);
      expect(mockLocalStorage.setItem).toHaveBeenCalled();
    });

    it('should hash password before sending', async () => {
      await authService.login(loginCredentials.email, loginCredentials.password);

      const fetchCall = mockFetch.mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);
      expect(requestBody.password).toBe(`hashed_${loginCredentials.password}`);
    });

    it('should throw error on failed login', async () => {
      mockFetch.mockImplementation(() =>
        Promise.resolve({
          ok: false,
        })
      );

      await expect(
        authService.login(loginCredentials.email, loginCredentials.password)
      ).rejects.toThrow();
    });
  });

  describe('logout', () => {
    beforeEach(async () => {
      mockFetch.mockImplementation(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ user: mockUser, token: mockToken }),
        })
      );
      await authService.login('test@example.com', 'password123');
    });

    it('should clear auth state on logout', async () => {
      await authService.logout();

      expect(authService.isAuthenticated()).toBe(false);
      expect(authService.getCurrentUser()).toBeNull();
      expect(mockLocalStorage.setItem).toHaveBeenCalled();
    });

    it('should call logout endpoint if authenticated', async () => {
      await authService.logout();
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/logout', expect.any(Object));
    });
  });

  describe('role checks', () => {
    beforeEach(async () => {
      mockFetch.mockImplementation(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              user: { ...mockUser, roles: ['admin', 'user'] },
              token: mockToken,
            }),
        })
      );
      await authService.login('test@example.com', 'password123');
    });

    it('should check single role correctly', () => {
      expect(authService.hasRole('admin')).toBe(true);
      expect(authService.hasRole('superuser')).toBe(false);
    });

    it('should check multiple roles with any match', () => {
      expect(authService.hasAnyRole(['admin', 'superuser'])).toBe(true);
      expect(authService.hasAnyRole(['superuser', 'editor'])).toBe(false);
    });

    it('should check multiple roles with all required', () => {
      expect(authService.hasAllRoles(['admin', 'user'])).toBe(true);
      expect(authService.hasAllRoles(['admin', 'superuser'])).toBe(false);
    });
  });

  describe('token management', () => {
    it('should check token expiration correctly', () => {
      const expiredToken = {
        ...mockToken,
        expiresAt: Date.now() - 1000, // Expired 1 second ago
      };
      authService['state'].token = expiredToken;

      expect(authService.isTokenExpired()).toBe(true);
    });

    it('should generate auth headers correctly', () => {
      authService['state'].token = mockToken;
      const headers = authService.getAuthHeaders();

      expect(headers.Authorization).toBe(`Bearer ${mockToken.token}`);
    });
  });

  describe('user management', () => {
    it('should update user data correctly', () => {
      authService['state'].user = mockUser;
      const update = { username: 'newusername' };

      authService.updateUser(update);
      expect(authService.getCurrentUser()?.username).toBe('newusername');
    });

    it('should not update user if not authenticated', () => {
      const update = { username: 'newusername' };
      authService.updateUser(update);
      expect(authService.getCurrentUser()).toBeNull();
    });
  });
});
