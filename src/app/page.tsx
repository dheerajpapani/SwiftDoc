'use client';

import { useEffect } from 'react';
import { useDocumentStore } from '@/store/documentStore';
import { TopicInput } from '@/components/workflow/TopicInput';
import { useAuth } from '@/lib/auth/AuthContext';
import { LogOut } from 'lucide-react';
import Link from 'next/link';

export default function SwiftDocApp() {
    const resetStore = useDocumentStore((state) => state.resetStore);
    const { user, isAuthenticated, logout } = useAuth();

    // Start with a clean slate when landing on the generator root
    useEffect(() => {
        resetStore();
    }, [resetStore]);

    return (
        <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans">
            <header className="px-8 py-4 border-b border-neutral-800 flex items-center justify-between sticky top-0 bg-neutral-950/80 backdrop-blur z-50">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">
                        S
                    </div>
                    <span className="font-semibold text-xl tracking-tight">SwiftDoc</span>
                </div>

                {/* Auth Module (Right) */}
                <div className="flex items-center gap-4">
                    {isAuthenticated ? (
                        <div className="flex items-center gap-4">
                            <Link href="/dashboard" className="flex items-center gap-2 group">
                                <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center border border-white/20 group-hover:border-indigo-400 transition-colors uppercase">
                                    <span className="text-sm font-semibold">{user?.name?.[0] || 'U'}</span>
                                </div>
                                <span className="text-sm font-medium text-neutral-300 group-hover:text-white transition-colors hidden sm:block">
                                    {user?.name || 'Dashboard'}
                                </span>
                            </Link>
                            <button
                                onClick={() => logout()}
                                className="text-neutral-500 hover:text-red-400 transition-colors"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link href="/login" className="text-sm font-medium text-neutral-400 hover:text-white transition-colors">
                                Sign In
                            </Link>
                            <Link href="/signup" className="text-sm font-bold bg-white text-black px-4 py-2 rounded-lg hover:bg-neutral-200 transition-colors">
                                Get Started
                            </Link>
                        </div>
                    )}
                </div>
            </header>

            <div className="flex-1 relative overflow-auto">
                <TopicInput />
            </div>

            {/* Global Legal Footer */}
            <footer className="border-t border-neutral-800 bg-neutral-950 py-6 flex flex-col md:flex-row items-center justify-between px-8 text-xs font-medium text-neutral-500 mt-auto">
                <p>&copy; {new Date().getFullYear()} SwiftDoc. All rights reserved.</p>
                <div className="flex gap-4 mt-2 md:mt-0">
                    <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                    <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                </div>
            </footer>
        </main>
    );
}
