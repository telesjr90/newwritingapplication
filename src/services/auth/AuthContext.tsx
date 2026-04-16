import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/services/auth/types/user';
import { UserApi } from '@/services/auth/api/userApi';
import { logger } from '@/services/auth/logging/config';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    error: string | null;
    login: (email: string, password: string) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => Promise<void>;
    updateProfile: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
    children
}) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const token = localStorage.getItem('authToken');
            if (token) {
                const user = await UserApi.getCurrentUser();
                setUser(user);
            }
        } catch (error) {
            logger.error('Auth check failed', { error });
            localStorage.removeItem('authToken');
        } finally {
            setLoading(false);
        }
    };

    const login = async (email: string, password: string) => {
        try {
            setError(null);
            const { user } = await UserApi.login({ email, password });
            setUser(user);
        } catch (error) {
            setError('Login failed. Please check your credentials.');
            throw error;
        }
    };

    const register = async (data: RegisterData) => {
        try {
            setError(null);
            const user = await UserApi.register(data);
            setUser(user);
        } catch (error) {
            setError('Registration failed. Please try again.');
            throw error;
        }
    };

    const logout = async () => {
        try {
            await UserApi.logout();
            setUser(null);
            localStorage.removeItem('authToken');
        } catch (error) {
            logger.error('Logout failed', { error });
        }
    };

    const updateProfile = async (data: Partial<User>) => {
        try {
            setError(null);
            const updatedUser = await UserApi.updateProfile(data);
            setUser(updatedUser);
        } catch (error) {
            setError('Profile update failed. Please try again.');
            throw error;
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                error,
                login,
                register,
                logout,
                updateProfile
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}; 
