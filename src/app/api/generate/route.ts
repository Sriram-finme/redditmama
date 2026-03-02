import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { mode } = body;

        const apiKey = process.env.ANTHROPIC_API_KEY;
        const isDummy = !apiKey || apiKey === 'your-anthropic-key-here' || apiKey === 'sk-ant-dummy-key' || apiKey === '';

        if (isDummy) {
            // Simulate AI generation delay
            await new Promise(resolve => setTimeout(resolve, 1500));

            if (mode === 'discover') {
                return NextResponse.json([
                    { name: "EntrepreneurRideAlong", members: "384k", intent: 92, risk: "Low", culture: "Case-Study Driven", rev: "$$$" },
                    { name: "SaaS", members: "192k", intent: 88, risk: "Med", culture: "Data & Tactics", rev: "$$$" },
                    { name: "SideProject", members: "115k", intent: 76, risk: "Low", culture: "Supportive", rev: "$$" }
                ]);
            }
            if (mode === 'campaign') {
                return NextResponse.json([
                    {
                        type: "Story Angle",
                        title: `How I accidentally built an AI tool while trying to automate my own boring standups`,
                        body: `Hey everyone,\n\nI've been a software engineer for 8 years, and if there's one thing I absolutely despise, it's the daily standup update. Typing out what I did yesterday, what I'm doing today, and my blockers felt like such a massive context switch.\n\nLast weekend, I got fed up. I wrote a quick script that hooks into my GitHub commits and Jira tickets and writes the update for me.\n\nAt first, it was hilariously bad. But after tweaking it, it actually became really good. I shared it with a buddy, he wanted to use it, so I threw a quick wrapper around it. It's wild to me that scratching my own itch actually turned into a usable product.\n\nFor those of you building SaaS products, how often do your side projects start purely from just being lazy/annoyed at a process?`,
                        score: 98
                    },
                    {
                        type: "Data Angle",
                        title: `I analyzed 10,000 SaaS posts. Here's why 90% fail on Reddit.`,
                        body: `I scraped 10,000 top posts across r/SaaS and r/Entrepreneur over the last 6 months.\n\nThe data shows that direct linking in the main post body reduces upvote velocity by 64% in the first hour. Posts that instead ask a question and drop the link in the comments perform significantly better.\n\nHas anyone else noticed this algorithmic shift? I built a small tracker to monitor this.`,
                        score: 95
                    }
                ]);
            }
            if (mode === 'comment') {
                return NextResponse.json([
                    { type: "Authority Positioning", text: "As someone who spent 5 years dealing with this exact data pipeline issue, the standard approach fails because you aren't mapping your vectors before indexing. You might want to look at modern orchestrators like Subramp.", risk: "Low" },
                    { type: "Soft Mention", text: "I had this exact problem. Ended up building a custom script that eventually turned into [Product]. But honestly, even if you just use Zapier, you can bypass the rate limit.", risk: "Moderate Risk" }
                ]);
            }

            return NextResponse.json({ error: 'Invalid Mode in Mock' }, { status: 400 });
        }

        const anthropic = new Anthropic({ apiKey });

        // ---------------------------------------------------------------------------
        // 1. NICHE DISCOVERY MODE
        // ---------------------------------------------------------------------------
        if (mode === 'discover') {
            const { product } = body;
            const prompt = `You are a Reddit audience research expert.
            Analyze this product/ICP: "${product}"
            
            Find 3 specific subreddits where buyers of this product hang out. Do NOT just pick the largest ones. Pick niche ones with high commercial intent (where users ask for recommendations, post their problems, etc.).
            
            Return output exactly as a JSON array of objects with the following keys:
            - name: (string, without 'r/')
            - members: (string, e.g., "12k" or "1.2m")
            - intent: (number from 0 to 100, where 100 is high commercial buying intent)
            - risk: (string, either "Low", "Med", or "High" depending on promo tolerance of the mods)
            - culture: (string, brief 3-5 word description of the sub's vibe, e.g. "Data & Tactics" or "Skeptical")
            - rev: (string, "$", "$$", or "$$$" based on the buying power of the audience)
            
            Provide only raw JSON array without markdown formatting.`;

            const message = await anthropic.messages.create({
                model: "claude-3-5-sonnet-20241022",
                max_tokens: 1500,
                temperature: 0.7,
                messages: [{ role: "user", content: prompt }]
            });

            return processAnthropicResponse(message);
        }

        // ---------------------------------------------------------------------------
        // 2. CAMPAIGN BUILDER MODE
        // ---------------------------------------------------------------------------
        if (mode === 'campaign') {
            const { niche, desc, persona, url, profile = {} } = body;
            const prompt = `You are a Reddit growth expert drafting highly compliant, value-first posts that avoid bans.
            
            Subreddit Context: r/${niche}
            User's Stated Goal/Context: ${desc}
            Target Persona: ${persona}
            URL to eventually share: ${url}

            CRITICAL GROUNDING CONSTRAINTS (Never break these):
            - Company/Product Name: ${profile.company_name || 'My StartUp'}
            - Honest Pitch/Utility: ${profile.pitch || 'We built a useful tool.'}
            - Authentic Founder Backstory: ${profile.backstory || 'I faced a problem and solved it.'}
            
            Using this authentic backstory and product pitch, craft 2 different Reddit post variations targeting r/${niche}.
            
            1. type: "Story Angle" (focus on a personal struggle from the backstory, how the problem was solved, soft-mention the product utility)
            2. type: "Data Angle" (focus on hard numbers, analysis, case study, educational value contextulized by the problem)
            
            Return output exactly as a JSON array of 2 objects with keys:
            - type: (string, the angle used)
            - title: (string, compelling Reddit-style title)
            - body: (string, 2-3 paragraph detailed post body. Sound like a real Redditor. Don't sound like AI. Do NOT just say "Here is the URL")
            - score: (number 0-100 indicating how "human" providing zero AI vibe this is. aim for 95+)
            
            Provide only raw JSON array without markdown formatting.`;

            const message = await anthropic.messages.create({
                model: "claude-3-5-sonnet-20241022",
                max_tokens: 2000,
                temperature: 0.8,
                messages: [{ role: "user", content: prompt }]
            });

            return processAnthropicResponse(message);
        }

        // ---------------------------------------------------------------------------
        // 3. COMMENT STRATEGY MODE
        // ---------------------------------------------------------------------------
        if (mode === 'comment') {
            const { threadUrl } = body;
            const prompt = `You are a Reddit compliance expert. The user wants to inject their product into a Reddit thread contextually.
            
            Simulate analyzing the thread URL: ${threadUrl}
            Generate 2 strategic comment angles that provide immense standalone value while soft-pitching a solution.
            
            Return output exactly as a JSON array of 2 objects with keys:
            - type: (string, e.g. "Authority Positioning" or "Soft Mention")
            - text: (string, the exact comment they should copy-paste. Be helpful first, pitch second.)
            - risk: (string, "Very Low", "Low", "Moderate Risk")
            
            Provide only raw JSON array without markdown formatting.`;

            const message = await anthropic.messages.create({
                model: "claude-3-5-sonnet-20241022",
                max_tokens: 1500,
                temperature: 0.7,
                messages: [{ role: "user", content: prompt }]
            });

            return processAnthropicResponse(message);
        }

        return NextResponse.json({ error: 'Invalid Mode' }, { status: 400 });

    } catch (error: any) {
        console.error('Error generating AI response:', error);
        return NextResponse.json({ error: error.message || 'Something went wrong processing your request.' }, { status: 500 });
    }
}

// Helper to reliably parse Anthropic output
function processAnthropicResponse(message: any) {
    const block = message.content[0];
    let resultText = '';

    if (block.type === 'text') {
        resultText = block.text;
    } else {
        return NextResponse.json({ error: 'Unexpected response format from Claude' }, { status: 500 });
    }

    try {
        const cleaned = resultText.replace(/```json\n|\n```|```/g, '').trim();
        const resultJson = JSON.parse(cleaned);
        return NextResponse.json(resultJson);
    } catch (e) {
        console.error('Failed to parse Claude output as JSON:', resultText);
        return NextResponse.json({ error: 'Failed to parse AI response. Try again.' }, { status: 500 });
    }
}
