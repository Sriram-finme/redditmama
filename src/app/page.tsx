'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Crosshair, ShieldCheck, Zap, ArrowRight, BarChart2 } from 'lucide-react';

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-[#030303] text-[#D7DADC] font-sans overflow-hidden">
            {/* Nav */}
            <nav className="border-b border-[#343536] bg-[#1A1A1B]/80 backdrop-blur-md fixed top-0 w-full z-50">
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-[#FF4500] flex items-center justify-center">
                            <Crosshair className="text-white w-5 h-5" strokeWidth={1.5} />
                        </div>
                        <span className="font-bold text-xl tracking-tight text-white">Subramp</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <Link href="#features" className="text-sm font-medium text-[#818384] hover:text-white transition-colors">Features</Link>
                        <Link href="/dashboard" className="reddit-btn-brand text-sm px-4 py-2 font-bold flex items-center gap-2">
                            Enter Dashboard <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <section className="pt-32 pb-20 px-6 max-w-6xl mx-auto flex flex-col items-center text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#FF4500]/30 bg-[#FF4500]/10 text-[#FF4500] text-xs font-bold mb-8 tracking-wide">
                        <span className="w-2 h-2 rounded-full bg-[#FF4500] animate-pulse" />
                        SUBRAMP PUBLIC BETA
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-tight mb-6">
                        Grow on Reddit.<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF4500] to-[#FF8700]">Without the Banhammer.</span>
                    </h1>
                    <p className="text-lg md:text-xl text-[#818384] max-w-2xl mx-auto mb-10 leading-relaxed">
                        The first compliance-engine and growth OS built entirely to help founders leverage Reddit communities for high-intent B2B and SaaS revenue.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/dashboard" className="h-12 px-8 bg-[#D7DADC] text-[#030303] hover:bg-white font-bold rounded-full flex items-center justify-center transition-colors text-lg">
                            Start Free Trial
                        </Link>
                        <Link href="#demo" className="h-12 px-8 border border-[#343536] hover:border-[#818384] bg-[#1A1A1B] font-bold rounded-full flex items-center justify-center transition-all text-lg hover:bg-[#272729]">
                            View Live Demo
                        </Link>
                    </div>
                </motion.div>

                {/* Hero Mockup (Decorative UI) */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className="w-full max-w-4xl mt-16 rounded-xl border border-[#343536] bg-[#1A1A1B] overflow-hidden shadow-2xl shadow-[#FF4500]/5 flex relative"
                >
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#030303] z-10 pointer-events-none" />
                    {/* Fake Sidebar */}
                    <div className="w-48 border-r border-[#343536] bg-[#030303]/50 p-4 hidden md:block">
                        <div className="space-y-3">
                            <div className="w-full h-4 bg-[#272729] rounded" />
                            <div className="w-3/4 h-4 bg-[#272729] rounded" />
                            <div className="w-full h-4 bg-[#272729] rounded" />
                        </div>
                    </div>
                    {/* Fake Main Content */}
                    <div className="flex-1 p-6 relative">
                        <div className="space-y-4">
                            <div className="reddit-card p-4 border-[#FF4500]/50 shadow-[0_0_15px_rgba(255,69,0,0.1)]">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center"><ShieldCheck size={14} className="text-green-500" /></div>
                                    <span className="text-xs font-bold text-green-500">AutoMod Risk: LOW</span>
                                </div>
                                <div className="h-6 w-3/4 bg-[#343536] rounded mb-2" />
                                <div className="h-4 w-full bg-[#272729] rounded" />
                                <div className="h-4 w-5/6 bg-[#272729] rounded mt-1" />
                            </div>
                            <div className="reddit-card p-4 opacity-70">
                                <div className="h-6 w-1/2 bg-[#343536] rounded mb-2" />
                                <div className="h-4 w-full bg-[#272729] rounded" />
                            </div>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Features Module */}
            <section id="features" className="py-24 border-t border-[#343536] bg-[#1A1A1B]/30 px-6">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">Every tool to master the front page.</h2>
                        <p className="text-[#818384] text-lg max-w-2xl mx-auto">Subramp gives you actionable intent scoring, safe commenting strategies, and live competitor monitoring without getting mass-downvoted.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="reddit-card p-8 hover:border-[#FF4500]/50 transition-colors">
                            <Crosshair size={32} className="text-[#FF4500] mb-4" />
                            <h3 className="text-xl font-bold text-white mb-2">Niche Intent Discovery</h3>
                            <p className="text-[#818384] text-sm leading-relaxed">Instantly score over 138,000 subreddits on Commercial Intent, Tolerance Risk, and B2B Revenue capability.</p>
                        </div>
                        <div className="reddit-card p-8 hover:border-[#FF4500]/50 transition-colors">
                            <ShieldCheck size={32} className="text-[#FF4500] mb-4" />
                            <h3 className="text-xl font-bold text-white mb-2">AutoMod Bypassing</h3>
                            <p className="text-[#818384] text-sm leading-relaxed">Our AI models are conditioned against thousands of removed posts to generate content perfectly camouflaged for organic velocity.</p>
                        </div>
                        <div className="reddit-card p-8 hover:border-[#FF4500]/50 transition-colors">
                            <BarChart2 size={32} className="text-[#FF4500] mb-4" />
                            <h3 className="text-xl font-bold text-white mb-2">Revenue Attribution</h3>
                            <p className="text-[#818384] text-sm leading-relaxed">Sync Subramp with Stripe and your site UTMs to cleanly track which exact Reddit comment drove your sales.</p>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="border-t border-[#343536] py-12 text-center text-[#818384] text-sm">
                <span className="font-bold flex items-center justify-center gap-1"><Crosshair size={14} /> Subramp OS (c) 2024. Building in public.</span>
            </footer>
        </div>
    );
}
