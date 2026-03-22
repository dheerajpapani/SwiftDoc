import { MarkdownEngine } from '../../core/markdown-engine';
import { ExportEngine } from '../../core/document-export';
import { PPTEngine } from '../../core/ppt-engine';
import path from 'path';
import fs from 'fs';

async function main() {
    console.log('🚀 SwiftDoc CLI - Building MVP Pipelines...');

    // 1. Markdown Engine
    console.log('\n[1] Generating Markdown...');
    const md = MarkdownEngine.generate(
        {
            title: 'SwiftDoc MVP Demo',
            sections: [
                { title: 'Project Overview', content: 'This demonstrates the core SwiftDoc functionality.', type: 'paragraph' }
            ]
        },
        { includeTableOfContents: false }
    );
    console.log(md);

    // 2. Export System
    console.log('\n[2] Exporting to DOCX...');
    const docxBuffer = await ExportEngine.exportToDocx(md, { title: 'Demo Document' });
    const docxPath = path.resolve(__dirname, 'demo.docx');
    fs.writeFileSync(docxPath, docxBuffer);
    console.log(`Saved DOCX to: ${docxPath}`);

    // 3. PPT Engine
    console.log('\n[3] Generating PPT HTML Deck...');
    const ppt = new PPTEngine('SwiftDoc Pitch Deck');
    ppt.createSlide({
        title: 'Welcome to SwiftDoc',
        content: ['Markdown First', 'Code-Driven Presentations', 'Serverless Exports']
    });
    const htmlPath = path.resolve(__dirname, 'presentation.html');
    fs.writeFileSync(htmlPath, ppt.exportToHTML());
    console.log(`Saved HTML Deck to: ${htmlPath}`);

    console.log('\n✨ All pipelines executed successfully!');
}

main().catch(console.error);
