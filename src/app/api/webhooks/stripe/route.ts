import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { init } from '@instantdb/admin';

// Initialize InstantDB Admin securely
const INSTANT_APP_ID = process.env.NEXT_PUBLIC_INSTANT_APP_ID || '183eec1b-05b1-4043-afe8-1d21f83c65c6';
const INSTANT_ADMIN_TOKEN = process.env.INSTANT_ADMIN_TOKEN || 'mock_admin_token';
const db = init({ appId: INSTANT_APP_ID, adminToken: INSTANT_ADMIN_TOKEN });

// Initialize Stripe gracefully
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock', {
    apiVersion: '2026-02-25.clover',
});

// A standard helper to generate short unique IDs since InstantDB expects string keys
const generateId = () => Math.random().toString(36).substring(2, 15);

export async function POST(req: Request) {
    const payload = await req.text();
    const sig = req.headers.get('Stripe-Signature');

    let event;

    // We verify the webhook signature securely if keys actually exist, otherwise we let the mock pass in development
    try {
        if (process.env.STRIPE_WEBHOOK_SECRET) {
            event = stripe.webhooks.constructEvent(payload, sig!, process.env.STRIPE_WEBHOOK_SECRET);
        } else {
            // Fallback for local development testing
            event = JSON.parse(payload);
        }
    } catch (err: any) {
        console.error('Webhook payload missing or signature failed:', err.message);
        return NextResponse.json({ error: 'Webhook payload missing or signature failed.' }, { status: 400 });
    }

    // Process the checkout completion
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;

        // 1. Extract the UTM source metadata we pass down from Subramp generated Reddit links 
        // e.g., metadata: { source: 'r/SaaS' }
        const sourceSubreddit = session.metadata?.source || 'r/Unknown';
        const userId = session.metadata?.user_id || 'system_fallback_user';

        // 2. Extract revenue safely
        const amountDollars = (session.amount_total || 0) / 100;

        try {
            // 3. Securely write the live revenue attribution data to our local InstantDB Database
            await db.transact([
                db.tx.revenue[generateId()].update({
                    user_id: userId,
                    post_id: session.client_reference_id || generateId(),
                    amount: amountDollars,
                    source: sourceSubreddit,
                    created_at: Date.now()
                })
            ]);
            console.log(`[Stripe Webhook] Successfully logged $${amountDollars} attributed to ${sourceSubreddit}`);
        } catch (dbError) {
            console.error('Failed to write revenue attribution to InstantDB:', dbError);
            return NextResponse.json({ error: 'Database attribution failed' }, { status: 500 });
        }
    }

    return NextResponse.json({ received: true });
}
