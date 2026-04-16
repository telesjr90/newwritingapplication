export interface LoginCredentials {
    email: string;
    password: string;
}

export interface AuthResponse {
    success: boolean;
    token?: string;
    user?: {
        id: string;
        email: string;
        [key: string]: any;
    };
}

export interface AuthState {
    isAuthenticated: boolean;
    password: string;
} 