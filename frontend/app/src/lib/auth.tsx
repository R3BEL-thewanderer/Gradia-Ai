/**
 * Gradia Auth Context
 * Provides authentication state and methods to the entire app.
 */

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { authApi, type UserData } from './api';

interface AuthContextType {
    user: UserData | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    googleLogin: (code: string) => Promise<{ success: boolean; error?: string; isNewUser?: boolean }>;
    logout: () => void;
    clearError: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<UserData | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('gradia_token'));
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const isAuthenticated = !!token && !!user;

    // Validate existing token on mount
    useEffect(() => {
        const validateToken = async () => {
            const storedToken = localStorage.getItem('gradia_token');
            if (!storedToken) {
                setIsLoading(false);
                return;
            }

            const result = await authApi.me();
            if (result.success && result.data) {
                // me() returns { user: {...} } — extract the user object
                const userData = (result.data as any).user || result.data;
                setUser(userData);
                setToken(storedToken);
            } else {
                // Token is invalid, clear it
                localStorage.removeItem('gradia_token');
                localStorage.removeItem('gradia_user');
                setToken(null);
                setUser(null);
            }
            setIsLoading(false);
        };

        validateToken();
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        setError(null);
        const result = await authApi.login(email, password);

        if (result.success && result.data) {
            const { token: newToken, user: userData } = result.data;
            localStorage.setItem('gradia_token', newToken);
            localStorage.setItem('gradia_user', JSON.stringify(userData));
            setToken(newToken);
            setUser(userData);
            return { success: true };
        }

        const errorMsg = result.errors
            ? result.errors.map((e) => e.msg).join('. ')
            : result.error || 'Login failed';
        setError(errorMsg);
        return { success: false, error: errorMsg };
    }, []);

    const register = useCallback(async (name: string, email: string, password: string) => {
        setError(null);
        const result = await authApi.register(name, email, password);

        if (result.success && result.data) {
            const { token: newToken, user: userData } = result.data;
            localStorage.setItem('gradia_token', newToken);
            localStorage.setItem('gradia_user', JSON.stringify(userData));
            setToken(newToken);
            setUser(userData);
            return { success: true };
        }

        const errorMsg = result.errors
            ? result.errors.map((e) => e.msg).join('. ')
            : result.error || 'Registration failed';
        setError(errorMsg);
        return { success: false, error: errorMsg };
    }, []);

    const googleLogin = useCallback(async (code: string) => {
        setError(null);
        const result = await authApi.googleAuth(code, '', '', '');

        if (result.success && result.data) {
            const { token: newToken, user: userData, isNewUser } = result.data as any;
            localStorage.setItem('gradia_token', newToken);
            localStorage.setItem('gradia_user', JSON.stringify(userData));
            setToken(newToken);
            setUser(userData);
            return { success: true, isNewUser: !!isNewUser };
        }

        const errorMsg = result.errors
            ? result.errors.map((e) => e.msg).join('. ')
            : result.error || 'Google login failed';
        setError(errorMsg);
        return { success: false, error: errorMsg };
    }, []);

    const logout = useCallback(() => {
        // Fire-and-forget the server-side logout
        authApi.logout().catch(() => { });
        localStorage.removeItem('gradia_token');
        localStorage.removeItem('gradia_user');
        setToken(null);
        setUser(null);
    }, []);

    const clearError = useCallback(() => setError(null), []);

    return (
        <AuthContext.Provider
            value={{ user, token, isAuthenticated, isLoading, error, login, register, googleLogin, logout, clearError }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
