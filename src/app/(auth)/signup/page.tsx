'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, Lock, Mail, User, ShieldCheck, Key, Cpu } from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthContext';
import { useDocumentStore } from '@/store/documentStore';
import { confirmSignUp } from 'aws-amplify/auth';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
    const { register } = useAuth();
    const { aiKey, setGenesisData, topic, tone, audience, writingStyle, lengthLevel, docType, selectedModel } = useDocumentStore();
    const router = useRouter();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Flow State
    const [isConfirming, setIsConfirming] = useState(false);
    const [isKeyPhase, setIsKeyPhase] = useState(false);
    const [localAiKey, setLocalAiKey] = useState('');
    const [verificationCode, setVerificationCode] = useState('');

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const { nextStep } = await register({
                username: email,
                password,
                options: {
                    userAttributes: {
                        email,
                        name,
                    }
                }
            });

            if (nextStep.signUpStep === 'CONFIRM_SIGN_UP') {
                setIsConfirming(true);
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred during signup');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerification = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            await confirmSignUp({
                username: email,
                confirmationCode: verificationCode
            });
            // Show setup phase instead of immediate redirect
            setIsConfirming(false);
            setIsKeyPhase(true);
        } catch (err: any) {
            setError(err.message || 'Invalid verification code');
        } finally {
            setIsLoading(false);
        }
    };

    const handleFinish = () => {
        if (localAiKey) {
            setGenesisData(topic, tone, audience, writingStyle, lengthLevel, docType, localAiKey, selectedModel || '');
        }
        router.push('/login?verified=true');
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#050505] relative overflow-hidden font-sans">
            {/* Ambient Background Glows */}
            <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[60%] bg-purple-600/20 blur-[150px] mix-blend-screen pointer-events-none rounded-full" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[50%] bg-blue-600/20 blur-[150px] mix-blend-screen pointer-events-none rounded-full" />
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-full max-w-md px-6"
            >
                <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000" />

                    <div className="relative bg-black/60 backdrop-blur-3xl border border-white/10 p-10 rounded-3xl shadow-2xl overflow-hidden min-h-[500px] flex flex-col justify-center">
                        {/* Shimmer Effect */}
                        <div className="absolute top-0 right-0 w-1/3 h-full mix-blend-overlay opacity-30 bg-gradient-to-bl from-white/20 to-transparent pointer-events-none" />

                        <AnimatePresence mode="wait">
                            {!isConfirming && !isKeyPhase ? (
                                <motion.div key="signup" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                                    <div className="flex flex-col items-center mb-8">
                                        <div className="w-14 h-14 bg-gradient-to-tr from-purple-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(168,85,247,0.5)] mb-6">
                                            <Sparkles className="w-7 h-7 text-white" />
                                        </div>
                                        <h1 className="text-3xl font-extrabold text-white tracking-tight text-center">
                                            Join SwiftDoc
                                        </h1>
                                        <p className="text-neutral-400 mt-2 text-center text-sm font-medium">
                                            Create your premier document workspace.
                                        </p>
                                    </div>

                                    {error && (
                                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-200 text-sm text-center">
                                            {error}
                                        </div>
                                    )}

                                    <form onSubmit={handleSignup} className="space-y-4">
                                        <div className="space-y-4">
                                            <div className="relative group/input">
                                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500 group-focus-within/input:text-purple-400 transition-colors">
                                                    <User className="w-5 h-5" />
                                                </div>
                                                <input
                                                    type="text"
                                                    required
                                                    autoComplete="name"
                                                    value={name}
                                                    onChange={(e) => setName(e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-neutral-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all font-medium"
                                                    placeholder="First Name"
                                                />
                                            </div>

                                            <div className="relative group/input">
                                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500 group-focus-within/input:text-purple-400 transition-colors">
                                                    <Mail className="w-5 h-5" />
                                                </div>
                                                <input
                                                    type="email"
                                                    required
                                                    autoComplete="username"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-neutral-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all font-medium"
                                                    placeholder="name@company.com"
                                                />
                                            </div>

                                            <div className="relative group/input">
                                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500 group-focus-within/input:text-purple-400 transition-colors">
                                                    <Lock className="w-5 h-5" />
                                                </div>
                                                <input
                                                    type="password"
                                                    required
                                                    autoComplete="new-password"
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-neutral-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all font-medium"
                                                    placeholder="Create a strong password"
                                                />
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className="group relative w-full bg-white text-black hover:bg-neutral-200 disabled:bg-white/50 px-6 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-[0_0_20px_rgba(255,255,255,0.1)] mt-6"
                                        >
                                            {isLoading ? (
                                                <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                                            ) : (
                                                <>
                                                    Create Account
                                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                                </>
                                            )}
                                        </button>
                                    </form>

                                    <p className="mt-8 text-center text-sm text-neutral-500 font-medium">
                                        Already have an account?{' '}
                                        <a href="/login" className="text-white hover:text-purple-300 transition-colors font-semibold">
                                            Sign In
                                        </a>
                                    </p>
                                </motion.div>
                            ) : isConfirming ? (
                                <motion.div key="verify" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                    <div className="flex flex-col items-center mb-8">
                                        <div className="w-14 h-14 bg-gradient-to-tr from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.5)] mb-6">
                                            <ShieldCheck className="w-7 h-7 text-white" />
                                        </div>
                                        <h1 className="text-3xl font-extrabold text-white tracking-tight text-center">
                                            Verify Email
                                        </h1>
                                        <p className="text-neutral-400 mt-2 text-center text-sm font-medium">
                                            We sent a code to <span className="text-white">{email}</span>
                                        </p>
                                    </div>

                                    {error && (
                                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-200 text-sm text-center">
                                            {error}
                                        </div>
                                    )}

                                    <form onSubmit={handleVerification} className="space-y-4">
                                        <div className="relative group/input">
                                            <input
                                                type="text"
                                                required
                                                autoComplete="one-time-code"
                                                value={verificationCode}
                                                onChange={(e) => setVerificationCode(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 text-center tracking-[0.5em] text-2xl text-white placeholder:text-neutral-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all font-medium"
                                                placeholder="••••••"
                                                maxLength={6}
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isLoading || verificationCode.length < 6}
                                            className="group relative w-full bg-emerald-500 text-white hover:bg-emerald-400 disabled:bg-emerald-500/50 px-6 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-[0_0_20px_rgba(16,185,129,0.3)] mt-6"
                                        >
                                            {isLoading ? (
                                                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                            ) : (
                                                'Complete Verification'
                                            )}
                                        </button>
                                    </form>
                                </motion.div>
                            ) : (
                                <motion.div key="key-setup" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center">
                                    <div className="w-14 h-14 bg-gradient-to-tr from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(168,85,247,0.5)] mb-6">
                                        <Key className="w-7 h-7 text-white" />
                                    </div>
                                    <h1 className="text-3xl font-black text-white text-center mb-2 leading-tight">Secret API Key</h1>
                                    <p className="text-center text-neutral-400 text-sm mb-8 leading-relaxed px-4">
                                        SwiftDoc is free, but adding your own key unlocks ultra-high-performance models.
                                        <span className="block mt-2 text-indigo-400 italic">This key is strictly private to your account and never shared.</span>
                                    </p>

                                    <div className="w-full space-y-4">
                                        <div className="relative">
                                            <input
                                                type="password"
                                                placeholder="sk-..."
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 text-white font-mono placeholder:text-neutral-700 focus:outline-none focus:border-indigo-500/50"
                                                value={localAiKey}
                                                onChange={(e) => setLocalAiKey(e.target.value)}
                                            />
                                        </div>
                                        <button
                                            onClick={handleFinish}
                                            className="w-full bg-white text-black font-extrabold py-4 rounded-xl hover:bg-neutral-200 transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] active:scale-95"
                                        >
                                            {localAiKey ? 'Save & Start' : 'Skip for Now'}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
