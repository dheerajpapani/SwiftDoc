import { DocumentData, DocumentGeneratorOptions } from './types';

export class MarkdownEngine {
    /**
     * Generates a pure Markdown string from structured JSON data.
     * This serves as the 'Single Source of Truth' core engine.
     */
    static generate(data: DocumentData, options?: DocumentGeneratorOptions): string {
        let md = '';

        // Document Title
        md += `# ${data.title}\n\n`;

        // Optional Table of Contents
        if (options?.includeTableOfContents) {
            md += `## Table of Contents\n\n`;
            data.sections.forEach((section) => {
                if (section.title) {
                    const anchor = section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                    md += `- [${section.title}](#${anchor})\n`;
                }
            });
            md += `\n---\n\n`;
        }

        // Process Sections
        for (const section of data.sections) {
            if (section.title) {
                md += `## ${section.title}\n\n`;
            }

            if (section.content) {
                md += `${section.content}\n\n`;
            }

            // Process Lists
            if (section.type === 'list' && section.items) {
                for (const item of section.items) {
                    md += `- ${item}\n`;
                }
                md += `\n`;
            }

            // Process Code Blocks
            if (section.type === 'code' && section.code) {
                md += `\`\`\`${section.code.language}\n`;
                md += `${section.code.content}\n`;
                md += `\`\`\`\n\n`;
            }

            // Process Tables
            if (section.type === 'table' && section.table) {
                const { headers, rows } = section.table;

                md += `| ${headers.join(' | ')} |\n`;
                md += `| ${headers.map(() => '---').join(' | ')} |\n`;

                for (const row of rows) {
                    md += `| ${row.join(' | ')} |\n`;
                }
                md += `\n`;
            }
        }

        return md.trim() + '\n';
    }
}
