import { Request as ExpressRequest } from 'express';

declare module 'express' {
  export interface Request extends ExpressRequest {
    path: string;
    user?: {
      id: string;
      roles?: string[];
      permissions?: string[];
    };
  }
} 