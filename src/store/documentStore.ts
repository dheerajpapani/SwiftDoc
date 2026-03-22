import { create } from 'zustand';

export type WorkflowStep = 'genesis' | 'outline' | 'editor' | 'export';

export interface SectionDraft {
    id: string;
    title: string;
    instructions?: string;
    suggestedLayout?: 'bullet' | 'comparison' | 'timeline' | 'quote' | 'title';
    speakerNotes?: string;
}

export interface DocumentState {
    // Global Flow State
    currentStep: WorkflowStep;
    setStep: (step: WorkflowStep) => void;
    resetStore: () => void;

    // Step 1: Genesis Settings
    topic: string;
    tone: string;
    audience: string;
    writingStyle: string;
    lengthLevel: string;
    docType: 'doc' | 'ppt';
    aiKey: string;
    selectedModel: string;
    currentProjectId: string;
    currentProjectVersion: number;
    setGenesisData: (topic: string, tone: string, audience: string, writingStyle: string, lengthLevel: string, docType: 'doc' | 'ppt', aiKey: string, selectedModel: string) => void;
    setProjectContext: (id: string, version: number) => void;

    // Step 2: Outline
    sections: SectionDraft[];
    setSections: (sections: SectionDraft[]) => void;
    updateSection: (id: string, updates: Partial<SectionDraft>) => void;
    addSection: (section: SectionDraft) => void;
    removeSection: (id: string) => void;

    // Step 3: Markdown Content
    markdownContent: string;
    setMarkdownContent: (content: string) => void;

    // Step 4: Final Export Theme
    theme: {
        primaryColor: string;
        fontFamily: string;
        styleTemplate: string;
    };
    setThemeContext: (updates: Partial<DocumentState['theme']>) => void;
}

export const useDocumentStore = create<DocumentState>((set) => ({
    currentStep: 'genesis',
    setStep: (step) => set({ currentStep: step }),
    resetStore: () => set({
        currentStep: 'genesis',
        topic: '',
        currentProjectId: '',
        currentProjectVersion: 1,
        sections: [],
        markdownContent: '',
    }),

    topic: '',
    tone: 'Default',
    audience: 'Default',
    writingStyle: 'Default',
    lengthLevel: 'Default',
    docType: 'doc',
    aiKey: '',
    selectedModel: '',
    currentProjectId: '',
    currentProjectVersion: 1,
    setGenesisData: (topic, tone, audience, writingStyle, lengthLevel, docType, aiKey, selectedModel) =>
        set({ topic, tone, audience, writingStyle, lengthLevel, docType, aiKey, selectedModel }),
    setProjectContext: (id, version) => set({ currentProjectId: id, currentProjectVersion: version }),

    sections: [],
    setSections: (sections) => set({ sections }),
    updateSection: (id, updates) =>
        set((state) => ({
            sections: state.sections.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        })),
    addSection: (section) =>
        set((state) => ({ sections: [...state.sections, section] })),
    removeSection: (id) =>
        set((state) => ({ sections: state.sections.filter((s) => s.id !== id) })),

    markdownContent: '',
    setMarkdownContent: (content) => set({ markdownContent: content }),

    theme: {
        primaryColor: '#3b82f6',
        fontFamily: 'Inter',
        styleTemplate: 'Modern Tech',
    },
    setThemeContext: (updates) =>
        set((state) => ({ theme: { ...state.theme, ...updates } })),
}));
