import { init, i } from '@instantdb/react';

const APP_ID = process.env.NEXT_PUBLIC_INSTANT_APP_ID || '183eec1b-05b1-4043-afe8-1d21f83c65c6';

const schema = i.schema({
    entities: {
        users: i.entity({
            email: i.string(),
            created_at: i.number(),
        }),
        campaigns: i.entity({
            user_id: i.string(),
            name: i.string(),
            product_url: i.string(),
            created_at: i.number(),
        }),
        subreddits: i.entity({
            name: i.string(),
            members: i.number(),
            risk_score: i.number(),
        }),
        posts: i.entity({
            user_id: i.string(),
            campaign_id: i.string(),
            subreddit: i.string(),
            title: i.string(),
            body: i.string(),
            utm_link: i.string(),
            posted_at: i.number(),
        }),
        clicks: i.entity({
            user_id: i.string(),
            post_id: i.string(),
            timestamp: i.number(),
            converted: i.boolean(),
            revenue: i.number(),
        }),
        revenue: i.entity({
            user_id: i.string(),
            post_id: i.string(),
            amount: i.number(),
            source: i.string(), // stripe, manual
            created_at: i.number(),
        }),
        settings: i.entity({
            user_id: i.string(),
            company_name: i.string(),
            competitors: i.string(),
            pitch: i.string(),
            backstory: i.string(),
            base_url: i.string(),
            updated_at: i.number()
        })
    }
});

type Schema = typeof schema;

export const db = init<Schema>({ appId: APP_ID, schema });
