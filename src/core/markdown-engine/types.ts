export interface DocumentSection {
    title?: string;
    content?: string;
    type?: 'paragraph' | 'list' | 'code' | 'table';
    items?: string[];
    code?: { language: string; content: string };
    table?: { headers: string[]; rows: string[][] };
}

export interface DocumentData {
    title: string;
    sections: DocumentSection[];
}

export interface DocumentGeneratorOptions {
    includeTableOfContents?: boolean;
}
