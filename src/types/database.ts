export interface UserRecord {
    pk: string; // USER#<email>
    sk: string; // METADATA
    type: 'USER';
    email: string;
    name: string;
    aiKey: string;
    selectedModel: string;
    createdAt: string;
    updatedAt: string;
}

export interface ProjectRecord {
    pk: string; // USER#<email>
    sk: string; // PROJECT#<id>
    type: 'PROJECT';
    id: string;
    email: string;
    topic: string;
    docType: 'doc' | 'ppt';
    tone: string;
    audience: string;
    writingStyle: string;
    lengthLevel: string;
    sections: Record<string, unknown>[];
    markdown: string;
    version: number;
    createdAt: string;
    updatedAt: string;
}
