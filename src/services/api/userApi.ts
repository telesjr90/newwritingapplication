import { apiClient } from '@/services/api/client';
import { User, LoginCredentials, RegisterData } from '@/services/api/types/user';

export class UserApi {
    static async login(
        credentials: LoginCredentials
    ): Promise<{ token: string; user: User }> {
        const response = await apiClient.post<{ token: string; user: User }>(
            '/auth/login',
            credentials
        );

        // Store token
        localStorage.setItem('authToken', response.token);

        return response;
    }

    static async register(data: RegisterData): Promise<User> {
        return await apiClient.post<User>('/auth/register', data);
    }

    static async getCurrentUser(): Promise<User> {
        return await apiClient.get<User>('/auth/me');
    }

    static async updateProfile(data: Partial<User>): Promise<User> {
        return await apiClient.put<User>('/auth/profile', data);
    }

    static async logout(): Promise<void> {
        await apiClient.post('/auth/logout');
        localStorage.removeItem('authToken');
    }

    static async requestPasswordReset(email: string): Promise<void> {
        await apiClient.post('/auth/password-reset', { email });
    }

    static async resetPassword(
        token: string,
        password: string
    ): Promise<void> {
        await apiClient.post('/auth/password-reset/confirm', {
            token,
            password
        });
    }
} 
