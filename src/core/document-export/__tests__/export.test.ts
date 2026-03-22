import { ExportEngine } from '../index';
import { MarkdownEngine } from '../../markdown-engine';
import { DocumentData } from '../../markdown-engine/types';
import fs from 'fs';
import path from 'path';

async function runTests() {
    const sampleData: DocumentData = {
        title: 'Export Test Engine',
        sections: [
            {
                title: 'Introduction',
                content: 'This document is testing our new **Markdown -> HTML -> DOCX** pipeline. It uses `marked` and `html-to-docx`.'
            },
            {
                title: 'Features',
                type: 'list',
                items: ['Fast', 'Reliable', 'Clean CSS']
            },
            {
                title: 'Data Table',
                type: 'table',
                table: {
                    headers: ['Name', 'Value'],
                    rows: [['Testing DOCX', 'Success'], ['Architecture', 'Serverless']]
                }
            }
        ]
    };

    const md = MarkdownEngine.generate(sampleData, { includeTableOfContents: true });
    console.log('--- GENERATED MARKDOWN ---');
    console.log(md);

    console.log('--- CONVERTING TO DOCX ---');
    try {
        const docxBuffer = await ExportEngine.exportToDocx(md, { title: 'Test Document' });
        const outputPath = path.resolve(__dirname, 'test-output.docx');
        fs.writeFileSync(outputPath, docxBuffer);
        console.log(`Success! DOCX generated at: ${outputPath}`);
    } catch (error) {
        console.error('Error generating DOCX:', error);
    }
}

if (typeof require !== 'undefined' && require.main === module) {
    runTests();
}
