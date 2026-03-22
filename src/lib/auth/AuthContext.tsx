'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentUser, fetchUserAttributes, signIn, signOut, signUp, type SignInInput, type SignUpInput } from 'aws-amplify/auth';
import { configureAmplify } from '@/lib/auth/amplifyConfig';

// Initialize Amplify on the client side before Auth loads
configureAmplify();

interface User {
    id: string;
    username: string; // AWS UUID or login string
    name: string; // Real Human Name
    email?: string;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (credentials: SignInInput) => Promise<any>;
    register: (credentials: SignUpInput) => Promise<any>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        try {
            const currentUser = await getCurrentUser();
            const attributes = await fetchUserAttributes();
            setUser({
                id: currentUser.userId,
                username: currentUser.username,
                name: attributes.name || attributes.email?.split('@')[0] || 'User',
                email: attributes.email
            });
        } catch (error) {
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (credentials: SignInInput) => {
        setIsLoading(true);
        try {
            const result = await signIn(credentials);
            if (result.isSignedIn) {
                await checkUser();
            }
            return result;
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (credentials: SignUpInput) => {
        setIsLoading(true);
        try {
            const result = await signUp(credentials);
            return result;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        setIsLoading(true);
        try {
            await signOut();
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
