'use client';

import { useState } from 'react';
import { db } from '@/lib/db';
import { id } from '@instantdb/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Loader2, Search, Activity, Crosshair, Zap, ShieldCheck,
    MessageCircle, BarChart2, Radio, Building2, LogOut,
    ArrowUp, ArrowDown, MessageSquare, Share, MoreHorizontal,
    TrendingUp, CheckCircle, ShieldAlert, Bell, Plus, Image as ImageIcon, Link as LinkIcon, Menu, Copy, Check, Bookmark, Archive
} from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";

// ----------------------------------------------------
// Base Subramp Component
// ----------------------------------------------------
export default function SubrampApp() {
    const { isLoading, user } = db.useAuth();
    const [devModeUser, setDevModeUser] = useState<any>(null);

    if (isLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-[#030303]">
                <Loader2 className="animate-spin text-[#FF4500]" size={48} />
            </div>
        );
    }

    const activeUser = user || devModeUser;

    if (!activeUser) {
        return <AuthFlow onDevLogin={() => setDevModeUser({ email: 'founder@subramp.io', id: 'dev-001' })} />;
    }

    return <DashboardLayout user={activeUser} onLogout={() => {
        if (devModeUser) setDevModeUser(null);
        else db.auth.signOut();
    }} />;
}

// ----------------------------------------------------
// A. Auth System (Reddit-style Login Modal)
// ----------------------------------------------------
function AuthFlow({ onDevLogin }: { onDevLogin: () => void }) {
    const [email, setEmail] = useState('');
    const [sentEmail, setSentEmail] = useState('');
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true); setError('');
        try { await db.auth.sendMagicCode({ email }); setSentEmail(email); }
        catch (err: any) { setError(err.message || 'Failed to send code'); }
        setLoading(false);
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true); setError('');
        try { await db.auth.signInWithMagicCode({ email: sentEmail, code }); }
        catch (err: any) { setError(err.message || 'Verification failed'); }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#030303] relative p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="z-10 w-full max-w-md">
                <div className="bg-[#1A1A1B] border border-[#343536] rounded-[4px] shadow-xl p-8">
                    <div className="flex flex-col items-center space-y-4 mb-8">
                        <div className="w-12 h-12 rounded-full bg-[#FF4500] flex items-center justify-center text-white">
                            <Crosshair size={24} strokeWidth={1.5} />
                        </div>
                        <div className="text-center">
                            <h1 className="text-xl font-medium text-[#D7DADC]">Log in to Subramp</h1>
                            <p className="text-sm text-[#818384] mt-1">By continuing, you are setting up a Reddit Growth Engine.</p>
                        </div>
                    </div>

                    {error && <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded text-sm mb-4 text-center">{error}</div>}

                    {!sentEmail ? (
                        <form onSubmit={handleSend} className="space-y-4">
                            <Input
                                id="email" type="email" placeholder="Email"
                                value={email} onChange={e => setEmail(e.target.value)} required
                                className="reddit-input w-full h-12 text-base"
                            />
                            <button type="submit" className="reddit-btn-brand w-full h-12 text-base uppercase tracking-wide" disabled={loading}>
                                {loading ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null} Continue
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerify} className="space-y-4 text-center">
                            <p className="text-sm text-[#818384] mb-4">Code sent to <strong className="text-[#D7DADC]">{sentEmail}</strong></p>
                            <Input
                                type="text" placeholder="000000" maxLength={6}
                                value={code} onChange={e => setCode(e.target.value)} required
                                className="reddit-input text-center text-3xl tracking-[0.5em] font-mono h-16 w-full"
                            />
                            <button type="submit" className="reddit-btn-brand w-full h-12 text-base uppercase tracking-wide mt-2" disabled={loading || code.length < 6}>
                                {loading ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null} Verify OTP
                            </button>
                        </form>
                    )}

                    <div className="mt-8 pt-4 text-center">
                        <button onClick={onDevLogin} className="text-xs text-[#818384] hover:text-[#D7DADC] font-bold">
                            Run locally in Dev Mode
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

// ----------------------------------------------------
// UI COMPONENTS: Reddit-Style Reusables
// ----------------------------------------------------
function RedditPost({
    subreddit, author = "system", time = "Just now", title, body,
    upvotes = "1.2k", comments = 0, isPinned = false, customBadge = null,
    isDraft = false, onSave = null
}: any) {
    const [copied, setCopied] = useState(false);

    const handleCopy = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!body && !title) return;
        navigator.clipboard.writeText(`${title}\n\n${body}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="reddit-card flex mb-3 group cursor-pointer">
            {/* Voting Sidebar */}
            <div className="w-10 bg-[#1A1A1B] p-2 flex flex-col items-center shrink-0 border-r border-[#343536] group-hover:bg-[#272729]/50 transition-colors">
                <ArrowUp className="w-6 h-6 p-0.5 text-[#818384] hover:bg-[#272729] hover:text-[#FF4500] rounded hover:shadow-[0_0_10px_rgba(255,69,0,0.2)] transition-colors" strokeWidth={1.5} />
                <span className="text-xs font-bold my-1 text-[#D7DADC]">{upvotes}</span>
                <ArrowDown className="w-6 h-6 p-0.5 text-[#818384] hover:bg-[#272729] hover:text-[#7193FF] rounded transition-colors" strokeWidth={1.5} />
            </div>

            {/* Content Area */}
            <div className="p-2 pt-1 flex-1 min-w-0">
                <div className="text-xs text-[#818384] flex items-center gap-1.5 mb-1.5 flex-wrap relative">
                    {customBadge || <div className="w-4 h-4 rounded-full bg-[#FF4500] shrink-0" />}
                    <span className="font-bold text-[#D7DADC] hover:underline">r/{subreddit}</span>
                    <span className="text-[10px]">•</span>
                    <span>Posted by u/{author}</span>
                    <span className="hover:underline">{time}</span>
                    {isPinned && <Badge variant="outline" className="text-[10px] px-1 py-0 border-[#343536] text-[#818384] ml-auto"><Zap size={10} className="mr-1 text-[#FF4500]" /> OPPORTUNITY</Badge>}

                    {isDraft && (
                        <div className="ml-auto flex items-center gap-2">
                            {onSave && (
                                <button onClick={(e) => { e.stopPropagation(); onSave(); }} className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded transition-colors bg-[#272729] text-[#D7DADC] hover:bg-[#343536]">
                                    <Bookmark size={12} /> SAVE
                                </button>
                            )}
                            <button onClick={handleCopy} className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded transition-colors ${copied ? 'bg-green-500/20 text-green-400' : 'bg-[#272729] text-[#D7DADC] hover:bg-[#343536]'}`}>
                                {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'COPIED' : 'COPY'}
                            </button>
                        </div>
                    )}
                </div>

                <h3 className="text-lg font-medium text-[#D7DADC] mb-1.5 leading-snug pr-4">{title}</h3>

                {body && (
                    <div className="text-sm text-[#D7DADC] mb-2 font-light leading-relaxed max-h-[250px] overflow-hidden relative">
                        {body}
                        <div className="absolute bottom-0 w-full h-12 bg-gradient-to-t from-[#1A1A1B] to-transparent" />
                    </div>
                )}

                <div className="flex items-center gap-1 mt-1 text-[#818384] text-xs font-bold">
                    <div className="flex items-center gap-1.5 hover:bg-[#272729] p-1.5 rounded-[4px]">
                        <MessageSquare className="w-4 h-4" strokeWidth={1.5} /> {comments} Comments
                    </div>
                    <div className="flex items-center gap-1.5 hover:bg-[#272729] p-1.5 rounded-[4px]">
                        <Share className="w-4 h-4" strokeWidth={1.5} /> Share
                    </div>
                    <div className="flex items-center gap-1.5 hover:bg-[#272729] p-1.5 rounded-[4px]">
                        <MoreHorizontal className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                </div>
            </div>
        </div>
    );
}

// ----------------------------------------------------
// Dashboard Layout (Reddit Top Nav + Left Sidebar)
// ----------------------------------------------------
function DashboardLayout({ user, onLogout }: { user: any, onLogout: () => void }) {
    const [activeTab, setActiveTab] = useState<'dashboard' | 'discover' | 'radar' | 'campaigns' | 'comments' | 'history' | 'warmup' | 'analytics' | 'settings'>('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const navFeeds = [
        { id: 'dashboard', label: 'Command Center', icon: Activity },
        { id: 'discover', label: 'Niche Discovery', icon: Crosshair },
        { id: 'radar', label: 'Competitor Radar', icon: Radio },
    ];

    const navTools = [
        { id: 'campaigns', label: 'Campaign Builder', icon: Plus },
        { id: 'comments', label: 'Comment Engine', icon: MessageCircle },
        { id: 'history', label: 'Saved Content', icon: Archive },
        { id: 'warmup', label: 'Account Warm-Up', icon: ShieldCheck },
    ];

    const navAdmin = [
        { id: 'analytics', label: 'Revenue Analytics', icon: BarChart2 },
        { id: 'settings', label: 'Company Profile', icon: Building2 },
    ];

    return (
        <div className="flex flex-col h-screen bg-[#030303] overflow-hidden">
            {/* Top Navbar */}
            <header className="h-[48px] border-b border-[#343536] bg-[#1A1A1B] flex items-center justify-between px-4 sticky top-0 z-50 shrink-0">
                <div className="flex items-center gap-3 w-64 shrink-0">
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-[#D7DADC] hover:bg-[#272729] p-1.5 rounded hidden lg:block transition-colors">
                        <Menu className="w-5 h-5" strokeWidth={1.5} />
                    </button>
                    <div className="w-8 h-8 rounded-full bg-[#FF4500] flex items-center justify-center">
                        <Crosshair className="text-white w-5 h-5" strokeWidth={1.5} />
                    </div>
                    <span className="font-bold text-lg hidden md:block text-[#D7DADC]">Subramp</span>
                </div>

                <div className="hidden md:flex flex-1 max-w-[600px] mx-4 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#818384] w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search Subramp tools or insights..."
                        className="w-full h-9 bg-[#272729] hover:bg-[#272729]/80 focus:bg-[#1A1A1B] border border-transparent focus:border-[#D7DADC] rounded-full pl-10 pr-4 text-sm text-[#D7DADC] outline-none transition-colors"
                    />
                </div>

                <div className="flex items-center gap-2 md:gap-4 justify-end w-auto md:w-64 shrink-0">
                    <button className="text-[#818384] hover:bg-[#272729] p-1.5 rounded">
                        <Bell className="w-5 h-5" />
                    </button>
                    <button onClick={onLogout} className="flex items-center gap-2 hover:bg-[#272729] p-1 border border-transparent hover:border-[#343536] rounded transition-all">
                        <div className="w-6 h-6 bg-[#272729] rounded flex items-center justify-center text-xs text-[#818384]">U</div>
                        <div className="hidden lg:flex flex-col items-start leading-none mr-1">
                            <span className="text-xs text-[#D7DADC] font-bold">{user.email.split('@')[0]}</span>
                            <span className="text-[10px] text-[#818384] flex items-center gap-1"><Zap size={8} className="text-[#FF4500]" /> Pro</span>
                        </div>
                    </button>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                {/* Left Drawer Sidebar */}
                <motion.aside
                    initial={{ width: 272 }}
                    animate={{ width: isSidebarOpen ? 272 : 64 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="border-r border-[#343536] bg-[#1A1A1B] flex-col overflow-y-auto hidden lg:flex py-3 px-2 hover:overflow-y-scroll custom-scrollbar shrink-0 whitespace-nowrap"
                >
                    <div className="mb-6">
                        {isSidebarOpen && <span className="text-[10px] font-bold text-[#818384] uppercase tracking-wider px-4 mb-2 block">Feeds</span>}
                        <div className="space-y-0.5">
                            {navFeeds.map(item => (
                                <button key={item.id} onClick={() => setActiveTab(item.id as any)} title={item.label} className={`w-full flex items-center ${isSidebarOpen ? 'justify-start px-4' : 'justify-center px-0'} py-2 rounded-[4px] text-sm transition-colors ${activeTab === item.id ? 'bg-[#272729] text-[#D7DADC] font-medium' : 'text-[#D7DADC] hover:bg-[#272729]'}`}>
                                    <item.icon size={20} className="shrink-0" strokeWidth={1.5} />
                                    {isSidebarOpen && <span className="ml-3 truncate font-medium">{item.label}</span>}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mb-6">
                        {isSidebarOpen && <span className="text-[10px] font-bold text-[#818384] uppercase tracking-wider px-4 mb-2 block">Action Tools</span>}
                        <div className="space-y-0.5">
                            {navTools.map(item => (
                                <button key={item.id} onClick={() => setActiveTab(item.id as any)} title={item.label} className={`w-full flex items-center ${isSidebarOpen ? 'justify-start px-4' : 'justify-center px-0'} py-2 rounded-[4px] text-sm transition-colors ${activeTab === item.id ? 'bg-[#272729] text-[#D7DADC] font-medium' : 'text-[#D7DADC] hover:bg-[#272729]'}`}>
                                    <item.icon size={20} className="shrink-0" strokeWidth={1.5} />
                                    {isSidebarOpen && <span className="ml-3 truncate font-medium">{item.label}</span>}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mb-6">
                        {isSidebarOpen && <span className="text-[10px] font-bold text-[#818384] uppercase tracking-wider px-4 mb-2 block">System</span>}
                        <div className="space-y-0.5">
                            {navAdmin.map(item => (
                                <button key={item.id} onClick={() => setActiveTab(item.id as any)} title={item.label} className={`w-full flex items-center ${isSidebarOpen ? 'justify-start px-4' : 'justify-center px-0'} py-2 rounded-[4px] text-sm transition-colors ${activeTab === item.id ? 'bg-[#272729] text-[#D7DADC] font-medium' : 'text-[#D7DADC] hover:bg-[#272729]'}`}>
                                    <item.icon size={20} className="shrink-0" strokeWidth={1.5} />
                                    {isSidebarOpen && <span className="ml-3 truncate font-medium">{item.label}</span>}
                                </button>
                            ))}
                        </div>
                    </div>
                </motion.aside>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto w-full pt-4 md:pt-6 px-0 md:px-6 flex justify-center custom-scrollbar">
                    <div className="w-full max-w-[640px] pb-32">
                        <AnimatePresence mode="wait">
                            <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.1 }}>
                                {activeTab === 'dashboard' && <CommandCenter />}
                                {activeTab === 'discover' && <DiscoveryEngine />}
                                {activeTab === 'radar' && <CompetitorRadar />}
                                {activeTab === 'campaigns' && <CampaignBuilder user={user} />}
                                {activeTab === 'comments' && <CommentEngine />}
                                {activeTab === 'history' && <SavedContent user={user} />}
                                {activeTab === 'warmup' && <AccountWarmup />}
                                {activeTab === 'analytics' && <RevenueAnalytics user={user} />}
                                {activeTab === 'settings' && <CompanySettings user={user} />}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </main>
            </div>
        </div>
    );
}

// ----------------------------------------------------
// 1. Command Center / Opportunity Feed
// ----------------------------------------------------
function CommandCenter() {
    return (
        <div className="space-y-4">
            {/* Create Post Banner mock */}
            <div className="reddit-card p-2 flex items-center gap-2 md:gap-4 mb-4">
                <div className="w-10 h-10 rounded-full bg-[#272729] flex items-center justify-center shrink-0">U</div>
                <input type="text" placeholder="Generate a new campaign strategy..." className="reddit-input flex-1 h-10 rounded-full" />
                <button className="text-[#818384] hover:bg-[#272729] p-2 rounded hidden sm:block"><ImageIcon size={20} /></button>
                <button className="text-[#818384] hover:bg-[#272729] p-2 rounded hidden sm:block"><LinkIcon size={20} /></button>
            </div>

            <div className="flex items-center gap-4 mb-4 border-b border-[#343536] pb-2">
                <button className="flex items-center gap-1 text-[#D7DADC] font-bold"><Zap size={18} className="text-[#FF4500]" /> Live Signal Feed</button>
                <button className="flex items-center gap-1 text-[#818384] font-medium hover:text-[#D7DADC]"><Activity size={18} /> Shadowban Status</button>
            </div>

            {/* Posts */}
            <RedditPost
                subreddit="SaaS" author="founder_99" time="12m ago" isPinned={true}
                title="Looking for a tool to automate Reddit marketing without getting banned?"
                body="I've been trying to get traction for my startup on Reddit, but every time I post a link to my landing page, I get removed by AutoMod or downvoted to oblivion. Is there any dashboard that actually tells you the intent of a subreddit before posting?"
                comments={14} upvotes="42"
            />

            <RedditPost
                subreddit="EntrepreneurRideAlong" author="builder_acc" time="1h ago"
                title="Anyone else struggling to attribute traffic from social?"
                body="I just had a $1.2k stripe notification but zero idea where it came from. GA4 says 'Direct'. Anyone use UTM trackers successfully on Reddit?"
                comments={32} upvotes="156"
            />

            <RedditPost
                subreddit="macapps" author="apple_guy" time="3h ago" customBadge={<Radio className="w-4 h-4 text-red-500" />}
                title="Alternatives to standard analytics dashboards? Initech Social just crashed again on latest macOS."
                body="Honestly losing my mind. Tracked competitor Initech is down. Need recommendations fast."
                comments={89} upvotes="3.2k"
            />
        </div>
    );
}

// ----------------------------------------------------
// 2. Niche Discovery Engine
// ----------------------------------------------------
function DiscoveryEngine() {
    const [product, setProduct] = useState('');
    const [searching, setSearching] = useState(false);
    const [results, setResults] = useState<any[]>([]);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault(); setSearching(true);
        try {
            const res = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode: 'discover', product })
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setResults(Array.isArray(data) ? data : [data]);
        } catch (err) {
            console.error(err);
            alert("Failed to fetch discovery data from Claude.");
        } finally {
            setSearching(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="reddit-card p-4">
                <h2 className="text-lg font-medium text-[#D7DADC] mb-1">Niche Discovery Engine</h2>
                <p className="text-xs text-[#818384] mb-4">Find subreddits with active buyers, not just lurkers. Stop sorting by member count.</p>
                <form onSubmit={handleSearch} className="flex gap-2">
                    <Input placeholder="Describe your ICP to analyze buyer intent..." value={product} onChange={e => setProduct(e.target.value)} required className="reddit-input flex-1 h-10" />
                    <button type="submit" disabled={searching} className="reddit-btn-brand h-10 w-24">
                        {searching ? <Loader2 className="animate-spin" size={16} /> : 'Analyze'}
                    </button>
                </form>
            </div>

            {results.map((r, i) => (
                <div key={i} className="reddit-card p-4 flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-lg font-medium text-[#D7DADC] hover:underline cursor-pointer">r/{r.name}</div>
                            <div className="text-xs text-[#818384]">{r.members} Members • Culture: {r.culture}</div>
                        </div>
                        <Badge variant="outline" className={`border-[#343536] ${r.risk === 'Low' ? 'text-green-400' : 'text-[#818384]'}`}>{r.risk} Risk</Badge>
                    </div>

                    <div className="flex flex-col gap-1 w-full bg-[#030303] border border-[#343536] rounded p-3">
                        <div className="flex justify-between text-xs font-bold font-mono">
                            <span className="text-[#818384]">Commercial Intent Score</span>
                            <span className="text-[#D7DADC]">{r.intent}/100</span>
                        </div>
                        <div className="w-full h-1.5 bg-[#272729] rounded-full overflow-hidden mt-1">
                            <div className="h-full bg-[#FF4500]" style={{ width: `${r.intent}%` }} />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ----------------------------------------------------
// 3. Campaign Builder
// ----------------------------------------------------
function CampaignBuilder({ user }: { user: any }) {
    const [niche, setNiche] = useState('');
    const [desc, setDesc] = useState('');
    const [url, setUrl] = useState('');
    const [persona, setPersona] = useState('Indie Hackers');
    const [generating, setGenerating] = useState(false);
    const [variants, setVariants] = useState<any[]>([]);

    const { data: settingsData } = db.useQuery({ settings: { $: { where: { user_id: user?.id } } } });
    const profile = settingsData?.settings?.[0] || { pitch: "", backstory: "", company_name: "My App" };

    const handleGen = async () => {
        if (!niche || !desc) return alert("Please fill out Niche and Context");
        setGenerating(true); setVariants([]);
        try {
            const res = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode: 'campaign', niche, desc, url, persona, profile })
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setVariants(data);
        } catch (err) {
            console.error(err);
            alert("Failed to generate campaign variants.");
        } finally {
            setGenerating(false);
        }
    };

    const handleSavePost = (v: any) => {
        db.transact([
            db.tx.posts[id()].update({
                user_id: user?.id,
                campaign_id: id(),
                subreddit: niche || 'system',
                title: v.title,
                body: v.body,
                utm_link: url,
                posted_at: Date.now()
            })
        ]);
        alert("Saved to Content History");
    };

    return (
        <div className="space-y-6">
            <div className="reddit-card p-4">
                <h2 className="text-lg font-medium text-[#D7DADC] mb-1">Campaign Builder</h2>
                <p className="text-xs text-[#818384] mb-4">Draft compliant posts using Subramp AI logic.</p>

                <div className="space-y-4">
                    <div className="space-y-1">
                        <Label className="text-[#D7DADC]">Target Subreddit</Label>
                        <Input placeholder="r/SaaS" className="reddit-input" value={niche} onChange={e => setNiche(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <Label className="text-[#D7DADC]">Strategy Context</Label>
                        <textarea className="flex min-h-[100px] w-full reddit-input" placeholder="Draft a story about..." value={desc} onChange={e => setDesc(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <Label className="text-[#D7DADC]">Persona</Label>
                            <Input placeholder="e.g. Developer" className="reddit-input" value={persona} onChange={e => setPersona(e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-[#D7DADC]">Target URL</Label>
                            <Input placeholder="subramp.io" className="reddit-input" value={url} onChange={e => setUrl(e.target.value)} />
                        </div>
                    </div>

                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded flex items-start gap-2">
                        <ShieldCheck className="text-green-500 shrink-0 mt-0.5" size={16} />
                        <p className="text-xs text-[#D7DADC]">Link Risk Assessment: <span className="font-bold">LOW</span>. URL validation mock passed.</p>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button onClick={handleGen} disabled={generating} className="reddit-btn-brand w-full md:w-auto">
                            {generating ? <Loader2 className="animate-spin mr-2" size={16} /> : <Zap size={16} className="mr-1" />}
                            {generating ? "Drafting..." : "Generate Post Variations"}
                        </button>
                    </div>
                </div>
            </div>

            {generating && (
                <div className="flex justify-center p-8">
                    <Loader2 className="animate-spin text-[#FF4500]" size={32} />
                </div>
            )}

            {variants.map((v, i) => (
                <RedditPost
                    key={i}
                    subreddit={niche || 'system'} author="subramp_ai" time="Draft" title={`Variation ${i + 1}: ${v.title}`}
                    body={v.body}
                    upvotes="0" comments="-"
                    isDraft={true}
                    onSave={() => handleSavePost(v)}
                    customBadge={<Badge variant="outline" className="text-[10px] bg-[#1A1A1B] text-[#D7DADC] border-[#343536]">{v.type}</Badge>}
                />
            ))}
        </div>
    )
}

// ----------------------------------------------------
// 4. Comment Strategy Engine
// ----------------------------------------------------
function CommentEngine() {
    const [threadUrl, setThreadUrl] = useState('');
    const [analyzing, setAnalyzing] = useState(false);
    const [hooks, setHooks] = useState<any[]>([]);

    const handleAnalyze = async () => {
        if (!threadUrl) return;
        setAnalyzing(true); setHooks([]);
        try {
            const res = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode: 'comment', threadUrl })
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setHooks(data);
        } catch (err) {
            console.error(err);
            alert("Failed to analyze thread.");
        } finally {
            setAnalyzing(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="reddit-card p-4">
                <h2 className="text-lg font-medium text-[#D7DADC] mb-1">Comment Engine</h2>
                <p className="text-xs text-[#818384] mb-4">Inject context-aware soft mentions into active threads.</p>
                <div className="flex flex-col md:flex-row gap-2">
                    <Input placeholder="Paste reddit.com comment thread URL..." className="reddit-input flex-1" value={threadUrl} onChange={e => setThreadUrl(e.target.value)} />
                    <button onClick={handleAnalyze} disabled={analyzing} className="reddit-btn-secondary">
                        {analyzing ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null} Analyze Thread
                    </button>
                </div>
            </div>

            {analyzing && (
                <div className="flex justify-center p-8">
                    <Loader2 className="animate-spin text-[#FF4500]" size={32} />
                </div>
            )}

            {hooks.length > 0 && (
                <div className="space-y-3">
                    <div className="text-xs text-[#818384] font-bold uppercase tracking-wider ml-1">Generated Hooks</div>
                    {hooks.map((h, i) => (
                        <CommentDraft key={i} h={h} />
                    ))}
                </div>
            )}
        </div>
    )
}

function CommentDraft({ h }: { h: any }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(h.text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className={`reddit-card p-3 border-l-4 ${h.risk.includes('High') ? 'border-l-red-500' : 'border-l-green-500'}`}>
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#D7DADC]">{h.type}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${h.risk.includes('High') ? 'text-red-500 bg-red-500/10' : 'text-green-500 bg-green-500/10'}`}>
                        {h.risk}
                    </span>
                </div>
                <button onClick={handleCopy} className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded transition-colors ${copied ? 'bg-green-500/20 text-green-400' : 'bg-[#272729] text-[#D7DADC] hover:bg-[#343536]'}`}>
                    {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'COPIED' : 'COPY'}
                </button>
            </div>
            <p className="text-sm text-[#D7DADC]">{h.text}</p>
        </div>
    );
}

// ----------------------------------------------------
// 5. Saved Content (History)
// ----------------------------------------------------
function SavedContent({ user }: { user: any }) {
    const { isLoading, error, data } = db.useQuery({
        posts: { $: { where: { user_id: user?.id } } },
        revenue: { $: { where: { user_id: user?.id } } }
    });

    if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin text-[#FF4500]" size={32} /></div>;
    if (error) return <div className="p-4 text-red-500">Error loading saved drafts.</div>;

    const posts = data?.posts || [];
    const revenueData = data?.revenue || [];

    return (
        <div className="space-y-6">
            <div className="reddit-card p-4">
                <h2 className="text-lg font-medium text-[#D7DADC] mb-1">Content History</h2>
                <p className="text-xs text-[#818384] mb-4">Review saved AI drafts and post variants over time.</p>
                {posts.length === 0 && <p className="text-[#818384] text-sm">No drafts saved yet. Build an AI campaign first.</p>}
            </div>

            {posts.slice().reverse().map((p) => {
                // Deeper Tracking: Calculate revenue tied directly to this post ID
                const postRevenue = revenueData
                    .filter(r => r.post_id === p.id)
                    .reduce((sum, r) => sum + r.amount, 0);

                const revFmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(postRevenue);

                return (
                    <div key={p.id} className="relative">
                        <RedditPost
                            subreddit={p.subreddit} author={user.email.split('@')[0]} time={new Date(p.posted_at).toLocaleDateString()}
                            title={p.title}
                            body={p.body}
                            upvotes="0" comments="-"
                            isDraft={true}
                        />
                        {postRevenue > 0 && (
                            <div className="absolute top-4 right-4 flex items-center gap-1 bg-green-500/10 text-green-500 px-2 py-1 flex items-center rounded-sm border border-green-500/20 text-xs font-bold shadow-[0_0_10px_rgba(34,197,94,0.1)]">
                                <TrendingUp size={12} strokeWidth={2} />
                                {revFmt} Attributed
                            </div>
                        )}
                    </div>
                )
            })}
        </div>
    );
}

// ----------------------------------------------------
// Remaining Views (Simplified for Demo Structure)
// ----------------------------------------------------
function AccountWarmup() {
    return (
        <div className="space-y-6">
            <div className="reddit-card p-4">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-medium text-[#D7DADC]">Authority Warm-Up Plan</h2>
                    <Badge variant="outline" className="border-green-500/30 text-green-400 bg-green-500/10">ON TRACK</Badge>
                </div>
                <p className="text-xs text-[#818384] mb-4">You need 1,000 comment karma before AutoMod drops restrictions in r/Entrepreneur.</p>

                <div className="bg-[#030303] border border-[#343536] rounded p-3 mb-2">
                    <div className="flex justify-between text-xs font-bold font-mono mb-2">
                        <span className="text-[#818384]">Current Karma: 240 / 1000</span>
                        <span className="text-[#D7DADC]">24%</span>
                    </div>
                    <div className="w-full h-2 bg-[#272729] rounded-full overflow-hidden">
                        <div className="h-full bg-[#FF4500]" style={{ width: '24%' }} />
                    </div>
                </div>
            </div>

            <div className="space-y-3">
                <h3 className="text-xs text-[#818384] font-bold uppercase tracking-wider ml-1 mt-6">Today's Safety Tasks</h3>
                <div className="reddit-card p-3 flex gap-3 items-center group cursor-pointer hover:border-[#D7DADC] transition-colors">
                    <div className="w-5 h-5 rounded-full border-2 border-[#818384] group-hover:border-[#FF4500] flex-shrink-0" />
                    <div>
                        <div className="text-sm font-bold text-[#D7DADC]">Leave 5 helpful comments in r/webdev</div>
                        <div className="text-xs text-[#818384]">Do not drop links. Reply to highly upvoted technical questions.</div>
                    </div>
                </div>
                <div className="reddit-card p-3 flex gap-3 items-center group cursor-pointer hover:border-[#D7DADC] transition-colors">
                    <div className="w-5 h-5 rounded-full border-2 border-[#818384] group-hover:border-[#FF4500] flex-shrink-0" />
                    <div>
                        <div className="text-sm font-bold text-[#D7DADC]">Upvote 10 posts in r/SaaS</div>
                        <div className="text-xs text-[#818384]">Train the algorithm on your account's category interests.</div>
                    </div>
                </div>
                <div className="reddit-card p-3 flex gap-3 items-center opacity-50">
                    <CheckCircle className="text-green-500 w-5 h-5 flex-shrink-0" />
                    <div>
                        <div className="text-sm font-bold text-[#818384] line-through">Create profile bio and link to Twitter</div>
                        <div className="text-xs text-[#818384]">Completed yesterday</div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function CompetitorRadar() {
    return (
        <div className="space-y-6">
            <div className="reddit-card p-4">
                <h2 className="text-lg font-medium text-[#D7DADC] mb-1">Competitor Radar</h2>
                <p className="text-xs text-[#818384] mb-4">Intercept users complaining about competitor products in real-time.</p>
                <div className="flex flex-col md:flex-row gap-2">
                    <Input placeholder="Add a competitor (e.g. Notion, Intercom)..." className="reddit-input flex-1" />
                    <button className="reddit-btn-secondary"><Plus size={16} className="mr-1" /> Add Alert</button>
                </div>
                <div className="flex gap-2 mt-4 flex-wrap">
                    <Badge variant="outline" className="text-[#D7DADC] border-[#343536] bg-[#272729]">Notion <LogOut size={10} className="ml-1 opacity-50 cursor-pointer hover:opacity-100" /></Badge>
                    <Badge variant="outline" className="text-[#D7DADC] border-[#343536] bg-[#272729]">Linear <LogOut size={10} className="ml-1 opacity-50 cursor-pointer hover:opacity-100" /></Badge>
                </div>
            </div>

            <div className="flex items-center gap-2 mb-2 mt-6">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-bold text-[#818384] uppercase tracking-wider">Live Interception Feed</span>
            </div>

            <RedditPost
                subreddit="productivity" author="user_tired" time="45m ago"
                title="Is Notion getting too clunky for anyone else?"
                body="I just want a simple text editor that doesn't feel like an enterprise database. It takes 5 seconds to load a page now."
                upvotes="452" customBadge={<Radio className="w-4 h-4 text-blue-500" />}
            />
            <RedditPost
                subreddit="macapps" author="dev_guy" time="2h ago"
                title="Linear pricing model update is brutal for solo devs."
                body="Anyone migrating off? Looking for lightweight issue trackers that don't charge by seat for contractors."
                upvotes="1.2k" customBadge={<Radio className="w-4 h-4 text-blue-500" />}
            />
        </div>
    )
}

function RevenueAnalytics({ user }: { user: any }) {
    const { isLoading, data } = db.useQuery({ revenue: { $: { where: { user_id: user?.id } } }, posts: { $: { where: { user_id: user?.id } } } });

    // Auto-calculate metrics
    const revenues = data?.revenue || [];
    const totalRev = revenues.reduce((sum, r) => sum + r.amount, 0);
    const revFormatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalRev);

    // Simulate webhook
    const handleSimulateStripe = () => {
        const subreddits = ["r/SaaS", "r/macapps", "r/EntrepreneurRideAlong"];
        db.transact([
            db.tx.revenue[id()].update({
                user_id: user?.id,
                post_id: id(),
                amount: Math.floor(Math.random() * 50) + 19, // Random $19-$69 purchase
                source: subreddits[Math.floor(Math.random() * subreddits.length)],
                created_at: Date.now()
            })
        ]);
    };

    // Calculate Subreddit Distribution
    const subDist: Record<string, { rev: number, clicks: number }> = {
        "r/SaaS": { rev: 0, clicks: 12 },
        "r/macapps": { rev: 0, clicks: 4 },
        "r/EntrepreneurRideAlong": { rev: 0, clicks: 0 },
    };
    revenues.forEach(r => {
        if (subDist[r.source]) {
            subDist[r.source].rev += r.amount;
        } else {
            subDist[r.source] = { rev: r.amount, clicks: 1 };
        }
    });

    const subData = Object.entries(subDist).map(([name, stats]) => ({
        name,
        rev: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(stats.rev),
        rawRev: stats.rev,
        clicks: stats.clicks + (stats.rev > 0 ? Math.floor(stats.rev / 10) : 0),
        pct: totalRev > 0 ? (stats.rev / totalRev) * 100 : 0
    })).sort((a, b) => b.rawRev - a.rawRev);

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-medium text-[#D7DADC]">Revenue Attribution</h2>
                <button onClick={handleSimulateStripe} className="text-[10px] font-bold px-2 py-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-colors uppercase tracking-wider flex items-center gap-1">
                    <Zap size={10} /> Simulate Stripe Checkout
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="reddit-card p-4 flex flex-col justify-between">
                    <div>
                        <div className="text-[10px] text-[#818384] font-bold uppercase tracking-wider mb-1">Total Reddit Revenue</div>
                        <div className="text-3xl font-bold text-[#D7DADC]">{revFormatted.split('.')[0]}<span className="text-lg text-[#818384] font-medium ml-1">.{revFormatted.split('.')[1]}</span></div>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-green-500 font-bold mt-4">
                        <TrendingUp size={14} /> +12% from last week
                    </div>
                </div>

                <div className="reddit-card p-4 flex flex-col justify-between">
                    <div>
                        <div className="text-[10px] text-[#818384] font-bold uppercase tracking-wider mb-1">Total Click-Throughs</div>
                        <div className="text-3xl font-bold text-[#D7DADC]">1,402</div>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[#818384] font-bold mt-4">
                        <Activity size={14} /> 12 unique posts tracked
                    </div>
                </div>
            </div>

            <div className="reddit-card p-4">
                <h3 className="text-sm font-bold text-[#D7DADC] mb-4">Traffic by Subreddit (Past 30 Days)</h3>
                <div className="space-y-4">
                    {subData.map((s, i) => (
                        <div key={i} className="flex items-center gap-3">
                            <div className="w-40 text-xs font-medium text-[#D7DADC] truncate">{s.name}</div>
                            <div className="flex-1 h-6 bg-[#030303] border border-[#343536] rounded overflow-hidden flex items-center relative group">
                                <div className="absolute top-0 bottom-0 left-0 bg-[#FF4500] hover:bg-[#FF5D22] transition-all duration-500" style={{ width: `${s.pct}%` }} />
                                <span className="absolute left-2 text-[10px] font-bold text-white z-10 opacity-0 group-hover:opacity-100 transition-opacity">{s.clicks} clicks</span>
                            </div>
                            <div className="w-20 text-right text-xs font-bold text-green-400">{s.rev}</div>
                        </div>
                    ))}
                </div>
            </div>
            <p className="text-center text-[#818384] text-xs font-bold pt-4 pb-8"><LinkIcon size={12} className="inline mr-1" /> Webhook tracking active via Stripe/Subramp sync.</p>
        </div>
    )
}

function CompanySettings({ user }: { user: any }) {
    const { isLoading, data } = db.useQuery({ settings: { $: { where: { user_id: user?.id } } } });
    const profileId = data?.settings?.[0]?.id || id();
    const [saving, setSaving] = useState(false);

    // Provide default fallback locally if none exists
    const localSettings = data?.settings?.[0] || { company_name: "Subramp", base_url: "https://subramp.io", pitch: "A Reddit marketing OS...", backstory: "I built this because I kept getting banned on r/SaaS..." };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const fd = new FormData(e.target as HTMLFormElement);
        db.transact([
            db.tx.settings[data?.settings?.[0]?.id || id()].update({
                user_id: user.id || 'dev-001',
                company_name: fd.get('company_name') as string,
                base_url: fd.get('base_url') as string,
                pitch: fd.get('pitch') as string,
                backstory: fd.get('backstory') as string,
                updated_at: Date.now()
            })
        ]);
        setTimeout(() => { setSaving(false); alert("Company settings locked in!"); }, 500);
    }

    if (isLoading) return <div className="p-4 text-[#818384]">Loading profile context...</div>;

    return (
        <div className="space-y-6">
            <div className="reddit-card p-4">
                <h2 className="text-lg font-medium text-[#D7DADC] mb-1">Company Profile & AI Grounding</h2>
                <p className="text-xs text-[#818384] mb-4">Teach Subramp how to talk about your product in generated posts.</p>

                <form onSubmit={handleSave} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <Label className="text-[#D7DADC]">Product Name</Label>
                            <Input name="company_name" className="reddit-input" defaultValue={localSettings.company_name} required />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-[#D7DADC]">Target Base URL</Label>
                            <Input name="base_url" className="reddit-input" defaultValue={localSettings.base_url} required />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <Label className="text-[#D7DADC]">1-Sentence Pitch</Label>
                        <Input name="pitch" className="reddit-input" defaultValue={localSettings.pitch} required />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-[#D7DADC]">Founder Backstory (AI Persona context)</Label>
                        <textarea name="backstory" className="flex min-h-[120px] w-full reddit-input" defaultValue={localSettings.backstory} required />
                    </div>

                    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded flex items-start gap-2">
                        <Activity className="text-blue-500 shrink-0 mt-0.5" size={16} />
                        <p className="text-xs text-[#D7DADC]">Your AI persona is operating at <span className="font-bold text-blue-400">92% Reddit Compliance</span> based on the current backstory tone.</p>
                    </div>

                    <div className="flex justify-end border-t border-[#343536] pt-4 mt-2">
                        <button type="submit" disabled={saving} className="reddit-btn-brand">
                            {saving ? "Saving..." : "Save Profile State"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
