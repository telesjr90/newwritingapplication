import { useContext } from 'react';
import { AuthContext } from '@/hooks/contexts/AuthContext';

export interface User {
  id: string;
  email: string;
  role: string;
  permissions: string[];
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 
