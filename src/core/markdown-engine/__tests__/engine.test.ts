import { MarkdownEngine } from '../index';
import { DocumentData } from '../types';

export function runTests() {
    const sampleData: DocumentData = {
        title: 'AI Overview',
        sections: [
            {
                title: 'What is AI?',
                content: 'Artificial Intelligence is a field of computer science.',
                type: 'paragraph'
            },
            {
                title: 'Applications',
                type: 'list',
                items: ['Healthcare', 'Finance', 'Automotive']
            },
            {
                title: 'Example Code',
                type: 'code',
                code: {
                    language: 'javascript',
                    content: 'console.log("Hello AI");'
                }
            },
            {
                title: 'Comparison',
                type: 'table',
                table: {
                    headers: ['Type', 'Usage'],
                    rows: [
                        ['Machine Learning', 'Data Prediction'],
                        ['Deep Learning', 'Neural Networks']
                    ]
                }
            }
        ]
    };

    const md = MarkdownEngine.generate(sampleData, { includeTableOfContents: true });
    console.log('--- GENERATED MARKDOWN ---');
    console.log(md);
}

// Simple test runner for local execution
if (typeof require !== 'undefined' && require.main === module) {
    runTests();
}
