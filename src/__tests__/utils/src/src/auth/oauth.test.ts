import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { OAuthService } from '../../../utils/auth/oauth';
import { BeliefAuthenticationError } from '../../../errors/types';

describe('OAuth Service', () => {
  let oauthService: OAuthService;

  beforeEach(() => {
    oauthService = new OAuthService();
    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Provider Management', () => {
    it('should register a valid provider configuration', () => {
      const providerConfig = {
        id: 'google',
        name: 'Google',
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret',
        authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
        scope: 'openid profile email',
        redirectUri: 'http://localhost:3000/callback'
      };

      oauthService.registerProvider(providerConfig);
      expect(oauthService.getProvider('google')).toEqual(providerConfig);
    });

    it('should throw error for invalid provider configuration', () => {
      const invalidConfig = {
        id: 'google',
        clientId: 'test-client-id'
      };

      expect(() => oauthService.registerProvider(invalidConfig as any))
        .toThrow(BeliefAuthenticationError);
    });

    it('should throw error for non-existent provider', () => {
      expect(() => oauthService.getProvider('non-existent'))
        .toThrow(BeliefAuthenticationError);
    });
  });

  describe('Authorization URL Generation', () => {
    it('should generate valid authorization URL', async () => {
      const providerConfig = {
        id: 'google',
        name: 'Google',
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret',
        authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
        scope: 'openid profile email',
        redirectUri: 'http://localhost:3000/callback'
      };

      oauthService.registerProvider(providerConfig);
      const state = await oauthService.generateState();
      const url = await oauthService.getAuthorizationUrl('google', state);

      expect(url).toContain(providerConfig.authorizeUrl);
      expect(url).toContain(providerConfig.clientId);
      expect(url).toContain(`redirect_uri=${encodeURIComponent(providerConfig.redirectUri)}`);
      expect(url).toContain(`scope=${encodeURIComponent(providerConfig.scope)}`);
      expect(url).toContain(`state=${state}`);
    });

    it('should throw error for invalid provider ID', async () => {
      await expect(oauthService.getAuthorizationUrl('invalid', 'state'))
        .rejects.toThrow(BeliefAuthenticationError);
    });
  });

  describe('Code Exchange', () => {
    it('should exchange code for tokens successfully', async () => {
      const providerConfig = {
        id: 'google',
        name: 'Google',
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret',
        authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
        scope: 'openid profile email',
        redirectUri: 'http://localhost:3000/callback'
      };

      const mockTokenResponse = {
        access_token: 'test-access-token',
        refresh_token: 'test-refresh-token',
        expires_in: 3600,
        token_type: 'Bearer'
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockTokenResponse)
      });

      oauthService.registerProvider(providerConfig);
      const tokens = await oauthService.exchangeCodeForTokens('google', 'test-code');

      expect(tokens).toEqual({
        accessToken: mockTokenResponse.access_token,
        refreshToken: mockTokenResponse.refresh_token,
        expiresIn: mockTokenResponse.expires_in,
        tokenType: mockTokenResponse.token_type
      });

      expect(global.fetch).toHaveBeenCalledWith(
        providerConfig.tokenUrl,
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        })
      );
    });

    it('should throw error for failed code exchange', async () => {
      const providerConfig = {
        id: 'google',
        name: 'Google',
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret',
        authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
        scope: 'openid profile email',
        redirectUri: 'http://localhost:3000/callback'
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ error: 'invalid_grant' })
      });

      oauthService.registerProvider(providerConfig);
      await expect(oauthService.exchangeCodeForTokens('google', 'invalid-code'))
        .rejects.toThrow(BeliefAuthenticationError);
    });
  });

  describe('User Info Fetching', () => {
    it('should fetch user info successfully', async () => {
      const providerConfig = {
        id: 'google',
        name: 'Google',
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret',
        authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
        scope: 'openid profile email',
        redirectUri: 'http://localhost:3000/callback'
      };

      const mockUserInfo = {
        id: '123',
        email: 'test@example.com',
        name: 'Test User',
        picture: 'https://example.com/avatar.jpg'
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockUserInfo)
      });

      oauthService.registerProvider(providerConfig);
      const userInfo = await oauthService.getUserInfo('google', 'test-access-token');

      expect(userInfo).toEqual(mockUserInfo);
      expect(global.fetch).toHaveBeenCalledWith(
        providerConfig.userInfoUrl,
        expect.objectContaining({
          headers: {
            Authorization: 'Bearer test-access-token'
          }
        })
      );
    });

    it('should throw error for failed user info fetch', async () => {
      const providerConfig = {
        id: 'google',
        name: 'Google',
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret',
        authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
        scope: 'openid profile email',
        redirectUri: 'http://localhost:3000/callback'
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ error: 'invalid_token' })
      });

      oauthService.registerProvider(providerConfig);
      await expect(oauthService.getUserInfo('google', 'invalid-token'))
        .rejects.toThrow(BeliefAuthenticationError);
    });
  });

  describe('Token Refresh', () => {
    it('should refresh tokens successfully', async () => {
      const providerConfig = {
        id: 'google',
        name: 'Google',
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret',
        authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
        scope: 'openid profile email',
        redirectUri: 'http://localhost:3000/callback'
      };

      const mockTokenResponse = {
        access_token: 'new-access-token',
        refresh_token: 'new-refresh-token',
        expires_in: 3600,
        token_type: 'Bearer'
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockTokenResponse)
      });

      oauthService.registerProvider(providerConfig);
      const tokens = await oauthService.refreshTokens('google', 'test-refresh-token');

      expect(tokens).toEqual({
        accessToken: mockTokenResponse.access_token,
        refreshToken: mockTokenResponse.refresh_token,
        expiresIn: mockTokenResponse.expires_in,
        tokenType: mockTokenResponse.token_type
      });

      expect(global.fetch).toHaveBeenCalledWith(
        providerConfig.tokenUrl,
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        })
      );
    });

    it('should throw error for failed token refresh', async () => {
      const providerConfig = {
        id: 'google',
        name: 'Google',
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret',
        authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
        scope: 'openid profile email',
        redirectUri: 'http://localhost:3000/callback'
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ error: 'invalid_grant' })
      });

      oauthService.registerProvider(providerConfig);
      await expect(oauthService.refreshTokens('google', 'invalid-refresh-token'))
        .rejects.toThrow(BeliefAuthenticationError);
    });
  });

  describe('Token Revocation', () => {
    it('should revoke token successfully', async () => {
      const providerConfig = {
        id: 'google',
        name: 'Google',
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret',
        authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
        scope: 'openid profile email',
        redirectUri: 'http://localhost:3000/callback'
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({})
      });

      oauthService.registerProvider(providerConfig);
      await oauthService.revokeToken('google', 'test-token');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/revoke'),
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        })
      );
    });

    it('should throw error for failed token revocation', async () => {
      const providerConfig = {
        id: 'google',
        name: 'Google',
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret',
        authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
        scope: 'openid profile email',
        redirectUri: 'http://localhost:3000/callback'
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ error: 'invalid_token' })
      });

      oauthService.registerProvider(providerConfig);
      await expect(oauthService.revokeToken('google', 'invalid-token'))
        .rejects.toThrow(BeliefAuthenticationError);
    });
  });
}); 