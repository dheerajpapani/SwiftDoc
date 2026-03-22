'use client';

import { motion } from 'framer-motion';
import { Layout, Columns, List, Quote, Clock, Presentation } from 'lucide-react';

type LayoutType = 'bullet' | 'comparison' | 'timeline' | 'quote' | 'title';

interface LayoutRendererProps {
    layout: LayoutType;
    title: string;
    content: string;
}

export function LayoutRenderer({ layout, title, content }: LayoutRendererProps) {
    const renderContent = () => {
        switch (layout) {
            case 'comparison':
                return (
                    <div className="grid grid-cols-2 gap-8 w-full">
                        {content.split('\n\n').slice(0, 2).map((block, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: i === 0 ? -20 : 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-white/5 border border-white/10 p-6 rounded-xl text-left"
                            >
                                <div className="text-indigo-400 font-bold mb-2 uppercase tracking-widest text-[10px]">Point {i + 1}</div>
                                <div className="text-white/80 text-lg leading-relaxed">{block}</div>
                            </motion.div>
                        ))}
                    </div>
                );
            case 'timeline':
                return (
                    <div className="flex flex-col gap-4 w-full">
                        {content.split('\n').filter(l => l.trim()).slice(0, 4).map((step, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="flex items-center gap-4 text-left"
                            >
                                <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                    {i + 1}
                                </div>
                                <div className="h-px flex-1 bg-white/5" />
                                <div className="text-white/80 text-lg">{step.replace(/^[-*]\s*/, '')}</div>
                            </motion.div>
                        ))}
                    </div>
                );
            case 'quote':
                return (
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="relative p-12"
                    >
                        <Quote className="absolute top-0 left-0 w-16 h-16 text-white/5 -translate-x-4 -translate-y-4" />
                        <blockquote className="text-3xl font-medium text-white italic leading-tight relative z-10">
                            "{content.split('\n')[0].replace(/^["']|["']$/g, '')}"
                        </blockquote>
                        <div className="mt-6 text-indigo-400 font-bold tracking-widest uppercase text-sm">— {title} Insights</div>
                    </motion.div>
                );
            default: // bullet or title
                return (
                    <div className="text-left w-full space-y-4">
                        {content.split('\n').filter(l => l.trim()).map((line, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="flex items-start gap-4"
                            >
                                <div className="mt-2.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                                <div className="text-white/80 text-xl leading-relaxed">{line.replace(/^[-*]\s*/, '')}</div>
                            </motion.div>
                        ))}
                    </div>
                );
        }
    };

    return (
        <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden">
            <motion.h1
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-neutral-500 mb-12 text-center"
            >
                {title}
            </motion.h1>

            <div className="w-full max-w-4xl flex items-center justify-center">
                {renderContent()}
            </div>

            {/* Layout Indicator */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/5 rounded-full backdrop-blur-sm">
                {layout === 'comparison' && <Columns className="w-3 h-3 text-indigo-400" />}
                {layout === 'timeline' && <Clock className="w-3 h-3 text-fuchsia-400" />}
                {layout === 'quote' && <Quote className="w-3 h-3 text-emerald-400" />}
                {layout === 'bullet' && <List className="w-3 h-3 text-amber-400" />}
                {layout === 'title' && <Presentation className="w-3 h-3 text-blue-400" />}
                <span className="text-[10px] uppercase tracking-tighter text-neutral-500 font-bold">{layout} layout</span>
            </div>
        </div>
    );
}
