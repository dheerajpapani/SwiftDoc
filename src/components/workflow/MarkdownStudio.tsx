'use client';

import React, { useState, useEffect } from 'react';
import { useDocumentStore } from '@/store/documentStore';
import { useAutoSave } from '@/hooks/useAutoSave';
import { apiFetch } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { marked } from 'marked';
import { FileText, MonitorPlay, Sparkles, Download, Wand2, Maximize2 } from 'lucide-react';
import { MarkdownEngine } from '@/core/markdown-engine';
import { LayoutRenderer } from './LayoutRenderer';

export const MarkdownStudio = React.memo(function MarkdownStudioRaw() {
    const { sections, topic, tone, markdownContent, setMarkdownContent, setStep, currentProjectId } = useDocumentStore();
    const [htmlPreview, setHtmlPreview] = useState('');
    const [isGenerating, setIsGenerating] = useState(!markdownContent);
    const [viewMode, setViewMode] = useState<'document' | 'presentation'>('document');
    const [currentSlide, setCurrentSlide] = useState(0);

    // Auto-save content to DynamoDB
    useAutoSave(markdownContent, 'markdown');

    // Initial Loading State (handled by TopicInput generation)
    useEffect(() => {
        if (markdownContent) {
            setIsGenerating(false);
        }
    }, [markdownContent]);

    // Sync Preview
    useEffect(() => {
        if (markdownContent) {
            const parseMarkdown = async () => {
                const html = await marked.parse(markdownContent);
                setHtmlPreview(html);
            };
            parseMarkdown();
        }
    }, [markdownContent]);

    const handleRefine = async (action: 'expand' | 'summarize') => {
        setIsGenerating(true);
        try {
            const response = await apiFetch('/api/generate', {
                method: 'POST',
                body: JSON.stringify({
                    topic: `Apply ${action} to the following content: \n\n ${markdownContent}`,
                    tone,
                    docType: 'doc' // Default to doc for refinement
                })
            });

            setMarkdownContent(response.genesisMarkdown);
        } catch (error) {
            console.error('Refine failed:', error);
            alert('Refinement failed. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };

    const insertCommand = (commandTag: string) => {
        handleRefine(commandTag as 'expand' | 'summarize');
    };

    const handleToneRewrite = async (targetTone: string) => {
        setIsGenerating(true);
        try {
            const response = await apiFetch('/api/generate', {
                method: 'POST',
                body: JSON.stringify({
                    action: 'rewrite_tone',
                    targetTone,
                    contentToRewrite: markdownContent,
                    docType: 'doc'
                })
            });

            if (response.rewrittenContent) {
                setMarkdownContent(response.rewrittenContent);
            }
        } catch (error) {
            console.error('Tone rewrite failed:', error);
            alert('Tone adjustment failed. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-[#0a0a0a]">
            {/* Premium Glassmorphic Toolbar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-black/40 backdrop-blur-xl z-20">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-white">
                        <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                            <Sparkles className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-semibold tracking-wide">Studio<span className="text-white/40 font-normal"> / {topic || 'Untitled'}</span></span>
                    </div>

                    <div className="h-6 w-px bg-white/10 mx-2" />

                    {/* View Mode Toggle */}
                    <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/5 shadow-inner">
                        <button
                            onClick={() => setViewMode('document')}
                            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 ${viewMode === 'document' ? 'bg-white shadow-sm text-black' : 'text-neutral-400 hover:text-white'}`}
                        >
                            <FileText className="w-4 h-4" />
                            Document
                        </button>
                        <button
                            onClick={() => setViewMode('presentation')}
                            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 ${viewMode === 'presentation' ? 'bg-white shadow-sm text-black' : 'text-neutral-400 hover:text-white'}`}
                        >
                            <MonitorPlay className="w-4 h-4" />
                            Presentation
                        </button>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">

                    <button
                        onClick={() => setStep('export')}
                        className="group relative px-6 py-2 bg-white text-black rounded-lg font-semibold flex items-center gap-2 overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <span className="relative z-10 flex items-center gap-2">
                            Finalize & Export
                            <Download className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-indigo-100 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                </div>
            </div>

            {/* AI Refinement Sub-Toolbar */}
            <div className="flex items-center gap-6 px-6 py-2 bg-[#0d0d0d] border-b border-white/5 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-neutral-500 font-bold">
                    <Sparkles className="w-3 h-3 text-indigo-500" />
                    AI Refinements
                </div>

                <div className="h-4 w-px bg-white/10" />

                <div className="flex items-center gap-3">
                    <button onClick={() => insertCommand('expand')} className="text-xs font-mono bg-white/5 border border-white/10 text-neutral-300 px-3 py-1.5 rounded-lg hover:bg-white/10 hover:border-white/20 transition-all flex items-center gap-1.5 backdrop-blur-md">
                        <Wand2 className="w-3 h-3 text-indigo-400" /> expand
                    </button>
                    <button onClick={() => insertCommand('summarize')} className="text-xs font-mono bg-white/5 border border-white/10 text-neutral-300 px-3 py-1.5 rounded-lg hover:bg-white/10 hover:border-white/20 transition-all flex items-center gap-1.5 backdrop-blur-md">
                        <Wand2 className="w-3 h-3 text-fuchsia-400" /> summarize
                    </button>
                </div>

                <div className="h-4 w-px bg-white/10" />

                <div className="flex items-center gap-3 pr-6">
                    <span className="text-xs text-neutral-400 font-medium">Tone Transfer:</span>
                    <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
                        {['Formal', 'Casual', 'Persuasive', 'Technical'].map((t) => (
                            <button
                                key={t}
                                onClick={() => handleToneRewrite(t)}
                                className="px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-tighter hover:bg-white/10 text-neutral-400 hover:text-white transition-all disabled:opacity-50"
                                disabled={isGenerating}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden relative">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-black to-black -z-10" />

                {/* Editor Pane */}
                <div className="w-1/2 flex flex-col relative group border-r border-white/5 bg-black/20 backdrop-blur-sm z-10">
                    <div className="absolute top-4 right-6 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-white/10 backdrop-blur-xl px-4 py-1.5 rounded-full text-xs text-indigo-300 border border-indigo-500/30 flex items-center gap-2 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
                        <Sparkles className="w-3 h-3 animate-pulse" />
                        Type '/' to invoke AI
                    </div>

                    <textarea
                        value={isGenerating ? 'AI is composing your masterpiece...' : markdownContent}
                        onChange={(e) => setMarkdownContent(e.target.value)}
                        disabled={isGenerating}
                        className="flex-1 w-full bg-transparent text-neutral-300 p-8 pt-10 font-mono text-sm resize-none focus:outline-none placeholder:text-neutral-700 selection:bg-indigo-500/30"
                        style={{ lineHeight: '1.8' }}
                        spellCheck={false}
                    />
                </div>

                {/* Live Preview Pane */}
                <div className="w-1/2 relative overflow-hidden bg-neutral-950 flex flex-col">
                    <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />

                    {isGenerating ? (
                        <div className="flex h-full items-center justify-center flex-col gap-6 z-10">
                            <motion.div
                                animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                                transition={{ rotate: { duration: 3, repeat: Infinity, ease: "linear" }, scale: { duration: 2, repeat: Infinity, ease: "easeInOut" } }}
                                className="relative"
                            >
                                <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-50 rounded-full" />
                                <Sparkles className="w-10 h-10 text-white relative z-10" />
                            </motion.div>
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-neutral-400 font-medium tracking-widest text-sm uppercase"
                            >
                                Crafting Content...
                            </motion.p>
                        </div>
                    ) : (
                        <div className="flex-1 overflow-y-auto p-12 flex justify-center items-start z-10">
                            <AnimatePresence mode="wait">
                                {viewMode === 'document' ? (
                                    <motion.div
                                        key="document-view"
                                        initial={{ opacity: 0, y: 30, rotateX: 10 }}
                                        animate={{ opacity: 1, y: 0, rotateX: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                                        className="w-full max-w-[850px] bg-white text-black min-h-[1100px] shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-neutral-200"
                                    >
                                        <div
                                            className="prose prose-neutral max-w-none p-16 prose-headings:font-semibold prose-h1:text-4xl prose-h1:text-indigo-950 prose-a:text-indigo-600 prose-p:leading-relaxed"
                                            dangerouslySetInnerHTML={{ __html: htmlPreview }}
                                        />
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="presentation-view"
                                        initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
                                        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                                        exit={{ opacity: 0, scale: 1.05 }}
                                        transition={{ duration: 0.4 }}
                                        className="w-full max-w-[1000px] flex flex-col gap-6"
                                    >
                                        <div className="aspect-[16/9] bg-gradient-to-br from-indigo-950 via-slate-900 to-black rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] border border-white/10 overflow-hidden relative flex flex-col justify-center items-center p-16 text-center">
                                            <div className="absolute top-0 right-0 p-8 opacity-20">
                                                <Sparkles className="w-32 h-32" />
                                            </div>

                                            <LayoutRenderer
                                                layout={sections[currentSlide]?.suggestedLayout || 'bullet'}
                                                title={sections[currentSlide]?.title || topic}
                                                content={markdownContent.split(/^#+ /m)[currentSlide + 1] || markdownContent}
                                            />

                                            <div className="absolute bottom-6 right-6 flex gap-2">
                                                <button
                                                    aria-label="Previous Slide"
                                                    disabled={currentSlide === 0}
                                                    onClick={() => setCurrentSlide(s => Math.max(0, s - 1))}
                                                    className="p-2 bg-white/5 hover:bg-white/10 rounded-lg backdrop-blur text-white disabled:opacity-20 transition-all border border-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                >
                                                    <Maximize2 className="w-4 h-4 rotate-180" />
                                                </button>
                                                <button
                                                    aria-label="Next Slide"
                                                    disabled={currentSlide === (sections.length - 1)}
                                                    onClick={() => setCurrentSlide(s => Math.min(sections.length - 1, s + 1))}
                                                    className="p-2 bg-white/5 hover:bg-white/10 rounded-lg backdrop-blur text-white disabled:opacity-20 transition-all border border-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                >
                                                    <Maximize2 className="w-4 h-4" />
                                                </button>
                                            </div>

                                            <div className="absolute top-6 right-6 text-[10px] text-white/30 font-mono tracking-widest uppercase">
                                                Slide {currentSlide + 1} / {sections.length}
                                            </div>
                                        </div>

                                        {/* Speaker Notes Panel */}
                                        <AnimatePresence>
                                            {sections[currentSlide]?.speakerNotes && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-md"
                                                >
                                                    <div className="flex items-center gap-2 mb-3 text-[10px] uppercase tracking-[0.2em] text-indigo-400 font-bold">
                                                        <Sparkles className="w-3 h-3" />
                                                        Speaker Notes
                                                    </div>
                                                    <p className="text-neutral-400 text-sm leading-relaxed italic">
                                                        "{sections[currentSlide].speakerNotes}"
                                                    </p>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
});
