import { Router } from 'express';
import {
  authenticate,
  rateLimiter,
  cache,
  validate,
  createMiddlewareChain,
  compression,
  cors,
  securityHeaders,
} from '@/services/api/routes/middleware';
import { analysisRoutes } from '@/services/api/routes/analysis';
import { dramaticaRoutes } from '@/services/api/routes/dramatica';
import { userRoutes } from '@/services/api/routes/user';
import { healthRoutes } from '@/services/api/routes/health';

const router = Router();

// Apply global middleware
router.use(cors);
router.use(securityHeaders);
router.use(compression);
router.use(rateLimiter);

// Health check routes (no auth required)
router.use('/health', healthRoutes);

// Protected routes
router.use(
  '/analysis',
  createMiddlewareChain([
    authenticate,
    cache(300), // 5 minutes cache for GET requests
  ]),
  analysisRoutes
);

router.use(
  '/dramatica',
  createMiddlewareChain([
    authenticate,
    cache(300),
  ]),
  dramaticaRoutes
);

router.use(
  '/user',
  createMiddlewareChain([
    authenticate,
    cache(60), // 1 minute cache for GET requests
  ]),
  userRoutes
);

export default router; 
