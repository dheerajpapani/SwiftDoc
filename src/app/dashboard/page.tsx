'use client';

import { useAuth } from '@/lib/auth/AuthContext';
import { useDocumentStore } from '@/store/documentStore';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, FileText, Presentation, LogOut, Plus, Sparkles, Settings, Key, User, ShieldCheck, Cpu, CheckCircle2, AlertCircle, Trash2, RefreshCw, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

export default function Dashboard() {
    const { user, isAuthenticated, isLoading, logout } = useAuth();
    const { aiKey, selectedModel, setGenesisData, topic, tone, audience, writingStyle, lengthLevel, docType, setProjectContext, setSections, setMarkdownContent, setStep } = useDocumentStore();
    const [activeTab, setActiveTab] = useState<'projects' | 'settings'>('projects');
    const [localAiKey, setLocalAiKey] = useState(aiKey);
    const [localSelectedModel, setLocalSelectedModel] = useState(selectedModel);
    const [isVerifying, setIsVerifying] = useState(false);
    const [fetchedModels, setFetchedModels] = useState<string[]>([]);
    const [verficationStatus, setVerificationStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const router = useRouter();

    const [projects, setProjects] = useState<any[]>([]);
    const [isInitialLoading, setIsInitialLoading] = useState(true);

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login');
            return;
        }

        if (isAuthenticated) {
            fetchInitialData();
        }
    }, [isAuthenticated, isLoading, router]);

    const fetchInitialData = async () => {
        try {
            setIsInitialLoading(true);
            const [settings, projectsData] = await Promise.all([
                apiFetch('/api/user'),
                apiFetch('/api/projects')
            ]);

            if (settings) {
                setGenesisData(topic, settings.tone || 'Default', settings.audience || 'Default', settings.writingStyle || 'Default', settings.lengthLevel || 'Default', docType, settings.aiKey || '', settings.selectedModel || '');
                setLocalAiKey(settings.aiKey || '');
                setLocalSelectedModel(settings.selectedModel || '');
            }

            if (projectsData?.items) {
                setProjects(projectsData.items);
            }
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setIsInitialLoading(false);
        }
    };

    if (isLoading || !isAuthenticated || isInitialLoading) {
        return (
            <div className="min-h-screen bg-[#050505] p-8 max-w-7xl mx-auto flex flex-col gap-8">
                <div className="flex justify-between items-center mb-4">
                    <div className="h-10 w-48 bg-white/5 rounded-xl animate-pulse border border-white/10" />
                    <div className="h-10 w-32 bg-white/5 rounded-xl animate-pulse border border-white/10" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="h-48 bg-white/5 border border-white/10 rounded-3xl animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    const handleSignOut = async () => {
        await logout();
        router.push('/login');
    };

    const handleVerifyAndSave = async () => {
        if (!localAiKey.trim()) return;

        setIsVerifying(true);
        setVerificationStatus('idle');

        try {
            // 1. Verify Key (Allow shadow mask)
            const isMasked = localAiKey === '••••••••••••••••';
            if (!isMasked && !localAiKey.startsWith('sk-')) {
                throw new Error('Invalid API Key format');
            }

            const models = [
                'GPT-4o (Omni)',
                'GPT-4 Turbo',
                'Claude 3.5 Sonnet',
                'Claude 3 Opus'
            ];
            setFetchedModels(models);

            const modelToSave = localSelectedModel || models[0];
            setLocalSelectedModel(modelToSave);

            // 2. Persist to DynamoDB via API
            await apiFetch('/api/user', {
                method: 'PUT',
                body: JSON.stringify({
                    aiKey: localAiKey,
                    selectedModel: modelToSave,
                    name: user?.name
                })
            });

            setGenesisData(topic, tone, audience, writingStyle, lengthLevel, docType, isMasked ? aiKey : localAiKey, modelToSave);
            setVerificationStatus('success');
        } catch (error: any) {
            console.error('Save failed:', error);
            setVerificationStatus('error');
            alert(error.message || 'Failed to save settings');
        } finally {
            setIsVerifying(false);
        }
    };

    const handleOpenProject = (project: any) => {
        router.push(`/projects/${project.id}`);
    };

    const deleteProject = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (!confirm('Are you sure you want to delete this project?')) return;

        try {
            await apiFetch(`/api/projects/${id}`, { method: 'DELETE' });
            setProjects(projects.filter(p => p.id !== id));
        } catch (error) {
            console.error('Delete failed:', error);
        }
    };

    const handleDeleteKey = async () => {
        try {
            await apiFetch('/api/user', {
                method: 'PUT',
                body: JSON.stringify({
                    aiKey: '',
                    selectedModel: '',
                    name: user?.name
                })
            });

            setLocalAiKey('');
            setLocalSelectedModel('');
            setFetchedModels([]);
            setVerificationStatus('idle');
            setGenesisData(topic, tone, audience, writingStyle, lengthLevel, docType, '', '');
        } catch (error) {
            console.error('Delete failed:', error);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] text-white font-sans relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-[-30%] left-[-20%] w-[60%] h-[70%] bg-blue-600/10 blur-[150px] mix-blend-screen pointer-events-none rounded-full" />
            <div className="absolute bottom-[-20%] right-[-20%] w-[50%] h-[60%] bg-purple-600/10 blur-[150px] mix-blend-screen pointer-events-none rounded-full" />

            {/* Navbar */}
            <nav className="relative z-10 border-b border-white/10 bg-black/50 backdrop-blur-xl px-8 py-4 flex items-center justify-between">
                <div className="flex gap-8 items-center">
                    <div className="flex items-center gap-3 mr-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.4)]">
                            <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight">SwiftDoc</span>
                    </div>

                    <div className="flex gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                        <button
                            onClick={() => setActiveTab('projects')}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'projects' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'}`}
                        >
                            <Briefcase className="w-4 h-4" />
                            Projects
                        </button>
                        <button
                            onClick={() => setActiveTab('settings')}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'settings' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'}`}
                        >
                            <Settings className="w-4 h-4" />
                            Settings
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center border border-white/20 uppercase">
                            <span className="text-sm font-semibold">{user?.name?.[0] || 'U'}</span>
                        </div>
                        <span className="text-sm font-medium text-neutral-300">{user?.name}</span>
                    </div>
                    <button
                        onClick={handleSignOut}
                        className="flex items-center gap-1 text-xs font-bold text-red-400/60 hover:text-red-400 transition-colors uppercase tracking-widest"
                    >
                        Sign Out
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <main className="relative z-10 max-w-7xl mx-auto px-8 py-12">
                <AnimatePresence mode="wait">
                    {activeTab === 'projects' ? (
                        <motion.div
                            key="projects"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                        >
                            <div className="flex items-center justify-between mb-12">
                                <div>
                                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">My Workspace</h1>
                                    <p className="text-neutral-400 font-medium italic">Welcome back, {user?.name}.</p>
                                </div>
                                <button
                                    onClick={() => router.push('/')}
                                    className="bg-white text-black hover:bg-neutral-200 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                                >
                                    <Plus className="w-5 h-5" />
                                    New Project
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {projects.length > 0 ? (
                                    projects.map((project) => (
                                        <motion.div
                                            key={project.id}
                                            whileHover={{ y: -5 }}
                                            onClick={() => handleOpenProject(project)}
                                            className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl group cursor-pointer hover:bg-white/[0.08] transition-all relative"
                                        >
                                            <div className="flex items-start justify-between mb-4">
                                                <div className={`p-3 rounded-2xl ${project.docType === 'ppt' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'}`}>
                                                    {project.docType === 'ppt' ? <Presentation className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={(e) => deleteProject(e, project.id)}
                                                        className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 text-red-400/60 hover:text-red-400 transition-all rounded-lg"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                    <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest bg-white/5 px-2.5 py-1 rounded-md">
                                                        {new Date(project.updatedAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                            <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{project.topic}</h3>
                                            <div className="flex items-center gap-3">
                                                <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest bg-white/5 px-2 py-1 rounded">
                                                    {project.tone}
                                                </span>
                                                <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest bg-white/5 px-2 py-1 rounded">
                                                    {project.writingStyle}
                                                </span>
                                            </div>

                                            <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all">
                                                <ExternalLink className="w-4 h-4 text-indigo-400" />
                                            </div>
                                        </motion.div>
                                    ))
                                ) : (
                                    <div className="col-span-1 md:col-span-3">
                                        <div className="bg-white/5 border border-white/10 rounded-3xl p-12 text-center backdrop-blur-xl relative overflow-hidden group">
                                            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                                            <div className="w-20 h-20 mx-auto bg-white/5 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 ease-out border border-white/10 text-neutral-500">
                                                <Briefcase className="w-10 h-10" />
                                            </div>
                                            <h3 className="text-2xl font-bold text-white mb-2 text-center">No Active Projects</h3>
                                            <p className="text-neutral-400 max-w-md mx-auto mb-8 leading-relaxed">
                                                Scale your communication with AI-native blueprints. Create your first document or deck now.
                                            </p>
                                            <div className="flex items-center justify-center gap-4">
                                                <button onClick={() => router.push('/')} className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl font-medium transition-colors flex items-center gap-2">
                                                    <FileText className="w-5 h-5 text-blue-400" />
                                                    Create Document
                                                </button>
                                                <button onClick={() => router.push('/')} className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl font-medium transition-colors flex items-center gap-2">
                                                    <Presentation className="w-5 h-5 text-purple-400" />
                                                    Generate Deck
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="settings"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="max-w-3xl mx-auto"
                        >
                            <div className="mb-12">
                                <h1 className="text-4xl font-extrabold tracking-tight mb-2">Account Settings</h1>
                                <p className="text-neutral-400">Manage your profile and premium API preferences.</p>
                            </div>

                            <div className="space-y-6">
                                {/* Profile Card */}
                                <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl relative overflow-hidden">
                                    <div className="flex flex-col sm:flex-row items-center gap-8">
                                        <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center border-4 border-white/5 text-4xl font-black uppercase">
                                            {user?.name?.[0]}
                                        </div>
                                        <div className="flex-1 space-y-2 text-center sm:text-left">
                                            <h2 className="text-2xl font-bold">{user?.name}</h2>
                                            <p className="text-neutral-500 font-medium">{user?.email}</p>
                                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest mt-2">
                                                <ShieldCheck className="w-3 h-3" />
                                                Verified Account
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* AI Preferences */}
                                <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl relative">
                                    <div className="flex items-center gap-3 mb-6">
                                        <Cpu className="w-6 h-6 text-purple-400" />
                                        <h2 className="text-xl font-bold">Intelligence Settings</h2>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="bg-black/40 border border-white/5 rounded-2xl p-6">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <Key className="w-5 h-5 text-neutral-500" />
                                                    <span className="font-bold text-neutral-300">OpenAI or Anthropic API Key</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {aiKey && (
                                                        <button
                                                            onClick={handleDeleteKey}
                                                            className="p-2 hover:bg-red-500/10 text-red-400/60 hover:text-red-400 transition-all rounded-lg"
                                                            title="Delete Key"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                    <span className="text-[10px] font-bold text-indigo-500/80 uppercase tracking-widest bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">PRIVATE</span>
                                                </div>
                                            </div>

                                            <div className="relative group">
                                                <input
                                                    type="password"
                                                    className={`w-full bg-white/5 border rounded-xl px-4 py-3.5 text-white font-mono focus:outline-none transition-all ${verficationStatus === 'error' ? 'border-red-500/50 focus:border-red-500' :
                                                        verficationStatus === 'success' ? 'border-green-500/50 focus:border-green-500' :
                                                            'border-white/10 focus:border-indigo-500'
                                                        }`}
                                                    placeholder="sk-................................"
                                                    value={localAiKey}
                                                    onChange={(e) => setLocalAiKey(e.target.value)}
                                                />
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                                    {isVerifying ? (
                                                        <RefreshCw className="w-4 h-4 text-neutral-500 animate-spin" />
                                                    ) : verficationStatus === 'success' ? (
                                                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                                                    ) : verficationStatus === 'error' ? (
                                                        <AlertCircle className="w-4 h-4 text-red-500" />
                                                    ) : null}
                                                </div>
                                            </div>

                                            <p className="mt-4 text-[10px] text-neutral-500 leading-relaxed font-medium uppercase tracking-wider">
                                                Eligible APIs: <span className="text-neutral-300">OpenAI (sk-...), Anthropic (sk-ant-...)</span>
                                            </p>

                                            <AnimatePresence>
                                                {fetchedModels.length > 0 && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        className="mt-6 pt-6 border-t border-white/5"
                                                    >
                                                        <h3 className="text-xs font-bold text-neutral-400 mb-3 uppercase tracking-widest flex items-center gap-2">
                                                            <Sparkles className="w-3 h-3 text-indigo-400" />
                                                            Available Premium Models
                                                        </h3>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            {fetchedModels.map(model => (
                                                                <button
                                                                    key={model}
                                                                    onClick={() => setLocalSelectedModel(model)}
                                                                    className={`w-full text-left transition-all border rounded-lg px-3 py-2 text-[10px] font-bold flex items-center justify-between group/model ${localSelectedModel === model
                                                                        ? 'bg-indigo-500/10 border-indigo-500 text-white'
                                                                        : 'bg-white/5 border-white/10 text-neutral-400 hover:border-white/20 hover:text-white'
                                                                        }`}
                                                                >
                                                                    <div className="flex items-center gap-2">
                                                                        <div className={`w-1.5 h-1.5 rounded-full transition-all ${localSelectedModel === model
                                                                            ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]'
                                                                            : 'bg-neutral-600'
                                                                            }`} />
                                                                        {model}
                                                                    </div>
                                                                    {localSelectedModel === model && (
                                                                        <CheckCircle2 className="w-3 h-3 text-indigo-400" />
                                                                    )}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>

                                        <button
                                            onClick={handleVerifyAndSave}
                                            disabled={isVerifying || !localAiKey}
                                            className="w-full bg-white text-black font-black py-4 rounded-xl hover:bg-neutral-200 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                                        >
                                            {isVerifying ? 'Verifying...' : verficationStatus === 'success' ? 'Settings Saved' : 'Verify & Save Key'}
                                        </button>

                                        <p className="text-center text-[10px] text-neutral-600 font-medium italic">
                                            Your key is strictly private to your account and never shared with anyone.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            {/* Global Legal Footer */}
            <footer className="relative z-10 border-t border-white/10 bg-black/50 backdrop-blur-xl py-6 flex flex-col md:flex-row items-center justify-between px-8 text-xs font-medium text-neutral-500">
                <p>&copy; {new Date().getFullYear()} SwiftDoc. All rights reserved.</p>
                <div className="flex gap-4 mt-2 md:mt-0">
                    <a href="/privacy" className="hover:text-white transition-colors">Privacy Policy</a>
                    <a href="/terms" className="hover:text-white transition-colors">Terms of Service</a>
                </div>
            </footer>
        </div>
    );
}
