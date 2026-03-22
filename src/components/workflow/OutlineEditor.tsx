'use client';

import { useState } from 'react';
import { useDocumentStore, SectionDraft } from '@/store/documentStore';
import { useAutoSave } from '@/hooks/useAutoSave';
import { motion, AnimatePresence } from 'framer-motion';
import {
    DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent
} from '@dnd-kit/core';
import {
    arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus, Trash2, Settings, ChevronRight, PenLine, Sparkles } from 'lucide-react';

function SortableSection({ section, index }: { section: SectionDraft, index: number }) {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: section.id });
    const { updateSection, removeSection } = useDocumentStore();
    const [showSettings, setShowSettings] = useState(false);

    const style = { transform: CSS.Transform.toString(transform), transition };

    return (
        <div ref={setNodeRef} style={style} className="group relative bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl mb-4 hover:border-indigo-500/50 transition-all shadow-[0_8px_30px_rgba(0,0,0,0.12)] z-10">
            <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />

            <div className="flex items-center p-5 gap-5 relative z-10">
                <div {...attributes} {...listeners} className="cursor-grab hover:text-white text-neutral-500 transition-colors p-1">
                    <GripVertical className="w-6 h-6" />
                </div>

                <div className="flex-1 flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold font-mono text-sm shadow-inner">
                        {index + 1}
                    </div>
                    <input
                        value={section.title}
                        onChange={(e) => updateSection(section.id, { title: e.target.value })}
                        className="bg-transparent border-none text-xl text-white focus:outline-none w-full font-semibold tracking-tight placeholder:text-neutral-600"
                        placeholder="Section Title..."
                    />
                </div>

                <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                        onClick={() => setShowSettings(!showSettings)}
                        className={`p-2.5 rounded-xl transition-all ${showSettings || section.instructions ? 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white'}`}
                        title="AI Instructions"
                    >
                        <Settings className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => removeSection(section.id)}
                        className="p-2.5 rounded-xl bg-white/5 hover:bg-red-500/20 text-neutral-400 hover:text-red-400 transition-colors"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {showSettings && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-5 pb-5 pt-2 relative z-10 overflow-hidden"
                    >
                        <div className="flex items-start gap-3 p-4 bg-black/40 rounded-xl border border-indigo-500/20 shadow-inner group-focus-within:border-indigo-500/50 transition-colors">
                            <PenLine className="w-5 h-5 text-indigo-400 mt-1 flex-shrink-0" />
                            <textarea
                                placeholder="Micro-prompt: Tell the AI precisely how to approach this section. (e.g. Focus on ROI metrics, use bullet points...)"
                                value={section.instructions || ''}
                                onChange={(e) => updateSection(section.id, { instructions: e.target.value })}
                                className="bg-transparent border-none text-base text-neutral-300 w-full focus:outline-none min-h-[80px] resize-none leading-relaxed placeholder:text-neutral-600 font-medium"
                                autoFocus
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export function OutlineEditor() {
    const { sections, setSections, addSection, setStep, topic, currentProjectId } = useDocumentStore();

    // Auto-save outline changes to DynamoDB
    useAutoSave(sections, 'outline');

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            const oldIndex = sections.findIndex((s) => s.id === active.id);
            const newIndex = sections.findIndex((s) => s.id === over.id);
            setSections(arrayMove(sections, oldIndex, newIndex));
        }
    };

    const handleAddCustom = () => addSection({ id: Math.random().toString(36).substr(2, 9), title: '' });

    return (
        <div className="min-h-screen bg-[#050505] py-20 relative overflow-hidden text-neutral-100">
            {/* Ambient Background */}
            <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-900/10 via-[#050505] to-[#050505] -z-10" />

            <div className="max-w-4xl mx-auto px-6">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="space-y-12">
                    <div className="text-center space-y-4">
                        <div className="inline-flex items-center justify-center p-4 bg-white/5 rounded-2xl border border-white/10 mb-2">
                            <Sparkles className="w-8 h-8 text-indigo-400" />
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-white to-neutral-500 text-transparent bg-clip-text tracking-tight">
                            Refine Architecture
                        </h2>
                        <p className="text-xl text-neutral-400 font-light mt-2 max-w-2xl mx-auto">
                            The AI generated this skeleton for <strong className="text-white font-medium">{topic}</strong>. Reorder, edit, or inject micro-prompts into specific sections.
                        </p>
                    </div>

                    <div className="relative">
                        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                            <SortableContext items={sections} strategy={verticalListSortingStrategy}>
                                <div className="space-y-4">
                                    {sections.map((section, idx) => (
                                        <SortableSection key={section.id} section={section} index={idx} />
                                    ))}
                                </div>
                            </SortableContext>
                        </DndContext>

                        <button
                            onClick={handleAddCustom}
                            className="w-full py-6 mt-4 border-2 border-dashed border-white/10 rounded-2xl text-neutral-400 hover:text-white hover:border-indigo-500/50 hover:bg-indigo-500/5 bg-white/5 transition-all flex items-center justify-center gap-3 font-semibold text-lg tracking-wide group"
                        >
                            <div className="p-2 rounded-full bg-white/10 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                                <Plus className="w-5 h-5" />
                            </div>
                            Inject Custom Section
                        </button>
                    </div>

                    <div className="flex justify-center pt-8">
                        <button
                            onClick={() => setStep('editor')}
                            className="group relative bg-white text-black hover:bg-neutral-200 px-12 py-5 rounded-2xl font-bold text-lg flex items-center gap-3 transition-all active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.15)] overflow-hidden"
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                Enter Co-Pilot Studio
                                <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                            </span>
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-indigo-100 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
