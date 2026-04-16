import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserApi } from '@/services/auth/api/userApi';
import { logger } from '@/services/auth/logging/config';

interface AuthRequest extends Request {
    user?: any;
}

export const authMiddleware = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const token = extractToken(req);
        if (!token) {
            return res.status(401).json({
                message: 'Authentication required'
            });
        }

        const decoded = verifyToken(token);
        if (!decoded) {
            return res.status(401).json({
                message: 'Invalid token'
            });
        }

        const user = await UserApi.getCurrentUser();
        if (!user) {
            return res.status(401).json({
                message: 'User not found'
            });
        }

        req.user = user;
        next();
    } catch (error) {
        logger.error('Auth middleware error', { error });
        return res.status(401).json({
            message: 'Authentication failed'
        });
    }
};

export const roleMiddleware = (roles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({
                message: 'Authentication required'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Insufficient permissions'
            });
        }

        next();
    };
};

const extractToken = (req: Request): string | null => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        return null;
    }

    return authHeader.split(' ')[1];
};

const verifyToken = (token: string): any => {
    try {
        return jwt.verify(
            token,
            process.env.JWT_SECRET || 'your-secret-key'
        );
    } catch (error) {
        logger.error('Token verification failed', { error });
        return null;
    }
}; 
