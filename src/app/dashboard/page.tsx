// @ts-nocheck
"use client";

import { useState, useEffect, useRef } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { db } from "@/lib/db";
import { id } from "@instantdb/react";

const COLORS = {
  bg: "#080A0F", bgEl: "#0D1117", bgOv: "#111820", border: "#1C2530",
  brand: "#FF4500", brandGlow: "#FF6934", brandMuted: "rgba(255,69,0,0.1)",
  textPri: "#E8EDF5", textSec: "#7A8899", textMut: "#3D4D5C",
  success: "#22D3A0", warning: "#F5A623", info: "#4A9EFF", danger: "#F87171"
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&family=JetBrains+Mono:wght@400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #080A0F; color: #E8EDF5; font-family: 'DM Sans', sans-serif; }
  ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-track { background: #080A0F; } ::-webkit-scrollbar-thumb { background: #1C2530; border-radius: 2px; }
  ::selection { background: rgba(255,69,0,0.2); color: #FF6934; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse { 0%,100% { opacity:0.5; } 50% { opacity:1; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
  @keyframes bounce { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-4px); } }
  .fade-up { animation: fadeUp 0.35s ease-out forwards; }
  .pulse { animation: pulse 2s ease-in-out infinite; }
  .spin { animation: spin 0.8s linear infinite; }
  .shimmer { background: linear-gradient(90deg, #0D1117 25%, #1C2530 50%, #0D1117 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 4px; }
`;

// ── Shared primitives ──────────────────────────────────────────────────────────

const Logo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <rect width="32" height="32" rx="8" fill="#FF4500" />
    <circle cx="16" cy="16" r="9" stroke="white" strokeWidth="1.5" fill="none" opacity="0.9" />
    <circle cx="21" cy="19" r="2" fill="white" />
    <circle cx="11" cy="19" r="2" fill="white" />
    <circle cx="23" cy="13" r="1.5" fill="white" opacity="0.7" />
    <path d="M11 22.5c0-1.38 2.24-2.5 5-2.5s5 1.12 5 2.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" />
  </svg>
);

const Card = ({ children, style = {}, className = "", onClick }) => (
  <div onClick={onClick} className={className} style={{ background: COLORS.bgEl, border: `1px solid ${COLORS.border}`, borderRadius: 12, ...style }}>{children}</div>
);

const Btn = ({ children, onClick, variant = "primary", style = {}, disabled = false, size = "md" }) => {
  const pad = size === "sm" ? "6px 12px" : "9px 18px";
  const base = { display: "inline-flex", alignItems: "center", gap: 6, border: "none", borderRadius: 8, cursor: disabled ? "not-allowed" : "pointer", fontFamily: "'DM Sans',sans-serif", fontWeight: 500, transition: "all 0.18s", opacity: disabled ? 0.5 : 1, fontSize: size === "sm" ? 12 : 13.5, padding: pad, ...style };
  if (variant === "primary") return <button onClick={onClick} disabled={disabled} style={{ ...base, background: COLORS.brand, color: "white" }}
    onMouseEnter={e => { if (!disabled) e.currentTarget.style.background = COLORS.brandGlow; e.currentTarget.style.transform = "translateY(-1px)"; }}
    onMouseLeave={e => { e.currentTarget.style.background = COLORS.brand; e.currentTarget.style.transform = "translateY(0)"; }}>{children}</button>;
  return <button onClick={onClick} disabled={disabled} style={{ ...base, background: "transparent", color: COLORS.textSec, border: `1px solid ${COLORS.border}` }}
    onMouseEnter={e => { if (!disabled) { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = COLORS.textPri; } }}
    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = COLORS.textSec; }}>{children}</button>;
};

const Badge = ({ children, color = COLORS.textSec, bg = COLORS.bgOv }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 500, background: bg, color, border: `1px solid ${color}30` }}>{children}</span>
);

const ScoreBar = ({ score, color }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <div style={{ flex: 1, height: 4, borderRadius: 2, background: COLORS.border, overflow: "hidden" }}>
      <div style={{ width: `${score}%`, height: "100%", borderRadius: 2, background: color, transition: "width 1s ease" }} />
    </div>
    <span style={{ fontSize: 11, fontWeight: 600, color, minWidth: 20, textAlign: "right" }}>{score}</span>
  </div>
);

const Input = ({ value, onChange, placeholder, type = "text", style = {} }) => (
  <input value={value} onChange={onChange} type={type} placeholder={placeholder}
    style={{ width: "100%", background: "#080A0F", border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "9px 13px", fontFamily: "'DM Sans',sans-serif", fontSize: 13.5, color: COLORS.textPri, outline: "none", transition: "border 0.2s", ...style }}
    onFocus={e => e.target.style.borderColor = COLORS.brand}
    onBlur={e => e.target.style.borderColor = COLORS.border} />
);

const Textarea = ({ value, onChange, placeholder, rows = 4 }) => (
  <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
    style={{ width: "100%", background: "#080A0F", border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "9px 13px", fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: COLORS.textPri, outline: "none", resize: "none", transition: "border 0.2s" }}
    onFocus={e => e.target.style.borderColor = COLORS.brand}
    onBlur={e => e.target.style.borderColor = COLORS.border} />
);

// ── Nav items ──────────────────────────────────────────────────────────────────

const NAV = [
  { id: "dashboard", label: "Overview", icon: "▦" },
  { id: "discover", label: "Discover", icon: "⊕" },
  { id: "campaigns", label: "Post Generator", icon: "✦" },
  { id: "history", label: "Post History", icon: "☰" },
  { id: "analytics", label: "Analytics", icon: "↗" },
  { id: "settings", label: "Settings", icon: "⚙" },
];

// ── Mock data ──────────────────────────────────────────────────────────────────

const revData = [
  { d: "Jan 5", r: 120, c: 45 }, { d: "Jan 10", r: 280, c: 89 }, { d: "Jan 15", r: 650, c: 130 },
  { d: "Jan 20", r: 490, c: 108 }, { d: "Jan 25", r: 980, c: 220 }, { d: "Jan 30", r: 1240, c: 310 },
  { d: "Feb 5", r: 1820, c: 410 }, { d: "Feb 10", r: 2100, c: 450 }, { d: "Feb 15", r: 1750, c: 380 },
  { d: "Feb 20", r: 2480, c: 520 }, { d: "Feb 28", r: 3100, c: 640 },
];

const subData = [
  { n: "r/SaaS", members: 98400, avg: 24, intent: 88, risk: 28, opp: 92, tol: "high" },
  { n: "r/indiehackers", members: 45000, avg: 56, intent: 94, risk: 18, opp: 96, tol: "high" },
  { n: "r/entrepreneur", members: 1200000, avg: 45, intent: 74, risk: 42, opp: 78, tol: "medium" },
  { n: "r/startups", members: 840000, avg: 38, intent: 68, risk: 55, opp: 65, tol: "medium" },
  { n: "r/smallbusiness", members: 310000, avg: 18, intent: 76, risk: 35, opp: 72, tol: "medium" },
  { n: "r/webdev", members: 890000, avg: 29, intent: 52, risk: 72, opp: 48, tol: "low" },
];

const posts = [
  { id: 1, sub: "r/SaaS", title: "How I grew to $10K MRR by focusing on one niche (no ads)", clicks: 142, rev: 480, status: "posted", ago: "2d", body: "Six months ago I was struggling with the same problem most of you are facing — getting in front of the right audience without burning cash on ads.\n\nI tried the usual playbook: Twitter, cold outreach, SEO. Nothing was moving fast enough. Then I started treating Reddit seriously.\n\nWhat I learned: Reddit isn't a broadcast channel. It's a conversation. Once I stopped posting \"check out my product\" and started genuinely contributing, things shifted dramatically.\n\nResult: 400+ signups in 3 days from r/SaaS alone.", tone: "Story" },
  { id: 2, sub: "r/entrepreneur", title: "Tool I built to save 4 hours/week on customer research", clicks: 98, rev: 280, status: "posted", ago: "4d", body: "After spending way too much time manually monitoring forums for product mentions...", tone: "Educational" },
  { id: 3, sub: "r/startups", title: "Looking for feedback on my landing page redesign", clicks: 64, rev: 160, status: "posted", ago: "6d", body: "I've been iterating on my landing page for weeks. Would love community input...", tone: "Story" },
  { id: 4, sub: "r/indiehackers", title: "I built this after failing 3 times — here's what changed", clicks: 0, rev: 0, status: "draft", ago: null, body: "Draft post about my journey from failure to success...", tone: "Case Study" },
  { id: 5, sub: "r/webdev", title: "Check out my new developer tool", clicks: 12, rev: 0, status: "removed", ago: "10d", body: "Shameless plug but I built this...", tone: "Direct" },
];

const pieData = [
  { name: "r/SaaS", v: 1240, c: "#FF4500" }, { name: "r/entrepreneur", v: 780, c: "#4A9EFF" },
  { name: "r/startups", v: 560, c: "#22D3A0" }, { name: "r/indiehackers", v: 320, c: "#F5A623" }, { name: "other", v: 200, c: "#3D4D5C" }
];

const fmt = (n) => n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : n;
const fmtUSD = (n) => `$${n >= 1000 ? (n / 1000).toFixed(1) + "K" : n}`;

// ── AUTH PAGE ─────────────────────────────────────────────────────────────────

function AuthPage({ onAuth }) {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const refs = useRef([]);

  useEffect(() => {
    if (countdown > 0) { const t = setTimeout(() => setCountdown(c => c - 1), 1000); return () => clearTimeout(t); }
  }, [countdown]);

  const sendCode = (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep("code"); setCountdown(30); setTimeout(() => refs.current[0]?.focus(), 100); }, 1000);
  };

  const verify = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep("success"); setTimeout(() => onAuth(email), 900); }, 1200);
  };

  const handleDigit = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...code];
    if (val.length > 1) {
      val.slice(0, 6 - i).split("").forEach((d, j) => { if (i + j < 6) next[i + j] = d; });
      setCode(next);
      const ni = Math.min(i + val.length, 5);
      refs.current[ni]?.focus();
    } else {
      next[i] = val; setCode(next);
      if (val && i < 5) refs.current[i + 1]?.focus();
    }
  };

  const handleKey = (i, e) => {
    if (e.key === "Backspace" && !code[i] && i > 0) {
      refs.current[i - 1]?.focus();
      const n = [...code]; n[i - 1] = ""; setCode(n);
    }
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
  };

  useEffect(() => {
    if (step === "code" && code.every(d => d) && !loading) verify();
  }, [code, step]);

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
      {/* Background effects */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,69,0,0.07) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", inset: 0, opacity: 0.015, backgroundImage: "linear-gradient(#7A8899 1px, transparent 1px), linear-gradient(90deg, #7A8899 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
      </div>

      <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 420, padding: "0 20px" }} className="fade-up">
        {/* Brand */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <Logo size={32} /><span style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 700, color: COLORS.textPri }}>Subramp</span>
          </div>
          {step === "email" && <>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 700, color: COLORS.textPri, marginBottom: 6 }}>Welcome back</div>
            <div style={{ color: COLORS.textSec, fontSize: 14 }}>Sign in to your Reddit revenue OS</div>
          </>}
          {step === "code" && <>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 700, color: COLORS.textPri, marginBottom: 6 }}>Check your inbox</div>
            <div style={{ color: COLORS.textSec, fontSize: 14 }}>6-digit code sent to <span style={{ color: COLORS.brandGlow, fontWeight: 500 }}>{email}</span></div>
          </>}
          {step === "success" && <>
            <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(34,211,160,0.1)", border: "1px solid rgba(34,211,160,0.2)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <span style={{ color: COLORS.success, fontSize: 20 }}>✓</span>
            </div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 700, color: COLORS.textPri }}>You're in!</div>
          </>}
        </div>

        <Card style={{ padding: 32, boxShadow: "0 24px 60px rgba(0,0,0,0.5), 0 0 40px rgba(255,69,0,0.04)" }}>
          {step === "email" && (
            <form onSubmit={sendCode}>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 11, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Email address</label>
                <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" type="email" />
              </div>
              <Btn onClick={sendCode} disabled={!email || loading} style={{ width: "100%", justifyContent: "center" }}>
                {loading ? <><span className="spin" style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", display: "inline-block" }} /> Sending...</> : <>Continue with Email →</>}
              </Btn>
              <p style={{ textAlign: "center", fontSize: 12, color: COLORS.textMut, marginTop: 16 }}>No password needed — we'll verify with a code</p>
            </form>
          )}

          {step === "code" && (
            <div>
              <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 24 }}>
                {code.map((d, i) => (
                  <input key={i} ref={el => refs.current[i] = el} value={d} onChange={e => handleDigit(i, e.target.value)} onKeyDown={e => handleKey(i, e)}
                    inputMode="numeric" maxLength={6}
                    style={{
                      width: 44, height: 56, textAlign: "center", fontFamily: "'JetBrains Mono',monospace", fontSize: 22, fontWeight: 600,
                      background: "#080A0F", border: `2px solid ${d ? COLORS.brand : COLORS.border}`, borderRadius: 10, color: COLORS.textPri,
                      outline: "none", boxShadow: d ? "0 0 0 3px rgba(255,69,0,0.12)" : "none", transition: "all 0.15s"
                    }} />
                ))}
              </div>
              <Btn onClick={verify} disabled={code.some(d => !d) || loading} style={{ width: "100%", justifyContent: "center" }}>
                {loading ? <><span className="spin" style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", display: "inline-block" }} /> Verifying...</> : "Verify Code"}
              </Btn>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, paddingTop: 20, borderTop: `1px solid ${COLORS.border}` }}>
                <button onClick={() => setStep("email")} style={{ background: "none", border: "none", color: COLORS.textSec, fontSize: 12, cursor: "pointer" }}>← Change email</button>
                <button onClick={() => setCountdown(30)} disabled={countdown > 0} style={{ background: "none", border: "none", color: countdown > 0 ? COLORS.textMut : COLORS.brand, fontSize: 12, cursor: countdown > 0 ? "default" : "pointer", fontWeight: 500 }}>
                  {countdown > 0 ? `Resend in ${countdown}s` : "Resend code"}
                </button>
              </div>
            </div>
          )}

          {step === "success" && (
            <div style={{ textAlign: "center", padding: "8px 0" }}>
              <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 12 }}>
                {[0, 1, 2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.brand, animation: `bounce 0.8s ${i * 0.15}s ease-in-out infinite` }} />)}
              </div>
              <p style={{ color: COLORS.textSec, fontSize: 14 }}>Loading your dashboard...</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

// ── SIDEBAR ───────────────────────────────────────────────────────────────────

function Sidebar({ active, setPage, user, onSignOut }) {
  return (
    <aside style={{ width: 220, flexShrink: 0, display: "flex", flexDirection: "column", borderRight: `1px solid ${COLORS.border}`, background: "#080A0F", height: "100vh", position: "sticky", top: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 16px", borderBottom: `1px solid ${COLORS.border}` }}>
        <Logo size={26} />
        <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15, color: COLORS.textPri }}>Subramp</span>
        <span style={{ marginLeft: "auto", fontSize: 10, fontWeight: 600, padding: "2px 6px", borderRadius: 20, background: COLORS.brandMuted, color: COLORS.brandGlow, border: `1px solid rgba(255,69,0,0.2)` }}>β</span>
      </div>

      <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
        {NAV.map(item => {
          const isActive = active === item.id;
          return (
            <div key={item.id} onClick={() => setPage(item.id)}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "9px 11px", borderRadius: 8, marginBottom: 2,
                background: isActive ? "rgba(255,69,0,0.1)" : "transparent",
                color: isActive ? COLORS.brandGlow : COLORS.textSec,
                border: isActive ? "1px solid rgba(255,69,0,0.18)" : "1px solid transparent",
                cursor: "pointer", fontSize: 13.5, fontWeight: isActive ? 500 : 400, transition: "all 0.15s"
              }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.color = COLORS.textPri; } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = COLORS.textSec; } }}>
              <span style={{ fontSize: 13, opacity: 0.8 }}>{item.icon}</span>{item.label}
            </div>
          );
        })}

        <div style={{ borderTop: `1px solid ${COLORS.border}`, margin: "12px 0" }} />
        <div style={{ background: COLORS.bgOv, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12 }}>
          <p style={{ fontSize: 10, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>Today's Revenue</p>
          <p style={{ fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 700, color: COLORS.success }}>$0</p>
          <p style={{ fontSize: 11, color: COLORS.textMut, marginTop: 4 }}>Start a campaign →</p>
        </div>
      </nav>

      <div style={{ padding: "10px 10px", borderTop: `1px solid ${COLORS.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8, cursor: "pointer" }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg, #FF4500, #FF6934)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "white", flexShrink: 0 }}>
            {user[0].toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 12, fontWeight: 500, color: COLORS.textPri, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user}</p>
          </div>
          <button onClick={onSignOut} style={{ background: "none", border: "none", color: COLORS.textMut, cursor: "pointer", fontSize: 14, padding: 2 }}
            onMouseEnter={e => e.currentTarget.style.color = COLORS.danger} onMouseLeave={e => e.currentTarget.style.color = COLORS.textMut}>⇥</button>
        </div>
      </div>
    </aside>
  );
}

// ── DASHBOARD PAGE ─────────────────────────────────────────────────────────────

function DashboardPage() {
  const stats = [
    { label: "Total Revenue", value: "$3,100", delta: "+34%", color: COLORS.success },
    { label: "Total Clicks", value: "1.6K", delta: "+28%", color: COLORS.info },
    { label: "Active Posts", value: "12", delta: "+3", color: COLORS.brand },
    { label: "Conversion Rate", value: "4.2%", delta: "+0.8%", color: COLORS.warning },
  ];
  const CustomTip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return <div style={{ background: COLORS.bgEl, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "8px 12px" }}>
      <p style={{ fontSize: 11, color: COLORS.textMut, marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ fontSize: 12, fontWeight: 600, color: p.color }}>{p.name === "r" ? fmtUSD(p.value) : `${p.value} clicks`}</p>)}
    </div>;
  };

  return (
    <div style={{ padding: 32 }} className="fade-up">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 700, color: COLORS.textPri }}>Overview</h1>
        <p style={{ color: COLORS.textSec, fontSize: 14, marginTop: 4 }}>Your Reddit revenue at a glance</p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        {stats.map((s, i) => (
          <div key={i} style={{ background: COLORS.bgEl, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: 80, height: 80, borderRadius: "50%", background: `radial-gradient(circle, ${s.color}18, transparent 70%)` }} />
            <p style={{ fontSize: 11, color: COLORS.textSec, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>{s.label}</p>
            <p style={{ fontFamily: "'Syne',sans-serif", fontSize: 26, fontWeight: 700, color: COLORS.textPri, marginBottom: 4 }}>{s.value}</p>
            <p style={{ fontSize: 12, fontWeight: 500, color: COLORS.success }}>{s.delta} vs last period</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 16 }}>
        <Card style={{ padding: 24 }}>
          <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600, color: COLORS.textPri, marginBottom: 4 }}>Revenue Timeline</p>
          <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 20 }}>Reddit-attributed revenue over time</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FF4500" stopOpacity={0.35} /><stop offset="100%" stopColor="#FF4500" stopOpacity={0} /></linearGradient>
                <linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4A9EFF" stopOpacity={0.2} /><stop offset="100%" stopColor="#4A9EFF" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
              <XAxis dataKey="d" tick={{ fontSize: 10, fill: COLORS.textMut }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: COLORS.textMut }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTip />} />
              <Area type="monotone" dataKey="r" name="r" stroke="#FF4500" strokeWidth={2} fill="url(#gR)" />
              <Area type="monotone" dataKey="c" name="c" stroke="#4A9EFF" strokeWidth={1.5} fill="url(#gC)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.brand }} className="pulse" />
            <p style={{ fontWeight: 600, fontSize: 13, color: COLORS.textPri }}>Live Opportunities</p>
          </div>
          <p style={{ fontSize: 11, color: COLORS.textMut, marginBottom: 16 }}>Threads matching your products today</p>
          {[{ sub: "r/SaaS", n: 12, type: "looking for tools" }, { sub: "r/smallbusiness", n: 8, type: "alternatives needed" }, { sub: "r/entrepreneur", n: 6, type: "competitor mentions" }].map((o, i) => (
            <div key={i} style={{ background: COLORS.bgOv, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 12, marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 500, color: COLORS.brandGlow }}>{o.sub}</span>
                <Badge color={COLORS.brand} bg="rgba(255,69,0,0.1)">{o.n} posts</Badge>
              </div>
              <p style={{ fontSize: 11, color: COLORS.textSec }}>{o.type}</p>
            </div>
          ))}
        </Card>
      </div>

      {/* Bottom row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card style={{ padding: 20 }}>
          <p style={{ fontWeight: 600, fontSize: 13, color: COLORS.textPri, marginBottom: 16 }}>Revenue by Subreddit</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={[{ n: "r/SaaS", v: 1240 }, { n: "r/entrepreneur", v: 780 }, { n: "r/startups", v: 560 }, { n: "r/indiehackers", v: 320 }]} layout="vertical" margin={{ top: 5, right: 5, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: COLORS.textMut }} tickLine={false} />
              <YAxis type="category" dataKey="n" tick={{ fontSize: 10, fill: COLORS.textSec }} tickLine={false} width={90} />
              <Tooltip contentStyle={{ background: COLORS.bgEl, border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 12 }} formatter={v => [fmtUSD(v), "Revenue"]} />
              <Bar dataKey="v" fill="#FF4500" radius={[0, 4, 4, 0]} maxBarSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 20 }}>
          <p style={{ fontWeight: 600, fontSize: 13, color: COLORS.textPri, marginBottom: 16 }}>Recent Posts</p>
          {posts.slice(0, 4).map(p => (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, background: p.status === "posted" ? COLORS.success : COLORS.border, boxShadow: p.status === "posted" ? `0 0 6px ${COLORS.success}60` : "none" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 12, fontWeight: 500, color: COLORS.textPri, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.title}</p>
                <p style={{ fontSize: 11, color: COLORS.textMut }}>{p.sub}</p>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                {p.rev > 0 ? <p style={{ fontSize: 12, fontWeight: 600, color: COLORS.success }}>{fmtUSD(p.rev)}</p> : <Badge>{p.status}</Badge>}
                {p.ago && <p style={{ fontSize: 11, color: COLORS.textMut }}>{p.ago} ago</p>}
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ── DISCOVER PAGE ─────────────────────────────────────────────────────────────

function DiscoverPage() {
  const [form, setForm] = useState({ product: "", customer: "", url: "", price: "" });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saved, setSaved] = useState(new Set());

  const search = (e) => {
    e.preventDefault();
    if (!form.product) return;
    setLoading(true);
    setTimeout(() => { setResults([...subData].sort((a, b) => b.opp - a.opp)); setLoading(false); }, 1600);
  };

  const tolColors = { high: { bg: "rgba(34,211,160,0.1)", c: COLORS.success }, medium: { bg: "rgba(245,166,35,0.1)", c: COLORS.warning }, low: { bg: "rgba(248,113,113,0.1)", c: COLORS.danger } };

  return (
    <div style={{ padding: 32 }} className="fade-up">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 700, color: COLORS.textPri }}>Discover</h1>
        <p style={{ color: COLORS.textSec, fontSize: 14, marginTop: 4 }}>Find high-intent subreddits for your product</p>
      </div>

      <Card style={{ padding: 24, marginBottom: 20 }}>
        <form onSubmit={search}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
            <div><label style={{ display: "block", fontSize: 11, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Product *</label>
              <Input value={form.product} onChange={e => setForm(f => ({ ...f, product: e.target.value }))} placeholder="e.g. Reddit marketing tool for founders" /></div>
            <div><label style={{ display: "block", fontSize: 11, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Target Customer</label>
              <Input value={form.customer} onChange={e => setForm(f => ({ ...f, customer: e.target.value }))} placeholder="e.g. SaaS founders, indie hackers" /></div>
            <div><label style={{ display: "block", fontSize: 11, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Product URL</label>
              <Input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} placeholder="https://yourproduct.com" /></div>
            <div><label style={{ display: "block", fontSize: 11, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Price</label>
              <Input value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="e.g. $49/month" /></div>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Btn onClick={search} disabled={!form.product || loading}>
              {loading ? <><span className="spin" style={{ width: 13, height: 13, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", display: "inline-block" }} /> Analyzing...</> : "⊕ Discover Subreddits"}
            </Btn>
          </div>
        </form>
      </Card>

      {results.length > 0 && (
        <div style={{ display: "flex", gap: 16 }} className="fade-up">
          <Card style={{ flex: 1, overflow: "hidden" }}>
            <div style={{ padding: "14px 20px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <p style={{ fontWeight: 600, fontSize: 13, color: COLORS.textPri }}>{results.length} subreddits found</p>
              <p style={{ fontSize: 11, color: COLORS.textMut }}>Sorted by opportunity score</p>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
                <thead>
                  <tr>{["Subreddit", "Members", "Avg Comments", "Intent", "Risk", "Promo", "Opp.", ""].map(h => (
                    <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", color: COLORS.textMut, borderBottom: `1px solid ${COLORS.border}` }}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {results.map((s, i) => (
                    <tr key={s.n} onClick={() => setSelected(selected?.n === s.n ? null : s)} style={{ cursor: "pointer", background: selected?.n === s.n ? "rgba(255,69,0,0.05)" : "transparent", transition: "background 0.15s" }}
                      onMouseEnter={e => { if (selected?.n !== s.n) e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
                      onMouseLeave={e => { if (selected?.n !== s.n) e.currentTarget.style.background = "transparent"; }}>
                      <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}` }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(255,69,0,0.12)", color: COLORS.brand, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700 }}>{s.n[2].toUpperCase()}</div>
                          <span style={{ fontSize: 13.5, fontWeight: 500, color: COLORS.textPri }}>{s.n}</span>
                        </div>
                      </td>
                      <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}`, fontSize: 13, color: COLORS.textSec }}>{fmt(s.members)}</td>
                      <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}`, fontSize: 13, color: COLORS.textSec }}>{s.avg}</td>
                      <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}`, minWidth: 120 }}><ScoreBar score={s.intent} color={COLORS.info} /></td>
                      <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}`, minWidth: 120 }}><ScoreBar score={s.risk} color={s.risk < 30 ? COLORS.success : s.risk < 60 ? COLORS.warning : COLORS.danger} /></td>
                      <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}` }}><Badge color={tolColors[s.tol].c} bg={tolColors[s.tol].bg}>{s.tol}</Badge></td>
                      <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}`, fontSize: 14, fontWeight: 700, color: s.opp >= 80 ? COLORS.success : s.opp >= 60 ? COLORS.warning : COLORS.textSec }}>{s.opp}</td>
                      <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}` }}>
                        <button onClick={e => { e.stopPropagation(); setSaved(sv => { const n = new Set(sv); n.has(s.n) ? n.delete(s.n) : n.add(s.n); return n; }) }}
                          style={{ fontSize: 11, padding: "5px 10px", borderRadius: 6, border: `1px solid ${saved.has(s.n) ? "rgba(255,69,0,0.3)" : COLORS.border}`, background: saved.has(s.n) ? "rgba(255,69,0,0.1)" : "transparent", color: saved.has(s.n) ? COLORS.brand : COLORS.textSec, cursor: "pointer" }}>
                          {saved.has(s.n) ? "✓ Saved" : "Save"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {selected && (
            <Card style={{ width: 260, flexShrink: 0, padding: 20 }} className="fade-up">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: COLORS.textPri }}>{selected.n}</h3>
                <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", color: COLORS.textMut, cursor: "pointer", fontSize: 16 }}>✕</button>
              </div>
              <div style={{ background: COLORS.bgOv, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 12, marginBottom: 16 }}>
                <p style={{ fontSize: 10, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Policy Check</p>
                {[{ l: "Links allowed", v: selected.tol !== "low" }, { l: "Self-promo OK", v: selected.tol === "high" }, { l: "Low karma needed", v: selected.risk < 50 }].map(item => (
                  <div key={item.l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontSize: 12, color: COLORS.textSec }}>{item.l}</span>
                    <span style={{ color: item.v ? COLORS.success : COLORS.danger, fontWeight: 600 }}>{item.v ? "✓" : "✗"}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 16 }}>
                {[["Intent", selected.intent, COLORS.info], ["Risk", selected.risk, selected.risk < 30 ? COLORS.success : selected.risk < 60 ? COLORS.warning : COLORS.danger], ["Opportunity", selected.opp, COLORS.brand]].map(([l, v, c]) => (
                  <div key={l} style={{ marginBottom: 12 }}>
                    <p style={{ fontSize: 10, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>{l}</p>
                    <ScoreBar score={v} color={c} />
                  </div>
                ))}
              </div>
              <Btn style={{ width: "100%", justifyContent: "center" }}>Generate Post →</Btn>
            </Card>
          )}
        </div>
      )}

      {results.length === 0 && !loading && (
        <Card style={{ padding: 80, textAlign: "center" }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "rgba(255,69,0,0.08)", border: "1px solid rgba(255,69,0,0.12)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 28 }}>⊕</div>
          <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600, color: COLORS.textPri, marginBottom: 8 }}>Discover your audience</p>
          <p style={{ fontSize: 13, color: COLORS.textMut }}>Enter your product details to find the highest-intent subreddits</p>
        </Card>
      )}
    </div>
  );
}

// ── CAMPAIGNS / POST GENERATOR ────────────────────────────────────────────────

const TONES = [
  { v: "story", l: "Story", d: "Personal narrative" },
  { v: "educational", l: "Educational", d: "Share knowledge" },
  { v: "data", l: "Data-backed", d: "Insights-led" },
  { v: "problem-solution", l: "Problem → Solution", d: "Identify pain" },
  { v: "ama", l: "AMA Style", d: "Builds authority" },
  { v: "case-study", l: "Case Study", d: "Before/after" },
];
const SUBS = ["r/SaaS", "r/entrepreneur", "r/indiehackers", "r/startups", "r/smallbusiness", "r/webdev"];

function CampaignsPage() {
  const [form, setForm] = useState({ sub: "", product: "", url: "", tone: "story", agg: 2, ctx: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(null);

  const generate = async (e) => {
    e?.preventDefault();
    if (!form.sub || !form.product) return;
    setLoading(true); setResult(null);

    try {
      const res = await fetch("/api/generate-post", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subreddit: form.sub, product: form.product, url: form.url, tone: form.tone, aggression: form.agg, customContext: form.ctx })
      });
      const data = await res.json();
      setResult(data.post);
    } catch {
      // Demo fallback
      await new Promise(r => setTimeout(r, 1800));
      setResult({
        headline: `How ${form.product || "our tool"} helped me grow 40% without spending on ads`,
        body: `Six months ago I was stuck.\n\nEvery marketing channel felt saturated. Twitter wasn't converting. Cold email open rates were tanking. SEO was a 12-month play I couldn't afford.\n\nThen I started treating Reddit seriously — not as a broadcast channel, but as a conversation.\n\nI spent two weeks just contributing. No links, no self-promotion. Just being genuinely helpful in ${form.sub || "the community"}.\n\nThen when I did share what I built, people were receptive. Really receptive.\n\n400+ signups in 3 days. $${Math.floor(Math.random() * 5 + 2)}K in revenue attributed directly to this one post.\n\nThe key: I led with value. The product mention was almost incidental — a footnote to an actually useful post.\n\nHappy to share the exact template in the comments.`,
        ctaSuggestions: [
          "Comment 'template' and I'll DM you the exact framework I used",
          "Full case study linked in my profile bio",
          "What's your biggest challenge with organic growth? Drop it below"
        ],
        commentStrategy: `Reply to every comment in the first 2 hours. Ask follow-up questions to generate depth. Mention the product URL only when someone directly asks.`,
        riskLevel: "low",
        nativeScore: 87
      });
    }
    setLoading(false);
  };

  const copy = (text, field) => {
    navigator.clipboard?.writeText(text).catch(() => { });
    setCopied(field); setTimeout(() => setCopied(null), 2000);
  };

  const CopyBtn = ({ text, field, label = "Copy" }) => (
    <button onClick={() => copy(text, field)} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, padding: "5px 10px", borderRadius: 6, border: `1px solid ${copied === field ? "rgba(34,211,160,0.3)" : COLORS.border}`, background: copied === field ? "rgba(34,211,160,0.08)" : "transparent", color: copied === field ? COLORS.success : COLORS.textSec, cursor: "pointer", transition: "all 0.15s" }}>
      {copied === field ? "✓ Copied!" : `⧉ ${label}`}
    </button>
  );

  return (
    <div style={{ padding: 32 }} className="fade-up">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 700, color: COLORS.textPri }}>Post Generator</h1>
        <p style={{ color: COLORS.textSec, fontSize: 14, marginTop: 4 }}>Generate Reddit-native posts with Claude Sonnet</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 3fr", gap: 24 }}>
        {/* Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Card style={{ padding: 18 }}>
            <label style={{ display: "block", fontSize: 11, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Target Subreddit *</label>
            <select value={form.sub} onChange={e => setForm(f => ({ ...f, sub: e.target.value }))} style={{ width: "100%", background: "#080A0F", border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "9px 13px", fontFamily: "'DM Sans',sans-serif", fontSize: 13.5, color: COLORS.textPri, outline: "none" }}>
              <option value="">Select subreddit...</option>
              {SUBS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </Card>

          <Card style={{ padding: 18 }}>
            <label style={{ display: "block", fontSize: 11, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Product *</label>
            <Input value={form.product} onChange={e => setForm(f => ({ ...f, product: e.target.value }))} placeholder="Product name + one-line description" style={{ marginBottom: 10 }} />
            <Input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} placeholder="https://yourproduct.com" />
          </Card>

          <Card style={{ padding: 18 }}>
            <label style={{ display: "block", fontSize: 11, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Tone</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {TONES.map(t => (
                <div key={t.v} onClick={() => setForm(f => ({ ...f, tone: t.v }))} style={{ padding: 10, borderRadius: 8, border: `1px solid ${form.tone === t.v ? "rgba(255,69,0,0.3)" : COLORS.border}`, background: form.tone === t.v ? "rgba(255,69,0,0.07)" : "transparent", cursor: "pointer", transition: "all 0.15s" }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: form.tone === t.v ? COLORS.brand : COLORS.textPri }}>{t.l}</p>
                  <p style={{ fontSize: 10, color: COLORS.textMut, marginTop: 2 }}>{t.d}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card style={{ padding: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <label style={{ fontSize: 11, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em" }}>Promo Aggressiveness</label>
              <span style={{ fontSize: 12, fontWeight: 600, color: form.agg <= 2 ? COLORS.success : form.agg <= 3 ? COLORS.warning : COLORS.danger }}>
                {["", "Very Subtle", "Subtle", "Moderate", "Direct", "Very Direct"][form.agg]}
              </span>
            </div>
            <input type="range" min={1} max={5} value={form.agg} onChange={e => setForm(f => ({ ...f, agg: +e.target.value }))} style={{ width: "100%", accentColor: COLORS.brand }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: COLORS.textMut, marginTop: 4 }}>
              <span>Value-first</span><span>Direct CTA</span>
            </div>
          </Card>

          <Card style={{ padding: 18 }}>
            <label style={{ display: "block", fontSize: 11, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Extra Context</label>
            <Textarea value={form.ctx} onChange={e => setForm(f => ({ ...f, ctx: e.target.value }))} placeholder="Any angles, results, or stories to include..." rows={3} />
          </Card>

          <Btn onClick={generate} disabled={!form.sub || !form.product || loading} style={{ width: "100%", justifyContent: "center", padding: "12px 20px" }}>
            {loading ? <><span className="spin" style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", display: "inline-block" }} /> Claude is writing...</> : "✦ Generate Post"}
          </Btn>
        </div>

        {/* Output */}
        <div>
          {loading && (
            <Card style={{ padding: 40, textAlign: "center" }} className="fade-up">
              <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,69,0,0.1)", border: "1px solid rgba(255,69,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ color: COLORS.brand }}>✦</span>
                </div>
                <span style={{ color: COLORS.textSec, fontSize: 14 }}>Claude Sonnet is writing your post...</span>
              </div>
              <div style={{ maxWidth: 360, margin: "0 auto" }}>
                {[100, 80, 90, 60, 75, 85].map((w, i) => <div key={i} className="shimmer" style={{ height: 12, marginBottom: 10, width: `${w}%` }} />)}
              </div>
            </Card>
          )}

          {result && !loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }} className="fade-up">
              {/* Score badges */}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Badge color={result.riskLevel === "low" ? COLORS.success : COLORS.warning} bg={result.riskLevel === "low" ? "rgba(34,211,160,0.08)" : "rgba(245,166,35,0.08)"}>
                  ● {result.riskLevel === "low" ? "Low removal risk" : "Medium risk"}
                </Badge>
                <Badge color={COLORS.info} bg="rgba(74,158,255,0.08)">Native score: {result.nativeScore}/100</Badge>
                <div style={{ marginLeft: "auto" }}>
                  <Btn onClick={generate} variant="secondary" size="sm">↻ Regenerate</Btn>
                </div>
              </div>

              {/* Headline */}
              <Card style={{ padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <p style={{ fontSize: 10, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em" }}>Headline / Title</p>
                  <CopyBtn text={result.headline} field="headline" />
                </div>
                <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600, color: COLORS.textPri, lineHeight: 1.4, fontSize: 15 }}>{result.headline}</p>
              </Card>

              {/* Body */}
              <Card style={{ padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <p style={{ fontSize: 10, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em" }}>Post Body</p>
                  <CopyBtn text={result.body} field="body" label="Copy post" />
                </div>
                <div style={{ borderLeft: `2px solid ${COLORS.border}`, paddingLeft: 16 }}>
                  <pre style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: COLORS.textSec, whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{result.body}</pre>
                </div>
              </Card>

              {/* CTAs */}
              <Card style={{ padding: 20 }}>
                <p style={{ fontSize: 10, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 14 }}>CTA Suggestions</p>
                {result.ctaSuggestions.map((cta, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, background: COLORS.bgOv, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 12, marginBottom: 8 }}>
                    <span style={{ width: 20, height: 20, borderRadius: "50%", background: "rgba(255,69,0,0.12)", color: COLORS.brand, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                    <p style={{ fontSize: 12, color: COLORS.textSec, flex: 1 }}>{cta}</p>
                    <CopyBtn text={cta} field={`cta${i}`} />
                  </div>
                ))}
              </Card>

              {/* Comment strategy */}
              <Card style={{ padding: 20 }}>
                <p style={{ fontSize: 10, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Comment Strategy</p>
                <p style={{ fontSize: 13, color: COLORS.textSec, lineHeight: 1.6 }}>{result.commentStrategy}</p>
              </Card>

              {/* Compliance note */}
              <div style={{ borderRadius: 10, padding: 16, background: "rgba(74,158,255,0.05)", border: "1px solid rgba(74,158,255,0.12)", display: "flex", gap: 12 }}>
                <span style={{ color: COLORS.info }}>ℹ</span>
                <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5 }}>Subramp does <strong style={{ color: COLORS.textPri }}>not</strong> auto-post. Copy this manually to Reddit. Always review subreddit rules before posting.</p>
              </div>
            </div>
          )}

          {!result && !loading && (
            <Card style={{ padding: 80, textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>✦</div>
              <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600, color: COLORS.textPri, marginBottom: 8 }}>Configure and generate</p>
              <p style={{ fontSize: 13, color: COLORS.textMut }}>Fill in the form and Claude Sonnet will write a Reddit-native post tailored to your subreddit's culture</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

// ── POST HISTORY PAGE ─────────────────────────────────────────────────────────

function HistoryPage() {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [copied, setCopied] = useState(null);
  const [showRevModal, setShowRevModal] = useState(false);
  const [revAmount, setRevAmount] = useState("");
  const [postsState, setPostsState] = useState(posts);

  const filtered = postsState.filter(p => filter === "all" || p.status === filter);
  const statusCfg = {
    posted: { bg: "rgba(34,211,160,0.1)", c: COLORS.success },
    draft: { bg: "rgba(74,158,255,0.1)", c: COLORS.info },
    removed: { bg: "rgba(248,113,113,0.1)", c: COLORS.danger }
  };

  const copy = (text, id) => {
    navigator.clipboard?.writeText(text).catch(() => { });
    setCopied(id); setTimeout(() => setCopied(null), 2000);
  };

  const logRevenue = () => {
    if (!revAmount || !selected) return;
    setPostsState(prev => prev.map(p => p.id === selected.id ? { ...p, rev: p.rev + Number(revAmount) } : p));
    setSelected(prev => ({ ...prev, rev: prev.rev + Number(revAmount) }));
    setRevAmount(""); setShowRevModal(false);
  };

  return (
    <div style={{ padding: 32 }} className="fade-up">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 700, color: COLORS.textPri }}>Post History</h1>
          <p style={{ color: COLORS.textSec, fontSize: 14, marginTop: 4 }}>All posts with revenue attribution</p>
        </div>
        <Btn>+ New Post</Btn>
      </div>

      {/* Quick stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
        {[{ l: "Total Posts", v: postsState.length, c: COLORS.textSec }, { l: "Posted", v: postsState.filter(p => p.status === "posted").length, c: COLORS.success }, { l: "Total Clicks", v: postsState.reduce((s, p) => s + p.clicks, 0), c: COLORS.info }, { l: "Revenue Attributed", v: fmtUSD(postsState.reduce((s, p) => s + p.rev, 0)), c: COLORS.brand }].map(s => (
          <Card key={s.l} style={{ padding: 16 }}>
            <p style={{ fontSize: 10, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>{s.l}</p>
            <p style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 700, color: s.c }}>{s.v}</p>
          </Card>
        ))}
      </div>

      <div style={{ display: "flex", gap: 16 }}>
        <Card style={{ flex: 1, overflow: "hidden" }}>
          {/* Filters */}
          <div style={{ display: "flex", gap: 6, padding: 12, borderBottom: `1px solid ${COLORS.border}` }}>
            {["all", "posted", "draft", "removed"].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{ fontSize: 12, padding: "6px 12px", borderRadius: 6, border: `1px solid ${filter === f ? "rgba(255,69,0,0.25)" : "transparent"}`, background: filter === f ? "rgba(255,69,0,0.1)" : "transparent", color: filter === f ? COLORS.brand : COLORS.textSec, cursor: "pointer", fontWeight: filter === f ? 500 : 400, textTransform: "capitalize", fontFamily: "'DM Sans',sans-serif", transition: "all 0.15s" }}>
                {f === "all" ? `All (${postsState.length})` : `${f.charAt(0).toUpperCase() + f.slice(1)} (${postsState.filter(p => p.status === f).length})`}
              </button>
            ))}
          </div>

          <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
            <thead>
              <tr>{["Post", "Status", "Clicks", "Revenue", "Date", ""].map(h => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", color: COLORS.textMut, borderBottom: `1px solid ${COLORS.border}` }}>{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} onClick={() => setSelected(selected?.id === p.id ? null : p)} style={{ cursor: "pointer", background: selected?.id === p.id ? "rgba(255,69,0,0.04)" : "transparent", transition: "background 0.15s" }}
                  onMouseEnter={e => { if (selected?.id !== p.id) e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
                  onMouseLeave={e => { if (selected?.id !== p.id) e.currentTarget.style.background = "transparent"; }}>
                  <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}`, maxWidth: 280 }}>
                    <p style={{ fontSize: 13, fontWeight: 500, color: COLORS.textPri, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.title}</p>
                    <p style={{ fontSize: 11, color: COLORS.textMut }}>{p.sub}</p>
                  </td>
                  <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}` }}>
                    <Badge color={statusCfg[p.status].c} bg={statusCfg[p.status].bg}>● {p.status}</Badge>
                  </td>
                  <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}`, fontSize: 13, color: COLORS.textSec }}>{p.clicks}</td>
                  <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}` }}>
                    {p.rev > 0 ? <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.success }}>{fmtUSD(p.rev)}</span> : <span style={{ color: COLORS.textMut, fontSize: 13 }}>—</span>}
                  </td>
                  <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}`, fontSize: 12, color: COLORS.textMut }}>{p.ago ? `${p.ago} ago` : "—"}</td>
                  <td style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.bgEl}` }} onClick={e => e.stopPropagation()}>
                    <button onClick={() => copy(p.title + "\n\n" + p.body, p.id)} style={{ fontSize: 11, padding: "5px 10px", borderRadius: 6, border: `1px solid ${copied === p.id ? "rgba(34,211,160,0.3)" : COLORS.border}`, background: copied === p.id ? "rgba(34,211,160,0.08)" : "transparent", color: copied === p.id ? COLORS.success : COLORS.textSec, cursor: "pointer" }}>
                      {copied === p.id ? "✓" : "Copy"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        {/* Detail panel */}
        {selected && (
          <Card style={{ width: 300, flexShrink: 0, padding: 20 }} className="fade-up">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <p style={{ fontWeight: 600, fontSize: 13, color: COLORS.textPri }}>Post Details</p>
              <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", color: COLORS.textMut, cursor: "pointer" }}>✕</button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              {[{ l: "Clicks", v: selected.clicks, c: COLORS.info }, { l: "Revenue", v: selected.rev > 0 ? fmtUSD(selected.rev) : "$0", c: COLORS.success }].map(s => (
                <div key={s.l} style={{ background: COLORS.bgOv, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 12, textAlign: "center" }}>
                  <p style={{ fontSize: 11, color: COLORS.textMut, marginBottom: 4 }}>{s.l}</p>
                  <p style={{ fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 700, color: s.c }}>{s.v}</p>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 16 }}>
              {[{ l: "Subreddit", v: selected.sub, c: COLORS.brandGlow }, { l: "Tone", v: selected.tone, c: COLORS.textSec }, { l: "Status", v: selected.status, c: statusCfg[selected.status].c }].map(item => (
                <div key={item.l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 12 }}>
                  <span style={{ color: COLORS.textMut }}>{item.l}</span>
                  <span style={{ color: item.c, fontWeight: 500, textTransform: "capitalize" }}>{item.v}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: 14, marginBottom: 14 }}>
              <p style={{ fontSize: 11, color: COLORS.textSec, lineHeight: 1.6, marginBottom: 10 }}><strong style={{ color: COLORS.textPri }}>Title:</strong> {selected.title}</p>
              <p style={{ fontSize: 11, color: COLORS.textMut, lineHeight: 1.6, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical" }}>{selected.body}</p>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <Btn onClick={() => copy(selected.title + "\n\n" + selected.body, `full-${selected.id}`)} style={{ flex: 1, justifyContent: "center", fontSize: 12 }}>
                {copied === `full-${selected.id}` ? "✓ Copied!" : "Copy Full Post"}
              </Btn>
              <Btn variant="secondary" size="sm" onClick={() => setShowRevModal(true)}>+$</Btn>
            </div>

            {showRevModal && (
              <div style={{ marginTop: 14, padding: 14, background: COLORS.bgOv, border: `1px solid ${COLORS.border}`, borderRadius: 8 }}>
                <p style={{ fontSize: 11, color: COLORS.textMut, marginBottom: 8 }}>Log revenue for this post</p>
                <Input value={revAmount} onChange={e => setRevAmount(e.target.value)} placeholder="Amount in USD" style={{ marginBottom: 10 }} />
                <div style={{ display: "flex", gap: 8 }}>
                  <Btn onClick={logRevenue} size="sm" style={{ flex: 1, justifyContent: "center" }}>Log ${revAmount || "0"}</Btn>
                  <Btn variant="secondary" size="sm" onClick={() => setShowRevModal(false)}>Cancel</Btn>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}

// ── ANALYTICS PAGE ────────────────────────────────────────────────────────────

function AnalyticsPage() {
  const CustomTip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return <div style={{ background: COLORS.bgEl, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "8px 12px" }}>
      <p style={{ fontSize: 11, color: COLORS.textMut, marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ fontSize: 12, fontWeight: 600, color: p.color }}>{typeof p.value === "number" && p.name === "r" ? fmtUSD(p.value) : p.value}</p>)}
    </div>;
  };

  return (
    <div style={{ padding: 32 }} className="fade-up">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 700, color: COLORS.textPri }}>Analytics</h1>
        <p style={{ color: COLORS.textSec, fontSize: 14, marginTop: 4 }}>Revenue attribution and post performance insights</p>
      </div>

      {/* Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 14, marginBottom: 20 }}>
        {[{ l: "Total Revenue", v: "$3,100", d: "+34%" }, { l: "Total Clicks", v: "1,640", d: "+28%" }, { l: "Conversion Rate", v: "4.2%", d: "+0.8pt" }, { l: "Avg Rev/Post", v: "$258", d: "+12%" }, { l: "Best Subreddit", v: "r/SaaS", d: "$1,240" }].map(m => (
          <Card key={m.l} style={{ padding: 16 }}>
            <p style={{ fontSize: 10, color: COLORS.textMut, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>{m.l}</p>
            <p style={{ fontFamily: "'Syne',sans-serif", fontSize: 18, fontWeight: 700, color: COLORS.textPri, marginBottom: 4 }}>{m.v}</p>
            <p style={{ fontSize: 11, color: COLORS.success }}>{m.d}</p>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 16 }}>
        <Card style={{ padding: 24 }}>
          <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600, color: COLORS.textPri, marginBottom: 4 }}>Revenue & Clicks Timeline</p>
          <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 20 }}>Attribution by Reddit activity</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="ga1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FF4500" stopOpacity={0.35} /><stop offset="100%" stopColor="#FF4500" stopOpacity={0} /></linearGradient>
                <linearGradient id="ga2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4A9EFF" stopOpacity={0.2} /><stop offset="100%" stopColor="#4A9EFF" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
              <XAxis dataKey="d" tick={{ fontSize: 10, fill: COLORS.textMut }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: COLORS.textMut }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTip />} />
              <Area type="monotone" dataKey="r" name="r" stroke="#FF4500" strokeWidth={2} fill="url(#ga1)" />
              <Area type="monotone" dataKey="c" name="c" stroke="#4A9EFF" strokeWidth={1.5} fill="url(#ga2)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 24 }}>
          <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600, color: COLORS.textPri, marginBottom: 4 }}>By Subreddit</p>
          <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 16 }}>Revenue distribution</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={78} dataKey="v" labelLine={false}>
                {pieData.map((e, i) => <Cell key={i} fill={e.c} />)}
              </Pie>
              <Tooltip contentStyle={{ background: COLORS.bgEl, border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 12 }} formatter={v => [fmtUSD(v)]} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ marginTop: 8 }}>
            {pieData.map(s => (
              <div key={s.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, fontSize: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: s.c, display: "inline-block" }} /><span style={{ color: COLORS.textSec }}>{s.name}</span></div>
                <span style={{ fontWeight: 500, color: COLORS.textPri }}>{fmtUSD(s.v)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card style={{ padding: 24 }}>
          <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600, color: COLORS.textPri, marginBottom: 4 }}>Tone Performance</p>
          <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 20 }}>Avg revenue per post by tone type</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={[{ n: "Story", v: 355 }, { n: "Educational", v: 196 }, { n: "Data", v: 253 }, { n: "Problem→Sol", v: 160 }, { n: "Case Study", v: 150 }]} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
              <XAxis dataKey="n" tick={{ fontSize: 10, fill: COLORS.textMut }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: COLORS.textMut }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: COLORS.bgEl, border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 12 }} formatter={v => [fmtUSD(v), "Avg Rev/Post"]} />
              <Bar dataKey="v" fill="#FF4500" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 24 }}>
          <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600, color: COLORS.textPri, marginBottom: 4 }}>Subreddit ROI Ranking</p>
          <p style={{ fontSize: 12, color: COLORS.textSec, marginBottom: 20 }}>Revenue vs posts ratio</p>
          <div>
            {[{ n: "r/SaaS", posts: 4, rev: 1240, roi: 87 }, { n: "r/entrepreneur", posts: 3, rev: 780, roi: 62 }, { n: "r/startups", posts: 5, rev: 560, roi: 43 }, { n: "r/indiehackers", posts: 2, rev: 320, roi: 31 }, { n: "r/smallbusiness", posts: 3, rev: 200, roi: 22 }].map((s, i) => (
              <div key={s.n} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <span style={{ width: 20, height: 20, borderRadius: "50%", background: "rgba(255,69,0,0.1)", color: COLORS.brand, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 12, fontWeight: 500, color: COLORS.textPri }}>{s.n}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.success }}>{fmtUSD(s.rev)}</span>
                  </div>
                  <div style={{ height: 4, background: COLORS.border, borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ width: `${s.roi}%`, height: "100%", background: i === 0 ? "#FF4500" : i === 1 ? "#4A9EFF" : "#22D3A0", borderRadius: 2, transition: "width 1s ease" }} />
                  </div>
                </div>
                <span style={{ fontSize: 11, color: COLORS.textMut, flexShrink: 0 }}>{s.posts} posts</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ── SETTINGS PAGE ─────────────────────────────────────────────────────────────

function SettingsPage({ user }) {
  const [notifs, setNotifs] = useState({ weekly: true, opps: true, rev: true, shadow: false });
  const [saved, setSaved] = useState(null);
  const save = (k) => { setSaved(k); setTimeout(() => setSaved(null), 2000); };

  return (
    <div style={{ padding: 32, maxWidth: 640 }} className="fade-up">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 700, color: COLORS.textPri }}>Settings</h1>
        <p style={{ color: COLORS.textSec, fontSize: 14, marginTop: 4 }}>Configure integrations and preferences</p>
      </div>

      {/* Account */}
      <Card style={{ padding: 24, marginBottom: 16 }}>
        <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 13, color: COLORS.textPri, marginBottom: 16 }}>Account</p>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: 16, background: COLORS.bgOv, border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 16 }}>
          <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg,#FF4500,#FF6934)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: "white", flexShrink: 0 }}>{user[0].toUpperCase()}</div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 13, fontWeight: 500, color: COLORS.textPri }}>{user}</p>
            <p style={{ fontSize: 11, color: COLORS.textMut }}>Free plan · 3 post generations remaining</p>
          </div>
          <Btn size="sm">Upgrade to Pro</Btn>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
          {[{ n: "Free", p: "$0", f: ["5 searches", "3 gens", "Basic analytics"] }, { n: "Growth", p: "$49/mo", f: ["Unlimited searches", "Revenue tracking", "5 campaigns"] }, { n: "Pro", p: "$99/mo", f: ["Everything", "Sentiment scanning", "Weekly AI reports"], best: true }].map(plan => (
            <div key={plan.n} style={{ padding: 14, borderRadius: 10, border: `1px solid ${plan.best ? "rgba(255,69,0,0.25)" : COLORS.border}`, background: plan.best ? "rgba(255,69,0,0.05)" : "transparent" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.textPri }}>{plan.n}</span>
                {plan.best && <Badge color={COLORS.brandGlow} bg={COLORS.brandMuted}>BEST</Badge>}
              </div>
              <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: COLORS.textPri, marginBottom: 10 }}>{plan.p}</p>
              {plan.f.map(f => <p key={f} style={{ fontSize: 11, color: COLORS.textMut, marginBottom: 4 }}>✓ {f}</p>)}
            </div>
          ))}
        </div>
      </Card>

      {/* Integrations */}
      <Card style={{ padding: 24, marginBottom: 16 }}>
        <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 13, color: COLORS.textPri, marginBottom: 20 }}>Integrations</p>
        {[{ k: "stripe", icon: "S", name: "Stripe", desc: "Automatic revenue attribution from payments", col: "#635BFF" }, { k: "reddit", icon: "R", name: "Reddit API", desc: "Live subreddit data and real metrics", col: "#FF4500" }].map((int, idx) => (
          <div key={int.k}>
            {idx > 0 && <div style={{ borderTop: `1px solid ${COLORS.border}`, margin: "20px 0" }} />}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: `${int.col}20`, border: `1px solid ${int.col}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: int.col }}>{int.icon}</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: COLORS.textPri }}>{int.name}</p>
                <p style={{ fontSize: 11, color: COLORS.textMut }}>{int.desc}</p>
              </div>
              <Badge>Not connected</Badge>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <Input placeholder={int.k === "stripe" ? "sk_live_..." : "Client ID / Secret"} style={{ flex: 1 }} />
              <Btn onClick={() => save(int.k)} size="sm">{saved === int.k ? "✓ Saved" : "Connect"}</Btn>
            </div>
          </div>
        ))}
      </Card>

      {/* Notifications */}
      <Card style={{ padding: 24, marginBottom: 16 }}>
        <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 13, color: COLORS.textPri, marginBottom: 16 }}>Notifications</p>
        {[{ k: "weekly", l: "Weekly performance report", d: "AI-generated summary every Monday" }, { k: "opps", l: "Daily opportunity alerts", d: "Threads matching your products" }, { k: "rev", l: "Revenue attribution alerts", d: "When a Reddit click converts" }, { k: "shadow", l: "Shadowban detection", d: "If your post becomes invisible" }].map(item => (
          <div key={item.k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div><p style={{ fontSize: 13, color: COLORS.textPri }}>{item.l}</p><p style={{ fontSize: 11, color: COLORS.textMut }}>{item.d}</p></div>
            <div onClick={() => setNotifs(prev => ({ ...prev, [item.k]: !prev[item.k] }))} style={{ width: 40, height: 22, borderRadius: 11, background: notifs[item.k] ? COLORS.brand : COLORS.border, cursor: "pointer", position: "relative", transition: "background 0.2s", flexShrink: 0 }}>
              <div style={{ position: "absolute", top: 2, left: notifs[item.k] ? 20 : 2, width: 18, height: 18, borderRadius: "50%", background: "white", transition: "left 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.3)" }} />
            </div>
          </div>
        ))}
      </Card>

      <div style={{ padding: 16, borderRadius: 10, background: "rgba(74,158,255,0.05)", border: "1px solid rgba(74,158,255,0.12)", display: "flex", gap: 12 }}>
        <span style={{ color: COLORS.info, flexShrink: 0 }}>🛡</span>
        <div>
          <p style={{ fontSize: 13, fontWeight: 600, color: COLORS.textPri, marginBottom: 4 }}>Compliance-First Platform</p>
          <p style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.5 }}>Subramp does <strong style={{ color: COLORS.textPri }}>not</strong> auto-post to Reddit. All content is manually copied and posted by you. You are responsible for following subreddit rules.</p>
        </div>
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────

export default function App() {
  const [authed, setAuthed] = useState(false);
  const [user, setUser] = useState("");
  const [page, setPage] = useState("dashboard");

  if (!authed) return (
    <>
      <style>{css}</style>
      <AuthPage onAuth={(email) => { setUser(email); setAuthed(true); }} />
    </>
  );

  const pages = {
    dashboard: <DashboardPage />,
    discover: <DiscoverPage />,
    campaigns: <CampaignsPage />,
    history: <HistoryPage />,
    analytics: <AnalyticsPage />,
    settings: <SettingsPage user={user} />,
  };

  return (
    <>
      <style>{css}</style>
      <div style={{ display: "flex", minHeight: "100vh", background: COLORS.bg }}>
        <Sidebar active={page} setPage={setPage} user={user} onSignOut={() => setAuthed(false)} />
        <main style={{ flex: 1, overflowY: "auto", maxHeight: "100vh" }}>
          {pages[page]}
        </main>
      </div>
    </>
  );
}
