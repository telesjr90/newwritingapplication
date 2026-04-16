export interface SessionStore {
    get(sessionId: string): Promise<any>;
    set(sessionId: string, data: any, ttl?: number): Promise<void>;
    delete(sessionId: string): Promise<void>;
}

export interface SessionData {
    userId: string;
    accessToken: string;
    refreshToken?: string;
    expiresAt: number;
} 