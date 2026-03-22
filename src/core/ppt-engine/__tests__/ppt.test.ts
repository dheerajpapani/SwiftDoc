import { PPTEngine } from '../index';
import fs from 'fs';
import path from 'path';

function runTests() {
    const engine = new PPTEngine('My AI Presentation');

    engine
        .createSlide({
            title: 'AI Overview',
            subtitle: 'An introduction to Artificial Intelligence',
            content: ['What is AI?', 'Applications', 'Future scope'],
            backgroundColor: '#f8f9fc'
        })
        .createSlide({
            title: 'Deep Learning',
            content: ['Neural Networks', 'Training Data', 'Backpropagation'],
            backgroundColor: '#f1f5f9'
        })
        .createSlide({
            title: 'Conclusion',
            content: ['AI is the future', 'Ethics matter', 'Keep learning'],
            backgroundColor: '#e2e8f0'
        });

    const html = engine.exportToHTML();
    console.log('--- PRESENTATION METADATA ---');
    console.log(engine.exportToJSON());

    const outputPath = path.resolve(__dirname, 'presentation.html');
    fs.writeFileSync(outputPath, html);
    console.log(`Success! Interactive HTML presentation saved at: ${outputPath}`);
}

if (typeof require !== 'undefined' && require.main === module) {
    runTests();
}
