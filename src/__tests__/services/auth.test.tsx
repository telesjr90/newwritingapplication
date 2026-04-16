import { act, render, renderHook } from '../utils/test-utils';
;
import { AuthProvider, useAuth } from '../../services/auth';
import { jwtDecode } from 'jwt-decode';

// Mock jwt-decode
jest.mock('jwt-decode');
const mockJwtDecode = jwtDecode as jest.MockedFunction<typeof jwtDecode>;

describe('AuthService', () => {
  const mockToken = 'mock-token';
  const mockUser = {
    sub: 'user-123',
    email: 'test@example.com',
    role: 'user',
    permissions: ['read'],
    exp: Date.now() / 1000 + 3600 // 1 hour from now
  };

  beforeEach(() => {
    localStorage.clear();
    mockJwtDecode.mockReturnValue(mockUser);
    global.fetch = jest.fn();
  });

  it('initializes with stored token', () => {
    localStorage.setItem('auth_token', mockToken);
    
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider
    });

    expect(result.current.token).toBe(mockToken);
    expect(result.current.user).toEqual(mockUser);
  });

  it('handles login successfully', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ token: mockToken })
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider
    });

    await act(async () => {
      await result.current.login('test@example.com', 'password');
    });

    expect(result.current.token).toBe(mockToken);
    expect(result.current.user).toEqual(mockUser);
    expect(localStorage.getItem('auth_token')).toBe(mockToken);
  });

  it('handles login failure', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider
    });

    await act(async () => {
      await expect(
        result.current.login('test@example.com', 'wrong-password')
      ).rejects.toThrow('Login failed');
    });

    expect(result.current.token).toBeNull();
    expect(result.current.user).toBeNull();
    expect(localStorage.getItem('auth_token')).toBeNull();
  });

  it('handles logout', () => {
    localStorage.setItem('auth_token', mockToken);
    
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider
    });

    act(() => {
      result.current.logout();
    });

    expect(result.current.token).toBeNull();
    expect(result.current.user).toBeNull();
    expect(localStorage.getItem('auth_token')).toBeNull();
  });

  it('refreshes token successfully', async () => {
    const newToken = 'new-token';
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ token: newToken })
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider
    });

    await act(async () => {
      await result.current.refreshToken();
    });

    expect(result.current.token).toBe(newToken);
    expect(localStorage.getItem('auth_token')).toBe(newToken);
  });

  it('handles expired tokens', () => {
    const expiredUser = {
      ...mockUser,
      exp: Date.now() / 1000 - 3600 // 1 hour ago
    };
    mockJwtDecode.mockReturnValueOnce(expiredUser);
    localStorage.setItem('auth_token', mockToken);

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider
    });

    expect(result.current.token).toBeNull();
    expect(result.current.user).toBeNull();
    expect(localStorage.getItem('auth_token')).toBeNull();
  });
}); 