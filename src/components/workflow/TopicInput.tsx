'use client';

import { useState, useEffect } from 'react';
import { useDocumentStore } from '@/store/documentStore';
import { apiFetch } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, Settings2, Fingerprint, Layers, AlignLeft, FileText, Presentation, Key, Cpu, ShieldCheck, ChevronDown } from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthContext';
import { useRouter } from 'next/navigation';

// Custom Dropdown Component
function CustomDropdown({ label, icon: Icon, value, options, onChange }: {
    label: string,
    icon: any,
    value: string,
    options: string[],
    onChange: (val: string) => void
}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative group">
            <div className="flex items-center gap-3 mb-2 text-neutral-500 group-hover:text-indigo-400 transition-colors">
                <Icon className="w-3.5 h-3.5" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">{label}</h3>
            </div>

            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3.5 flex items-center justify-between group-hover:border-white/20 transition-all active:scale-[0.98]"
            >
                <span className="text-sm font-bold text-white tracking-tight truncate pr-2">
                    {value}
                </span>
                <ChevronDown className={`w-4 h-4 text-neutral-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute top-full left-0 right-0 mt-2 z-50 bg-[#0A0A0A]/95 backdrop-blur-2xl border border-white/10 rounded-2xl p-2 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden"
                        >
                            {options.map((opt) => (
                                <button
                                    key={opt}
                                    onClick={() => {
                                        onChange(opt);
                                        setIsOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${value === opt
                                        ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                                        : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                                        }`}
                                >
                                    {opt}
                                    {value === opt && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                                </button>
                            ))}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

export function TopicInput() {
    const {
        topic, tone, audience, writingStyle, lengthLevel, docType, aiKey, selectedModel,
        setGenesisData, setProjectContext, setStep, setSections, setMarkdownContent
    } = useDocumentStore();

    const [localTopic, setLocalTopic] = useState(topic);
    const [localDocType, setLocalDocType] = useState(docType);
    const [localTone, setLocalTone] = useState(tone);
    const [localAudience, setLocalAudience] = useState(audience);
    const [localWritingStyle, setLocalWritingStyle] = useState(writingStyle);
    const [localLength, setLocalLength] = useState(lengthLevel);

    const [isThinking, setIsThinking] = useState(false);
    const { isAuthenticated, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        const pendingQuery = sessionStorage.getItem('pending_query');
        const pendingDocType = sessionStorage.getItem('pending_doc_type') as 'doc' | 'ppt' | null;
        if (pendingQuery && isAuthenticated && !isLoading) {
            setLocalTopic(pendingQuery);
            if (pendingDocType) setLocalDocType(pendingDocType);
            sessionStorage.removeItem('pending_query');
            sessionStorage.removeItem('pending_doc_type');
            setTimeout(() => {
                const btn = document.getElementById('generate-btn');
                if (btn) btn.click();
            }, 500);
        }
    }, [isAuthenticated, isLoading]);

    const handleGenerateOutline = async () => {
        if (!localTopic.trim()) return;

        if (!isAuthenticated) {
            sessionStorage.setItem('pending_query', localTopic);
            sessionStorage.setItem('pending_doc_type', localDocType);
            router.push('/signup');
            return;
        }

        setIsThinking(true);

        try {
            // 1. Sync store with local state before generating
            setGenesisData(localTopic, localTone, localAudience, localWritingStyle, localLength, localDocType, aiKey, selectedModel);

            // 2. Create Project Shell in DynamoDB
            const projectResponse = await apiFetch('/api/projects', {
                method: 'POST',
                body: JSON.stringify({
                    topic: localTopic,
                    tone: localTone,
                    audience: localAudience,
                    writingStyle: localWritingStyle,
                    lengthLevel: localLength,
                    docType: localDocType,
                    status: 'active'
                })
            });

            // 3. Set Context (tracking ID for auto-save)
            setProjectContext(projectResponse.id, projectResponse.version);

            // 4. Call Real AI Generation Engine
            const aiResponse = await apiFetch('/api/generate', {
                method: 'POST',
                body: JSON.stringify({
                    topic: localTopic,
                    tone: localTone,
                    audience: localAudience,
                    writingStyle: localWritingStyle,
                    docType: localDocType
                })
            });

            // 5. Update Store with Real Content
            setSections(aiResponse.sections);
            setMarkdownContent(aiResponse.genesisMarkdown);

            // 6. Navigate to Project Route
            setTimeout(() => {
                router.push(`/projects/${projectResponse.id}`);
            }, 800);

        } catch (error) {
            console.error('Generation Flow Failed:', error);
            setIsThinking(false);
            alert('Something went wrong during generation. Please try again.');
        }
    };

    return (
        <div className="relative min-h-[100vh] w-full flex flex-col items-center justify-center bg-[#050505] overflow-hidden text-white font-sans py-20">
            {/* Ambient Background Glows */}
            <div className="absolute top-[-10%] left-[-20%] w-[60%] h-[70%] bg-blue-600/20 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[60%] bg-purple-600/20 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />

            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.04] pointer-events-none" />

            <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-6xl z-10 px-6 sm:px-12"
            >
                <div className="text-center space-y-6 mb-12">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-indigo-300 text-sm font-medium tracking-wide mb-2 backdrop-blur-md"
                    >
                        <Sparkles className="w-4 h-4" />
                        Next-Gen Intelligence Engine
                    </motion.div>

                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter bg-gradient-to-br from-white via-white to-neutral-500 text-transparent bg-clip-text leading-[1.1]">
                        What are we building today?
                    </h1>
                </div>

                <div className="flex items-center justify-center gap-4 mb-8">
                    <button
                        onClick={() => setLocalDocType('doc')}
                        className={`px-8 py-4 rounded-2xl font-bold flex items-center gap-3 transition-all border ${localDocType === 'doc'
                            ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.2)]'
                            : 'bg-white/5 text-neutral-400 border-white/10 hover:bg-white/10'
                            }`}
                    >
                        <FileText className="w-5 h-5" />
                        Document
                    </button>
                    <button
                        onClick={() => setLocalDocType('ppt')}
                        className={`px-8 py-4 rounded-2xl font-bold flex items-center gap-3 transition-all border ${localDocType === 'ppt'
                            ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.2)]'
                            : 'bg-white/5 text-neutral-400 border-white/10 hover:bg-white/10'
                            }`}
                    >
                        <Presentation className="w-5 h-5" />
                        Presentation
                    </button>
                </div>

                <div className="relative group mx-auto w-full max-w-4xl mb-12">
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-3xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000 group-hover:duration-200" />
                    <div className="relative flex items-center bg-black/60 backdrop-blur-3xl border border-white/10 rounded-3xl p-2 shadow-2xl transition-all">
                        <div className="pl-6 hidden sm:block text-indigo-400">
                            <Fingerprint className="w-8 h-8 opacity-80" />
                        </div>
                        <input
                            type="text"
                            autoFocus
                            className="flex-1 bg-transparent border-none text-xl md:text-2xl text-white px-6 py-5 font-medium focus:outline-none placeholder:text-neutral-600/80 tracking-tight"
                            placeholder="e.g. AI Integration Strategy for Q3..."
                            value={localTopic}
                            maxLength={500}
                            onChange={(e) => setLocalTopic(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleGenerateOutline()}
                            disabled={isThinking || isLoading}
                        />
                        <div className="mr-4 text-[11px] font-black tracking-widest text-neutral-400 bg-white/10 px-2.5 py-1 rounded-md border border-white/10 hidden sm:block whitespace-nowrap shadow-sm">
                            {localTopic.length} / 500
                        </div>
                        <button
                            id="generate-btn"
                            onClick={handleGenerateOutline}
                            disabled={!localTopic.trim() || isThinking || isLoading}
                            className="bg-white hover:bg-neutral-200 text-black disabled:bg-white/10 disabled:text-neutral-500 px-8 py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-95 whitespace-nowrap shadow-[0_0_30px_rgba(255,255,255,0.2)] disabled:shadow-none"
                        >
                            {isThinking ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                                    Architecting...
                                </>
                            ) : (
                                <>
                                    Generate
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-5xl mx-auto">
                    <CustomDropdown
                        label="Tone of Voice"
                        icon={Fingerprint}
                        value={localTone}
                        options={['Default', 'Professional', 'Casual', 'Academic', 'Visionary']}
                        onChange={setLocalTone}
                    />
                    <CustomDropdown
                        label="Target Audience"
                        icon={Layers}
                        value={localAudience}
                        options={['Default', 'General', 'Technical', 'Executives', 'Academic']}
                        onChange={setLocalAudience}
                    />
                    <CustomDropdown
                        label="Writing Style"
                        icon={Cpu}
                        value={localWritingStyle}
                        options={['Default', 'Brief & Punchy', 'Standard', 'Comprehensive']}
                        onChange={setLocalWritingStyle}
                    />
                    <CustomDropdown
                        label={localDocType === 'doc' ? 'No of Pages' : 'No of Slides'}
                        icon={AlignLeft}
                        value={localLength}
                        options={localDocType === 'doc'
                            ? ['Default', '3', '7', '12', '15+']
                            : ['Default', '5', '10', '20', '30+']
                        }
                        onChange={setLocalLength}
                    />
                </div>

                <div className="mt-16 text-center">
                    <p className="inline-flex items-center gap-2 text-neutral-700 text-[10px] font-black uppercase tracking-widest opacity-50">
                        <ShieldCheck className="w-3 h-3" />
                        SSL Encrypted & AI Native Architecture
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
