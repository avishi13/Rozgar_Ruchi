import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const SERVICE_CATEGORIES = [
    'Plumbing', 'Electrical', 'Cooking', 'Driving', 'Cleaning',
    'Carpentry', 'Painting', 'Gardening', 'Security', 'Delivery',
    'Teaching', 'Housekeeping', 'AC Repair', 'Appliance Repair',
    'Masonry', 'Tailoring', 'Beauty & Salon', 'Other'
];

export async function POST(request: Request) {
    try {
        const { problemDescription } = await request.json();

        if (!problemDescription || problemDescription.trim().length < 5) {
            return NextResponse.json({ error: 'Please describe the problem in at least a few words.' }, { status: 400 });
        }

        const apiKey = process.env.NVIDIA_API_KEY || '';

        if (!apiKey) {
            return NextResponse.json({ error: 'AI service not configured. Add NVIDIA_API_KEY to .env.local' }, { status: 500 });
        }

        const prompt = `You are an AI assistant for a service hiring platform called "Rozgar Ruchi" in India.

A customer has described a problem they need help with. Analyze their description and provide:
1. The most appropriate service category from this list: ${SERVICE_CATEGORIES.join(', ')}
2. A clear, professional job title for hiring a worker
3. The recommended skill level needed: "beginner", "junior", or "senior"
4. A detailed job description that a worker would understand
5. Estimated complexity: "simple", "moderate", or "complex"

Customer's problem description: "${problemDescription}"

Respond ONLY with a valid JSON object in this exact format (no markdown, no code blocks, just raw JSON):
{
  "serviceCategory": "one of the categories listed above",
  "suggestedTitle": "clear job title",
  "skillLevel": "beginner or junior or senior",
  "suggestedDescription": "detailed description of what the worker needs to do",
  "estimatedComplexity": "simple or moderate or complex",
  "tips": "brief advice for the customer about this type of service"
}`;

        const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'mistralai/mistral-7b-instruct-v0.2',
                messages: [
                    { role: 'user', content: prompt }
                ],
                temperature: 0.2,
                top_p: 0.7,
                max_tokens: 1024
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('NVIDIA API error:', errorText);
            return NextResponse.json({ error: 'NVIDIA AI service returned an error.' }, { status: 502 });
        }

        const result = (await response.json()) as any;
        const responseText = result.choices?.[0]?.message?.content?.trim() || '';

        if (!responseText) {
            return NextResponse.json({ error: 'Empty response from AI service' }, { status: 500 });
        }

        // Parse the JSON response - handle potential markdown code blocks
        let cleanedResponse = responseText;
        if (cleanedResponse.includes('```')) {
            cleanedResponse = cleanedResponse.replace(/```(?:json)?/g, '').replace(/```$/g, '').trim();
        }

        let aiResult;
        try {
            aiResult = JSON.parse(cleanedResponse);
        } catch (err) {
            console.error('Failed to parse AI response:', responseText);
            return NextResponse.json({ error: 'AI returned an unexpected format.' }, { status: 500 });
        }

        // Validate and sanitize the response
        if (!SERVICE_CATEGORIES.includes(aiResult.serviceCategory)) {
            aiResult.serviceCategory = 'Other';
        }

        return NextResponse.json({ success: true, data: aiResult });
    } catch (error: any) {
        console.error('Error in AI identify-service:', error);
        return NextResponse.json({ error: 'AI service temporarily unavailable.' }, { status: 500 });
    }
}
