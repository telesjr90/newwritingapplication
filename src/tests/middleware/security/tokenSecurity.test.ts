import { Request, Response, NextFunction } from 'express';
import { TokenSecurity } from '../../../middleware/security/tokenSecurity';
import { monitoring } from '../../../services/monitoring';
import { sign } from 'jsonwebtoken';

jest.mock('../../../services/monitoring');

describe('TokenSecurity', () => {
  let tokenSecurity: TokenSecurity;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;
  const secret = 'test-secret-key';

  beforeEach(() => {
    tokenSecurity = new TokenSecurity({
      secret,
      issuer: 'test-issuer',
      audience: 'test-audience',
      excludePaths: ['/health']
    });

    mockReq = {
      headers: {},
      cookies: {},
      path: '/api/test',
      user: undefined
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      cookie: jest.fn()
    };

    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('validates valid tokens from Authorization header', async () => {
    const token = tokenSecurity.generateToken({
      id: 'user123',
      roles: ['admin'],
      permissions: ['read', 'write']
    });

    mockReq.headers = { authorization: `Bearer ${token}` };

    await tokenSecurity.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
    expect(mockReq.user).toEqual({
      id: 'user123',
      roles: ['admin'],
      permissions: ['read', 'write']
    });
    expect(monitoring.logMetrics).toHaveBeenCalledWith('token_security.valid_token', 1);
  });

  it('validates valid tokens from cookies', async () => {
    const token = tokenSecurity.generateToken({
      id: 'user123',
      roles: ['user']
    });

    mockReq.cookies = { access_token: token };

    await tokenSecurity.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
    expect(mockReq.user).toBeDefined();
  });

  it('rejects invalid tokens', async () => {
    mockReq.headers = { authorization: 'Bearer invalid-token' };

    await tokenSecurity.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).not.toHaveBeenCalled();
    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(monitoring.logMetrics).toHaveBeenCalledWith('token_security.invalid_token', 1);
  });

  it('skips excluded paths', async () => {
    mockReq.path = '/health';

    await tokenSecurity.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
    expect(monitoring.logMetrics).not.toHaveBeenCalled();
  });

  it('refreshes tokens near expiry', async () => {
    // Create a token that expires in 4 minutes
    const token = sign(
      { sub: 'user123', roles: ['user'] },
      secret,
      {
        expiresIn: '4m',
        issuer: 'test-issuer',
        audience: 'test-audience'
      }
    );

    mockReq.headers = { authorization: `Bearer ${token}` };

    await tokenSecurity.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.cookie).toHaveBeenCalledWith(
      'access_token',
      expect.any(String),
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'strict'
      })
    );
  });

  it('generates valid refresh tokens', () => {
    const refreshToken = tokenSecurity.generateRefreshToken('user123');
    
    expect(typeof refreshToken).toBe('string');
    expect(refreshToken.split('.')).toHaveLength(3); // JWT has 3 parts
  });

  it('handles missing tokens', async () => {
    await tokenSecurity.middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'Unauthorized',
        message: 'No token provided'
      })
    );
  });
}); 