import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { subreddit, product, url, tone, aggression, customContext } = body;

        const apiKey = process.env.ANTHROPIC_API_KEY;
        const isDummy = !apiKey || apiKey === 'your-anthropic-key-here' || apiKey === 'sk-ant-dummy-key' || apiKey === '';

        if (isDummy) {
            console.warn("Using fallback generated response because ANTHROPIC_API_KEY is not set.");
            // Simulated delay
            await new Promise(r => setTimeout(r, 1800));
            return NextResponse.json({
                post: {
                    headline: `How ${product || "our tool"} helped me grow 40% without spending on ads`,
                    body: `Six months ago I was stuck.\n\nEvery marketing channel felt saturated. Twitter wasn't converting. Cold email open rates were tanking. SEO was a 12-month play I couldn't afford.\n\nThen I started treating Reddit seriously in r/${subreddit || "the community"}.\n\nThen when I did share what I built, people were receptive. Really receptive.\n\n400+ signups in 3 days. The key: I led with value. The product mention was almost incidental — a footnote to an actually useful post.\n\nHappy to share the exact template in the comments.`,
                    ctaSuggestions: [
                        "Comment 'template' and I'll DM you the exact framework I used",
                        "Full case study linked in my profile bio",
                        "What's your biggest challenge with organic growth? Drop it below"
                    ],
                    commentStrategy: `Reply to every comment in the first 2 hours. Ask follow-up questions to generate depth. Mention the product URL only when someone directly asks.`,
                    riskLevel: "low",
                    nativeScore: 87
                }
            });
        }

        const anthropic = new Anthropic({ apiKey });

        const prompt = `You are a Reddit growth expert drafting highly compliant, value-first posts that avoid bans.
        Target Subreddit: r/${subreddit}
        Product/Utility: ${product}
        URL to share: ${url}
        Tone: ${tone}
        Aggression/Promo level (1=subtle, 5=direct): ${aggression}/5
        Additional Context: ${customContext}

        Craft a highly authentic Reddit post that fits the culture of r/${subreddit}. Provide a compelling headline, the post body, 3 smart CTA suggestions for the comments, a comment strategy, a risk level assessment (low, medium, high), and a native score out of 100 on how fitting this is for Reddit.

        Return output strictly as a JSON object with the following keys:
        - headline: (string)
        - body: (string, the post text separated by \\n\\n)
        - ctaSuggestions: (array of 3 strings)
        - commentStrategy: (string, how to handle the comments)
        - riskLevel: (string, "low", "medium", or "high")
        - nativeScore: (number, 0-100)

        Provide only raw JSON object without markdown formatting. Do not wrap in \`\`\`json.`;

        const message = await anthropic.messages.create({
            model: "claude-3-5-sonnet-20241022",
            max_tokens: 2000,
            temperature: 0.8,
            messages: [{ role: "user", content: prompt }]
        });

        const block = message.content[0];
        let resultText = '';
        if (block.type === 'text') {
            resultText = block.text;
        } else {
            throw new Error("Unexpected non-text response from Claude");
        }

        const cleaned = resultText.replace(/```json\n|\n```|```/g, '').trim();
        const post = JSON.parse(cleaned);

        return NextResponse.json({ post });
    } catch (error: any) {
        console.error('Error generating post:', error);
        return NextResponse.json({ error: error.message || 'Something went wrong processing your request.' }, { status: 500 });
    }
}
