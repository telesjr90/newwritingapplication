import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '@/services/auth/types/user';
import { logger } from '@/services/auth/logging/config';

export const hashPassword = async (password: string): Promise<string> => {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
};

export const comparePasswords = async (
    password: string,
    hash: string
): Promise<boolean> => {
    return await bcrypt.compare(password, hash);
};

export const generateToken = (user: User): string => {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET || 'your-secret-key',
        {
            expiresIn: '24h'
        }
    );
};

export const generateRefreshToken = (user: User): string => {
    return jwt.sign(
        {
            id: user.id,
            tokenVersion: user.tokenVersion
        },
        process.env.REFRESH_TOKEN_SECRET || 'your-refresh-secret',
        {
            expiresIn: '7d'
        }
    );
};

export const verifyRefreshToken = (token: string): any => {
    try {
        return jwt.verify(
            token,
            process.env.REFRESH_TOKEN_SECRET || 'your-refresh-secret'
        );
    } catch (error) {
        logger.error('Refresh token verification failed', { error });
        return null;
    }
};

export const validatePassword = (password: string): boolean => {
    // At least 8 characters
    // At least one uppercase letter
    // At least one lowercase letter
    // At least one number
    // At least one special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
};

export const sanitizeUser = (user: User): Partial<User> => {
    const { password, tokenVersion, ...sanitizedUser } = user;
    return sanitizedUser;
};

export const isTokenExpired = (token: string): boolean => {
    try {
        const decoded = jwt.decode(token) as { exp: number };
        if (!decoded.exp) {return true;}
        
        // Add 5 minute buffer
        return decoded.exp * 1000 < Date.now() + 5 * 60 * 1000;
    } catch (error) {
        logger.error('Token expiration check failed', { error });
        return true;
    }
}; 
