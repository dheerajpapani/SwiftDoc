'use client';

import { useState } from 'react';
import { useDocumentStore } from '@/store/documentStore';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, MonitorPlay, Palette, Download, ArrowLeft, LayoutTemplate, Layers, CheckCircle2, FileDown } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export function ExportCustomizer() {
    const { theme, setThemeContext, setStep, topic, markdownContent, currentProjectId } = useDocumentStore();
    const [format, setFormat] = useState<'docx' | 'pdf' | 'ppt'>('docx');
    const [isExporting, setIsExporting] = useState(false);

    const handleDownload = async () => {
        if (isExporting) return;
        setIsExporting(true);
        try {
            const response = await apiFetch('/api/export', {
                method: 'POST',
                body: JSON.stringify({
                    documentId: currentProjectId || 'temp',
                    format,
                    content: markdownContent,
                    title: topic || 'SwiftDoc_Export'
                })
            });

            if (response.downloadUrl) {
                const link = document.createElement('a');
                link.href = response.downloadUrl;
                link.download = response.fileName || `export.${format}`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        } catch (error: any) {
            console.error('Export failed:', error);
            alert('Failed to generate export. Please try again.');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="flex flex-col md:flex-row h-full bg-[#030303] text-white overflow-hidden relative">
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[120px] pointer-events-none rounded-full" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 blur-[120px] pointer-events-none rounded-full" />

            <div className="w-full md:w-[450px] border-r border-white/10 bg-black/40 backdrop-blur-3xl p-8 flex flex-col h-full overflow-y-auto z-10 shadow-[20px_0_50px_rgba(0,0,0,0.5)]">
                <button
                    onClick={() => setStep('editor')}
                    className="group flex items-center gap-3 text-neutral-400 hover:text-white transition-all mb-10 w-fit"
                >
                    <div className="p-2 rounded-full bg-white/5 group-hover:bg-white/10 border border-white/5 transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                    </div>
                    <span className="font-medium tracking-wide">Back to Studio</span>
                </button>

                <h2 className="text-3xl font-extrabold bg-gradient-to-br from-white via-indigo-200 to-indigo-500 text-transparent bg-clip-text mb-2">
                    Finalize & Export
                </h2>
                <p className="text-neutral-500 mb-10 tracking-wide text-sm">{topic || 'Untitled Document'}</p>

                <div className="space-y-12 flex-1">
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-white/80 font-semibold tracking-wider text-sm uppercase">
                            <Layers className="w-4 h-4 text-indigo-400" />
                            Format
                        </div>
                        <div className="grid grid-cols-3 gap-2 relative p-1 rounded-2xl bg-white/5 border border-white/10">
                            <button
                                onClick={() => setFormat('docx')}
                                className={`relative flex flex-col items-center justify-center gap-2 py-4 px-2 rounded-xl transition-all duration-300 z-10 ${format === 'docx' ? 'text-white' : 'text-neutral-500 hover:text-white/80'}`}
                            >
                                {format === 'docx' && <motion.div layoutId="format-bg" className="absolute inset-0 bg-blue-600/20 border border-blue-500/50 rounded-xl -z-10" />}
                                <FileText className={`w-6 h-6 ${format === 'docx' ? 'text-blue-400' : ''}`} />
                                <span className="text-xs font-bold">DOCX</span>
                            </button>
                            <button
                                onClick={() => setFormat('pdf')}
                                className={`relative flex flex-col items-center justify-center gap-2 py-4 px-2 rounded-xl transition-all duration-300 z-10 ${format === 'pdf' ? 'text-white' : 'text-neutral-500 hover:text-white/80'}`}
                            >
                                {format === 'pdf' && <motion.div layoutId="format-bg" className="absolute inset-0 bg-red-600/20 border border-red-500/50 rounded-xl -z-10" />}
                                <FileDown className={`w-6 h-6 ${format === 'pdf' ? 'text-red-400' : ''}`} />
                                <span className="text-xs font-bold">PDF</span>
                            </button>
                            <button
                                onClick={() => setFormat('ppt')}
                                className={`relative flex flex-col items-center justify-center gap-2 py-4 px-2 rounded-xl transition-all duration-300 z-10 ${format === 'ppt' ? 'text-white' : 'text-neutral-500 hover:text-white/80'}`}
                            >
                                {format === 'ppt' && <motion.div layoutId="format-bg" className="absolute inset-0 bg-purple-600/20 border border-purple-500/50 rounded-xl -z-10" />}
                                <MonitorPlay className={`w-6 h-6 ${format === 'ppt' ? 'text-purple-400' : ''}`} />
                                <span className="text-xs font-bold">PPT</span>
                            </button>
                        </div>
                    </div>

                    {/* Global Branding */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 text-white/80 font-semibold tracking-wider text-sm uppercase">
                            <Palette className="w-4 h-4 text-pink-400" />
                            Brand Identity
                        </div>

                        <div className="space-y-5 bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-md">
                            <div className="space-y-3">
                                <label className="text-sm font-medium text-neutral-400 flex justify-between">
                                    Primary Color
                                    <span className="font-mono text-xs">{theme.primaryColor}</span>
                                </label>
                                <div className="flex items-center gap-4">
                                    <div className="relative group rounded-full p-1 border border-white/20 hover:border-white/40 transition-colors">
                                        <input
                                            type="color"
                                            value={theme.primaryColor}
                                            onChange={(e) => setThemeContext({ primaryColor: e.target.value })}
                                            className="w-10 h-10 rounded-full cursor-pointer appearance-none bg-transparent border-0 p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch]:rounded-full shadow-inner"
                                        />
                                    </div>
                                    <div className="flex gap-2">
                                        {['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b'].map(color => (
                                            <button
                                                key={color}
                                                onClick={() => setThemeContext({ primaryColor: color })}
                                                className="w-6 h-6 rounded-full border border-white/10 hover:scale-110 transition-transform shadow-inner"
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="h-px bg-white/10" />

                            <div className="space-y-3">
                                <label className="text-sm font-medium text-neutral-400">Typography Base</label>
                                <div className="relative">
                                    <select
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 appearance-none font-medium transition-colors cursor-pointer hover:bg-white/5"
                                        value={theme.fontFamily}
                                        onChange={(e) => setThemeContext({ fontFamily: e.target.value })}
                                    >
                                        <option value="Inter">Inter (Clean Sans)</option>
                                        <option value="Merriweather">Merriweather (Classic Serif)</option>
                                        <option value="Outfit">Outfit (Modern Geometric)</option>
                                        <option value="Fira Code">Fira Code (Developer)</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/50">▼</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stylistic Template */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-white/80 font-semibold tracking-wider text-sm uppercase">
                            <LayoutTemplate className="w-4 h-4 text-orange-400" />
                            Visual Theme
                        </div>
                        <div className="relative bg-white/5 p-2 rounded-2xl border border-white/10">
                            <div className="grid grid-cols-1 gap-2">
                                {['Modern Tech', 'Corporate Minimal', 'Academic Classic'].map((tpl) => (
                                    <button
                                        key={tpl}
                                        onClick={() => setThemeContext({ styleTemplate: tpl })}
                                        className={`flex items-center justify-between px-4 py-4 rounded-xl text-left transition-all ${theme.styleTemplate === tpl ? 'bg-white/10 border-white/20 border shadow-lg' : 'border border-transparent hover:bg-white/5 text-neutral-400 hover:text-white'}`}
                                    >
                                        <span className="font-medium">{tpl}</span>
                                        {theme.styleTemplate === tpl && <CheckCircle2 className="w-5 h-5 text-indigo-400" />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDownload}
                    className="group relative w-full p-[2px] mt-10 rounded-2xl overflow-hidden font-bold"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 group-hover:opacity-80 transition-opacity" />
                    <div className="relative bg-black/40 backdrop-blur-md px-6 py-4 rounded-2xl flex justify-center items-center gap-3 border border-white/10">
                        {isExporting ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
                        )}
                        <span className="tracking-wide">Generate {format === 'docx' ? 'Document' : 'Deck'}</span>
                    </div>
                </motion.button>
            </div>

            {/* Premium 3D Preview Area */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-20 relative z-0 perspective-[2000px]">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-[0.03] pointer-events-none" />

                <AnimatePresence mode="wait">
                    <motion.div
                        key={format + theme.styleTemplate}
                        initial={{ opacity: 0, rotateY: 15, rotateX: 5, scale: 0.9, z: -100 }}
                        animate={{ opacity: 1, rotateY: 0, rotateX: 0, scale: 1, z: 0 }}
                        exit={{ opacity: 0, scale: 1.1, filter: 'blur(20px)' }}
                        transition={{ duration: 0.6, type: "spring", stiffness: 100, damping: 20 }}
                        className={`shadow-[0_40px_100px_rgba(0,0,0,0.8)] border border-white/10 flex flex-col overflow-hidden relative ${format === 'docx'
                            ? 'w-full max-w-[500px] aspect-[1/1.414] bg-white text-black rounded-lg transform-gpu' // A4
                            : 'w-full max-w-5xl aspect-[16/9] bg-neutral-950 text-white rounded-2xl transform-gpu' // 16:9 Slide
                            }`}
                        style={{ fontFamily: theme.fontFamily }}
                    >
                        {format === 'docx' ? (
                            <div className="px-12 py-16 w-full h-full flex flex-col relative bg-gradient-to-br from-white to-neutral-100">
                                {/* Header Art */}
                                <div className="absolute top-0 left-0 right-0 h-40 opacity-15 overflow-hidden">
                                    <div className="w-[150%] h-[200%] -translate-y-1/2 -translate-x-1/4 rounded-[100%] bg-gradient-to-br from-transparent to-black" style={{ backgroundColor: theme.primaryColor }} />
                                </div>

                                <div className="relative z-10 mt-16 mb-12">
                                    <h1 className="text-4xl font-extrabold mb-6" style={{ color: theme.primaryColor }}>
                                        {topic || 'Document Title'}
                                    </h1>
                                    <div className="w-16 h-1.5 rounded-full" style={{ backgroundColor: theme.primaryColor }} />
                                </div>

                                <div className="relative z-10 space-y-6 opacity-30">
                                    <div className="w-7/8 h-3 bg-neutral-600 rounded-full" />
                                    <div className="w-full h-3 bg-neutral-600 rounded-full" />
                                    <div className="w-5/6 h-3 bg-neutral-600 rounded-full mt-10" />
                                    <div className="w-3/4 h-3 bg-neutral-600 rounded-full" />

                                    <div className="w-full aspect-[2/1] rounded-xl border-2 border-dashed border-neutral-400 flex items-center justify-center mt-12 bg-neutral-200">
                                        <MonitorPlay className="w-8 h-8 text-neutral-400" />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="relative w-full h-full flex flex-col items-center justify-center p-20 text-center overflow-hidden">
                                {/* Geometric Backgrounds */}
                                <div className="absolute inset-0 bg-neutral-950" />
                                <div
                                    className="absolute inset-0 opacity-20 blur-3xl z-0"
                                    style={{ background: `radial-gradient(circle at 70% 30%, ${theme.primaryColor} 0%, transparent 60%)` }}
                                />
                                <div className="absolute top-0 right-0 w-1/3 h-full mix-blend-overlay opacity-30 bg-gradient-to-bl from-white/20 to-transparent" />

                                <div className="relative z-10 backdrop-blur-3xl bg-black/40 border border-white/10 p-16 rounded-[2rem] shadow-2xl flex flex-col items-center w-4/5">
                                    <div
                                        className="w-24 h-24 rounded-2xl mb-12 flex items-center justify-center shadow-[0_0_40px_rgba(0,0,0,0.5)] border border-white/20 rotate-12"
                                        style={{ backgroundColor: theme.primaryColor }}
                                    >
                                        <div className="w-12 h-12 border-4 border-white border-t-transparent animate-spin rounded-full shadow-inner" />
                                    </div>
                                    <h1 className="text-6xl font-black mb-6 tracking-tight leading-tight bg-gradient-to-br from-white to-white/60 text-transparent bg-clip-text" style={{ fontFamily: theme.fontFamily }}>
                                        {topic || 'Professional Presentation'}
                                    </h1>
                                    <p className="text-2xl text-neutral-400 max-w-3xl leading-relaxed font-light">
                                        Your markdown rendered as a highly cinematic slide deck experience.
                                    </p>
                                </div>

                                <div className="absolute bottom-8 left-12 flex gap-3 z-10">
                                    <div className="w-3 h-3 rounded-full bg-white/20" />
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.primaryColor }} />
                                    <div className="w-3 h-3 rounded-full bg-white/20" />
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
