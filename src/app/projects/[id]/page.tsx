'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/AuthContext';
import { useDocumentStore } from '@/store/documentStore';
import { db } from '@/lib/local-db';
import { apiFetch } from '@/lib/api';
import { CreationFlow } from '@/components/workflow/CreationFlow';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const resolvedParams = use(params);
    const projectId = resolvedParams.id;
    const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();

    const {
        currentProjectId, setProjectContext, setGenesisData,
        setSections, setMarkdownContent, setStep, currentStep
    } = useDocumentStore();

    const [isProjectLoading, setIsProjectLoading] = useState(true);

    useEffect(() => {
        if (!isAuthLoading && !isAuthenticated) {
            router.push('/login');
            return;
        }

        if (isAuthenticated && projectId) {
            loadProject(projectId);
        }
    }, [isAuthenticated, isAuthLoading, projectId, router]);

    const loadProject = async (id: string) => {
        setIsProjectLoading(true);
        try {
            // 1. Check Local Dexie First
            let localData = null;
            try {
                localData = await db.localProjects.get(id);
            } catch (dexieErr) {
                console.warn('Initial Dexie Load failed:', dexieErr);
            }

            // 2. Fetch from Cloud always to get the genesis context (tone, docType, etc.)
            let cloudData = null;
            try {
                cloudData = await apiFetch(`/api/projects/${id}`);
            } catch (err) {
                console.error('Cloud load failed, relying on local data if available', err);
                if (!localData) {
                    alert('Project not found or you lack permission to view it.');
                    router.push('/dashboard');
                    return;
                }
            }

            // 3. Hydrate Store
            if (cloudData || localData) {
                const combinedData = cloudData || localData;
                const cloudUpdated = cloudData?.updatedAt ? new Date(cloudData.updatedAt).getTime() : 0;
                const localUpdated = localData?.updatedAt ? localData.updatedAt : 0;

                // If local data exists and is dirty OR is strictly newer than cloud data
                const useLocal = !!localData && (localData.isDirty || localUpdated > cloudUpdated);

                // Use existing user AI preferences if loading new project state
                const currentAiKey = useDocumentStore.getState().aiKey;
                const currentModel = useDocumentStore.getState().selectedModel;

                // Sync genesis context
                setGenesisData(
                    combinedData.topic || combinedData.title || '',
                    cloudData?.tone || 'Default',
                    cloudData?.audience || 'Default',
                    cloudData?.writingStyle || 'Default',
                    cloudData?.lengthLevel || 'Default',
                    cloudData?.docType || 'doc',
                    currentAiKey,
                    currentModel
                );

                setProjectContext(id, cloudData?.version || 1);

                const finalSections = useLocal && localData ? localData.sections : (cloudData?.sections || []);
                const finalMarkdown = useLocal && localData ? localData.markdown : (cloudData?.markdown || '');

                setSections(finalSections || []);
                setMarkdownContent(finalMarkdown || '');

                // Contextual Resumption: Determine step to resume if currently on 'genesis'
                if (useDocumentStore.getState().currentStep === 'genesis') {
                    if (finalMarkdown && finalMarkdown.length > 50) {
                        setStep('editor');
                    } else if (finalSections && finalSections.length > 0) {
                        setStep('outline');
                    } else {
                        setStep('outline'); // Default to outline if nothing generated yet
                    }
                }
            }
        } catch (error) {
            console.error('Failed to load project:', error);
            router.push('/dashboard');
        } finally {
            setIsProjectLoading(false);
        }
    };

    if (isAuthLoading || isProjectLoading) {
        return (
            <div className="min-h-screen bg-[#050505] flex flex-col">
                <header className="px-8 py-3 border-b border-white/5 flex items-center justify-between bg-black/50">
                    <div className="h-8 w-64 bg-white/5 rounded-lg animate-pulse border border-white/10" />
                    <div className="h-8 w-24 bg-white/5 rounded-lg animate-pulse border border-white/10" />
                </header>
                <div className="flex-1 flex gap-6 p-8">
                    <div className="w-1/4 h-full bg-white/5 rounded-3xl animate-pulse border border-white/10" />
                    <div className="flex-1 h-full bg-white/5 rounded-3xl animate-pulse border border-white/10" />
                </div>
            </div>
        );
    }

    return (
        <main className="h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans overflow-hidden">
            {/* Workspace Header strictly matching the aesthetic */}
            <header className="px-8 py-3 border-b border-white/5 flex items-center justify-between bg-black/50 backdrop-blur-xl z-50 shrink-0 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
                <div className="flex items-center gap-6">
                    <Link href="/dashboard" className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all group">
                        <ArrowLeft className="w-4 h-4 text-neutral-400 group-hover:text-white transition-colors" />
                    </Link>

                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                            <Sparkles className="w-4 h-4 text-indigo-400" />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-semibold text-sm tracking-tight leading-tight line-clamp-1 max-w-[300px]">
                                {useDocumentStore.getState().topic || 'Untitled Document'}
                            </span>
                            <span className="text-[10px] font-medium text-neutral-500 uppercase tracking-widest">
                                Project Workspace
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="text-[10px] font-bold tracking-widest uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1.5 rounded-full flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                        Sync Active
                    </div>
                    <Link href="/dashboard" className="flex items-center gap-2 group ml-2">
                        <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center border border-white/20 group-hover:border-white/40 transition-colors uppercase">
                            <span className="text-sm font-semibold">{user?.name?.[0] || 'U'}</span>
                        </div>
                    </Link>
                </div>
            </header>

            {/* Main Workflow Area */}
            <div className="flex-1 relative bg-[#050505]">
                <CreationFlow />
            </div>
        </main>
    );
}
