'use client';

import { useDocumentStore } from '@/store/documentStore';
import { TopicInput } from '@/components/workflow/TopicInput';
import { OutlineEditor } from '@/components/workflow/OutlineEditor';
import { MarkdownStudio } from '@/components/workflow/MarkdownStudio';
import { ExportCustomizer } from '@/components/workflow/ExportCustomizer';
import { motion, AnimatePresence } from 'framer-motion';

export function CreationFlow() {
    const currentStep = useDocumentStore((state) => state.currentStep);

    return (
        <div className="flex-1 relative overflow-hidden">
            <AnimatePresence mode="wait">
                {currentStep === 'genesis' && (
                    <motion.div
                        key="genesis"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="absolute inset-0 overflow-auto"
                    >
                        <TopicInput />
                    </motion.div>
                )}

                {currentStep === 'outline' && (
                    <motion.div
                        key="outline"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        className="absolute inset-0 overflow-auto"
                    >
                        <OutlineEditor />
                    </motion.div>
                )}

                {currentStep === 'editor' && (
                    <motion.div
                        key="editor"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.02 }}
                        className="absolute inset-0"
                    >
                        <MarkdownStudio />
                    </motion.div>
                )}

                {currentStep === 'export' && (
                    <motion.div
                        key="export"
                        initial={{ opacity: 0, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 overflow-auto"
                    >
                        <ExportCustomizer />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
