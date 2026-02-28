import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
        return Response.json(
            { error: 'ANTHROPIC_API_KEY not configured. Please add your key to .env.local and restart the dev server.' },
            { status: 401 }
        );
    }

    const client = new Anthropic({ apiKey });

    try {
        const { events, casualties, territories } = await req.json();

        const eventsText = events
            .map((e: any) =>
                `- [${e.date}] ${e.type.toUpperCase()} by ${e.side} at ${e.location}: ${e.description} (${e.casualties} casualties)`
            )
            .join('\n');

        const casualtiesText = casualties
            .map((c: any) => `${c.side}: ${c.deaths.toLocaleString()} deaths, ${c.injured.toLocaleString()} injured`)
            .join('\n');

        const territoriesText = territories
            .map((t: any) => `${t.region} — controlled by ${t.controlledBy} (${t.area.toLocaleString()} km²)`)
            .join('\n');

        const prompt = `You are an expert military intelligence analyst. Based on the following real-time conflict data, produce a structured JSON analysis report. Be factual, analytical, and concise.

## CONFLICT EVENTS
${eventsText}

## CASUALTY DATA
${casualtiesText}

## TERRITORIAL CONTROL
${territoriesText}

Respond with ONLY valid JSON in this exact format (no markdown, no explanation):
{
  "threatLevel": "critical",
  "summary": "2-3 paragraph objective situation report covering the current military posture, key events, and strategic context.",
  "hotspots": [
    {
      "location": "location name",
      "side": "controlling or initiating side",
      "severity": "high|medium|low",
      "analysis": "1-2 sentence AI analysis of this hotspot"
    }
  ],
  "prediction": "1-2 sentence near-term outlook based on current data.",
  "keyInsights": ["brief insight 1", "brief insight 2", "brief insight 3"]
}

threatLevel must be one of: "low", "medium", "high", "critical"`;

        const stream = await client.messages.stream({
            model: 'claude-haiku-4-5',
            max_tokens: 1024,
            messages: [{ role: 'user', content: prompt }],
        });

        const encoder = new TextEncoder();
        const readable = new ReadableStream({
            async start(controller) {
                for await (const chunk of stream) {
                    if (
                        chunk.type === 'content_block_delta' &&
                        chunk.delta.type === 'text_delta'
                    ) {
                        controller.enqueue(encoder.encode(chunk.delta.text));
                    }
                }
                controller.close();
            },
        });

        return new Response(readable, {
            headers: {
                'Content-Type': 'text/plain; charset=utf-8',
                'Transfer-Encoding': 'chunked',
                'Cache-Control': 'no-cache',
            },
        });
    } catch (error: any) {
        console.error('AI analysis error:', error);
        return Response.json(
            { error: error.message || 'Failed to generate analysis' },
            { status: 500 }
        );
    }
}
