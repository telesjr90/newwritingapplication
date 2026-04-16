import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { OAuthMiddleware } from '../../../middleware/auth/oauth';
import type { Request, Response, NextFunction } from 'express';
import { BeliefAuthenticationError } from '../../../errors/types';

interface RequestWithSession extends Request {
  session: Record<string, any>;
}

describe('OAuthMiddleware', () => {
  let mockOAuthService: any;
  let mockRequest: Partial<RequestWithSession>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let middleware: OAuthMiddleware;

  beforeEach(() => {
    mockOAuthService = {
      generateState: vi.fn(),
      getAuthorizationUrl: vi.fn(),
      exchangeCodeForTokens: vi.fn(),
      refreshToken: vi.fn(),
      revokeAccess: vi.fn()
    };

    mockRequest = {
      query: {},
      session: {}
    };

    mockResponse = {
      redirect: vi.fn().mockImplementation(function(this: Response, url: string | number, ...args: any[]) {
        if (typeof url === 'string') {
          return undefined;
        }
        return undefined;
      }),
      status: vi.fn().mockReturnThis(),
      json: vi.fn()
    };

    mockNext = vi.fn((err?: any) => {}) as NextFunction;
    middleware = new OAuthMiddleware(mockOAuthService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('initializeAuth', () => {
    it('should initialize OAuth flow successfully', async () => {
      const state = 'random-state';
      const authUrl = 'https://auth.example.com';
      const provider = 'google';

      mockOAuthService.generateState.mockReturnValue(state);
      mockOAuthService.getAuthorizationUrl.mockResolvedValue(authUrl);

      mockRequest.query = { provider };

      await middleware.initializeAuth(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockOAuthService.generateState).toHaveBeenCalled();
      expect(mockOAuthService.getAuthorizationUrl).toHaveBeenCalledWith(provider, state);
      expect(mockRequest.session).toHaveProperty('oauth_state', state);
      expect(mockResponse.redirect).toHaveBeenCalledWith(authUrl);
    });

    it('should handle unsupported provider', async () => {
      mockRequest.query = { provider: 'unsupported' };

      await middleware.initializeAuth(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(BeliefAuthenticationError));
    });
  });

  describe('handleCallback', () => {
    it('should handle OAuth callback successfully', async () => {
      const code = 'auth-code';
      const state = 'stored-state';
      const tokens = { access_token: 'token', refresh_token: 'refresh' };

      mockRequest.query = { code, state };
      mockRequest.session = { oauth_state: state };
      mockOAuthService.exchangeCodeForTokens.mockResolvedValue(tokens);

      await middleware.handleCallback(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockOAuthService.exchangeCodeForTokens).toHaveBeenCalledWith(code);
      expect(mockResponse.json).toHaveBeenCalledWith(expect.objectContaining(tokens));
    });

    it('should handle invalid callback parameters', async () => {
      mockRequest.query = { error: 'access_denied' };

      await middleware.handleCallback(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(BeliefAuthenticationError));
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      const refreshToken = 'old-refresh-token';
      const newTokens = { access_token: 'new-token', refresh_token: 'new-refresh' };

      mockRequest.session = { refresh_token: refreshToken };
      mockOAuthService.refreshToken.mockResolvedValue(newTokens);

      await middleware.refreshToken(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockOAuthService.refreshToken).toHaveBeenCalledWith(refreshToken);
      expect(mockResponse.json).toHaveBeenCalledWith(newTokens);
    });

    it('should handle invalid session', async () => {
      mockRequest.session = {};

      await middleware.refreshToken(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(BeliefAuthenticationError));
    });
  });

  describe('revokeAccess', () => {
    it('should revoke access successfully', async () => {
      const token = 'access-token';
      mockRequest.session = { access_token: token };

      await middleware.revokeAccess(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockOAuthService.revokeAccess).toHaveBeenCalledWith(token);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
    });

    it('should handle invalid session', async () => {
      mockRequest.session = {};

      await middleware.revokeAccess(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(BeliefAuthenticationError));
    });
  });
}); 