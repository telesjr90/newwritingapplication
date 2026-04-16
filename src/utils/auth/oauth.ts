import { z } from 'zod';
import { BeliefAuthenticationError } from '@/utils/auth/errors/types';
import crypto from 'crypto';

export const OAuthProviderConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  clientId: z.string(),
  clientSecret: z.string(),
  authorizeUrl: z.string().url(),
  tokenUrl: z.string().url(),
  userInfoUrl: z.string().url(),
  scope: z.string(),
  redirectUri: z.string().url(),
});

export type OAuthProviderConfig = z.infer<typeof OAuthProviderConfigSchema>;

export const OAuthTokenResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string().optional(),
  expiresIn: z.number().optional(),
  tokenType: z.string().optional(),
});

export type OAuthTokenResponse = z.infer<typeof OAuthTokenResponseSchema>;

export const OAuthUserInfoSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  picture: z.string().url().optional(),
});

export type OAuthUserInfo = z.infer<typeof OAuthUserInfoSchema>;

export class OAuthService {
  private providers: Map<string, OAuthProviderConfig> = new Map();

  public registerProvider(config: OAuthProviderConfig): void {
    const result = OAuthProviderConfigSchema.safeParse(config);
    if (!result.success) {
      throw new BeliefAuthenticationError('Invalid OAuth provider configuration', {
        details: result.error.format(),
      });
    }
    this.providers.set(config.id, config);
  }

  public getProvider(providerId: string): OAuthProviderConfig {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new BeliefAuthenticationError('OAuth provider not found', {
        details: { providerId },
      });
    }
    return provider;
  }

  public async generateState(): Promise<string> {
    return crypto.randomBytes(32).toString('hex');
  }

  public async getAuthorizationUrl(providerId: string, state: string): Promise<string> {
    const provider = this.getProvider(providerId);
    const params = new URLSearchParams({
      client_id: provider.clientId,
      redirect_uri: provider.redirectUri,
      response_type: 'code',
      scope: provider.scope,
      state,
    });
    return `${provider.authorizeUrl}?${params.toString()}`;
  }

  public async exchangeCodeForTokens(
    providerId: string,
    code: string
  ): Promise<OAuthTokenResponse> {
    const provider = this.getProvider(providerId);
    const response = await fetch(provider.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: provider.clientId,
        client_secret: provider.clientSecret,
        redirect_uri: provider.redirectUri,
        code,
      }),
    });

    if (!response.ok) {
      throw new BeliefAuthenticationError('Failed to exchange code for tokens', {
        details: await response.json(),
      });
    }

    const data = await response.json();
    const result = OAuthTokenResponseSchema.safeParse({
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
      tokenType: data.token_type,
    });

    if (!result.success) {
      throw new BeliefAuthenticationError('Invalid token response', {
        details: result.error.format(),
      });
    }

    return result.data;
  }

  public async getUserInfo(
    providerId: string,
    accessToken: string
  ): Promise<OAuthUserInfo> {
    const provider = this.getProvider(providerId);
    const response = await fetch(provider.userInfoUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new BeliefAuthenticationError('Failed to fetch user info', {
        details: await response.json(),
      });
    }

    const data = await response.json();
    const result = OAuthUserInfoSchema.safeParse(data);

    if (!result.success) {
      throw new BeliefAuthenticationError('Invalid user info response', {
        details: result.error.format(),
      });
    }

    return result.data;
  }

  public async refreshTokens(
    providerId: string,
    refreshToken: string
  ): Promise<OAuthTokenResponse> {
    const provider = this.getProvider(providerId);
    const response = await fetch(provider.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: provider.clientId,
        client_secret: provider.clientSecret,
        refresh_token: refreshToken,
      }),
    });

    if (!response.ok) {
      throw new BeliefAuthenticationError('Failed to refresh tokens', {
        details: await response.json(),
      });
    }

    const data = await response.json();
    const result = OAuthTokenResponseSchema.safeParse({
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
      tokenType: data.token_type,
    });

    if (!result.success) {
      throw new BeliefAuthenticationError('Invalid token response', {
        details: result.error.format(),
      });
    }

    return result.data;
  }

  public async revokeToken(providerId: string, token: string): Promise<void> {
    const provider = this.getProvider(providerId);
    const response = await fetch(provider.tokenUrl.replace('/token', '/revoke'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: provider.clientId,
        client_secret: provider.clientSecret,
        token,
      }),
    });

    if (!response.ok) {
      throw new BeliefAuthenticationError('Failed to revoke token', {
        details: await response.json(),
      });
    }
  }
} 
