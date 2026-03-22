import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";

const bedrock = new BedrockRuntimeClient({
    region: process.env.BEDROCK_REGION || 'us-east-1'
});

export type GenerationPayload = {
    topic: string;
    tone: string;
    audience: string;
    writingStyle: string;
    docType: 'doc' | 'ppt';
    action?: 'rewrite_tone' | 'generate';
    targetTone?: string;
    contentToRewrite?: string;
    aiKey?: string;
    selectedModel?: string;
    pastProjectsContext?: string;
};

export type AIResponse = {
    sections: Array<{
        id: string;
        title: string;
        instructions: string;
        suggestedLayout?: 'bullet' | 'comparison' | 'timeline' | 'quote' | 'title';
        speakerNotes?: string;
    }>;
    rewrittenContent?: string;
    genesisMarkdown: string;
    modelUsed: string;
    status: 'premium' | 'fallback';
};

function parseAIResponse(text: string) {
    try {
        const start = text.indexOf('{');
        const end = text.lastIndexOf('}');
        if (start === -1 || end === -1) {
            throw new Error('No JSON object found in the response');
        }
        const cleanJson = text.substring(start, end + 1);
        return JSON.parse(cleanJson);
    } catch (e: any) {
        console.error('--- AI JSON PARSE FATAL ERROR ---');
        console.error('RAW PAYLOAD:', text);
        throw new Error(`Invalid JSON format returned from AI: ${e.message}`);
    }
}

/**
 * Self-Healing AI Engine
 * Logic: Try User Key (Selected Model) -> Try Provider Alternates -> Fallback to Bedrock (Haiku)
 */
export async function generateContent(payload: GenerationPayload): Promise<AIResponse> {
    const { topic, tone, audience, writingStyle, docType, action, targetTone, contentToRewrite, aiKey, selectedModel, pastProjectsContext } = payload;

    let systemPrompt = '';

    if (action === 'rewrite_tone' && contentToRewrite) {
        systemPrompt = `You are an elite editor. Rewrite the following text to perfectly match the tone: "${targetTone}".
Maintain the original meaning and structure, but transform the voice.

TEXT TO REWRITE:
"${contentToRewrite}"

### OUTPUT FORMAT (JSON ONLY) ###
{
  "rewrittenContent": "Your transformed text here"
}`;
    } else {
        systemPrompt = `You are an elite document architect. Generate a structural representation for a ${docType === 'ppt' ? 'Presentation Deck' : 'Professional Document'}.
Topic: ${topic}
Tone: ${tone}
Audience: ${audience}
Style: ${writingStyle}

${pastProjectsContext ? `CONTEXT FROM USER'S RECENT PROJECTS (Maintain thematic consistency with their brand/history if relevant):
${pastProjectsContext}
` : ''}
${docType === 'ppt' ? 'IMPORTANT: For every section, suggest a visual layout (bullet, comparison, timeline, quote) and write brief speaker notes.' : ''}

### OUTPUT FORMAT (JSON ONLY) ###
{
  "sections": [
    { 
      "id": "1", 
      "title": "Introduction", 
      "instructions": "Detailed instructions for AI to write this part",
      ${docType === 'ppt' ? '"suggestedLayout": "title", "speakerNotes": "Today we are discussing..." ' : ''}
    },
    ...4-6 more sections
  ],
  "genesisMarkdown": "# ${topic}\\n\\nInitial high-level summary..."
}`;
    }

    // 1. Try Premium (BYOK) if available
    if (aiKey && selectedModel) {
        try {
            if (selectedModel.toLowerCase().includes('gpt')) {
                return await callOpenAI(aiKey, selectedModel, systemPrompt);
            } else if (selectedModel.toLowerCase().includes('claude')) {
                return await callAnthropic(aiKey, selectedModel, systemPrompt);
            }
        } catch (error) {
            console.warn(`Premium generation failed: ${error}. Triggering Self-Healing Fallback...`);
        }
    }

    // 2. System Fallback: AWS Bedrock (Claude 3 Haiku)
    return await callBedrock(systemPrompt);
}

async function callOpenAI(key: string, model: string, prompt: string): Promise<AIResponse> {
    const openai = new OpenAI({ apiKey: key });

    // Mapping display names to actual IDs
    const modelId = model.includes('Omni') ? 'gpt-4o' : 'gpt-4-turbo';

    const response = await openai.chat.completions.create({
        model: modelId,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' }
    });

    const content = parseAIResponse(response.choices[0].message.content || '{}');
    return {
        ...content,
        modelUsed: modelId,
        status: 'premium'
    };
}

async function callAnthropic(key: string, model: string, prompt: string): Promise<AIResponse> {
    const anthropic = new Anthropic({ apiKey: key });

    const response = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20240620',
        max_tokens: 4000,
        messages: [{ role: 'user', content: prompt + "\n\nNote: Return ONLY JSON." }]
    });

    const text = (response.content[0] as any).text;
    const content = parseAIResponse(text);
    return {
        ...content,
        modelUsed: 'claude-3.5-sonnet',
        status: 'premium'
    };
}

function buildBedrockPayload(modelId: string, prompt: string): string {
    if (modelId.startsWith('amazon.titan')) {
        // Amazon Titan Text format
        return JSON.stringify({
            inputText: prompt + '\n\nNote: Return ONLY JSON.',
            textGenerationConfig: {
                maxTokenCount: 4000,
                temperature: 0.7,
                topP: 0.9,
            }
        });
    }
    // Anthropic Claude format (default)
    return JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 4000,
        messages: [{ role: 'user', content: [{ type: 'text', text: prompt + '\n\nNote: Return ONLY JSON.' }] }]
    });
}

function extractBedrockText(modelId: string, rawResult: Record<string, unknown>): string {
    if (modelId.startsWith('amazon.titan')) {
        // Titan response: { results: [{ outputText: '...' }] }
        const results = rawResult.results as Array<{ outputText: string }>;
        return results?.[0]?.outputText || '';
    }
    // Anthropic response: { content: [{ text: '...' }] }
    const content = rawResult.content as Array<{ text: string }>;
    return content?.[0]?.text || '';
}

async function invokeBedrockModel(modelId: string, prompt: string): Promise<AIResponse> {
    const body = buildBedrockPayload(modelId, prompt);
    const command = new InvokeModelCommand({
        modelId,
        contentType: 'application/json',
        accept: 'application/json',
        body,
    });
    const response = await bedrock.send(command);
    const rawResult = JSON.parse(new TextDecoder().decode(response.body));
    const text = extractBedrockText(modelId, rawResult);
    const content = parseAIResponse(text);
    return content;
}

async function callBedrock(prompt: string): Promise<AIResponse> {
    // Tier 1: Primary (default: Claude 3 Haiku in ap-southeast-1)
    // Tier 2: Fallback (inference profile ARN or Titan fallback)
    //
    // CONFIRMED WORKING via probe (2026-03-22):
    //   anthropic.claude-3-haiku-20240307-v1:0  → ✅ (ap-southeast-1, needs payment instrument for Marketplace)
    //   amazon.titan-text-lite-v1               → testing (no Marketplace required)
    const primaryModelId = process.env.BEDROCK_PRIMARY_MODEL || 'anthropic.claude-3-haiku-20240307-v1:0';
    const fallbackModelId = process.env.BEDROCK_FALLBACK_MODEL || 'arn:aws:bedrock:ap-southeast-1:914690099194:inference-profile/SwiftDoc-Haiku45';

    // --- Tier 1: Primary Model ---
    try {
        const content = await invokeBedrockModel(primaryModelId, prompt);
        return {
            ...content,
            modelUsed: `bedrock-primary:${primaryModelId}`,
            status: 'fallback'
        };
    } catch (primaryError: any) {
        console.warn('[Bedrock] Primary model failed — attempting fallback:', {
            model: primaryModelId,
            status: primaryError.$metadata?.httpStatusCode,
            error: primaryError.name,
            message: primaryError.message?.substring(0, 120)
        });
    }

    // --- Tier 2: Fallback ---
    try {
        const content = await invokeBedrockModel(fallbackModelId, prompt);
        return {
            ...content,
            modelUsed: `bedrock-fallback:${fallbackModelId}`,
            status: 'fallback'
        };
    } catch (fallbackError: any) {
        console.error('[Bedrock] FATAL — Both primary and fallback models failed:', {
            primaryModel: primaryModelId,
            fallbackModel: fallbackModelId,
            region: await bedrock.config.region(),
            error: fallbackError.name,
            status: fallbackError.$metadata?.httpStatusCode,
            message: fallbackError.message?.substring(0, 200)
        });
        throw fallbackError;
    }
}
