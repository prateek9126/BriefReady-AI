import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  HelpCircle,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  MessageSquare,
} from 'lucide-react';

const GROUNDING_LINKS = [
  { id: 'login', label: 'user login', fact: 'User Login', quote: '“user login”', color: 'emerald' },
  {
    id: 'payment',
    label: 'payment gateway',
    fact: 'Payment Gateway',
    quote: '“payment gateway”',
    color: 'emerald',
  },
  {
    id: 'catalog',
    label: 'browse items',
    fact: 'Product Catalog',
    quote: '“browse items”',
    color: 'emerald',
  },
  {
    id: 'timeline',
    label: 'quickly / ASAP',
    fact: 'Vague Timeline',
    quote: '“quickly”, “ASAP”, “very soon”',
    color: 'amber',
  },
  {
    id: 'scope',
    label: 'some pages',
    fact: 'Undefined Scope',
    quote: '“some pages”',
    color: 'amber',
  },
];

export default function HeroSection({ onStartAudit, onWatchDemo }) {
  const [focusedId, setFocusedId] = useState(null);
  const [screenMode, setScreenMode] = useState('audit'); // 'audit' (Image 1) | 'workspace' (Image 2 preview)

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#060B10] pt-14 sm:pt-20 pb-24 sm:pb-32"
    >
      {/* Background Atmospheres: Grid + Left Emerald Glow + Right Purple/Blue Glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="hero-grid-pattern absolute inset-0" />
        <div className="absolute -top-28 -left-36 w-[620px] h-[620px] rounded-full bg-emerald-500/20 blur-[125px]" />
        <div className="absolute -top-20 -right-32 w-[640px] h-[620px] rounded-full bg-indigo-600/20 blur-[135px]" />
        <div className="absolute top-36 right-1/4 w-[420px] h-[420px] rounded-full bg-purple-600/14 blur-[120px]" />
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[900px] h-[360px] rounded-full bg-gradient-to-r from-emerald-500/18 via-teal-500/10 to-purple-500/20 blur-[110px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/70 border border-emerald-400/35 text-emerald-200 text-xs sm:text-sm font-medium shadow-[0_0_30px_rgba(16,185,129,0.2)] mb-6">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>Grounded AI Client Audit Engine</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.05]">
            BriefReady
          </h1>

          <p className="mt-4 text-xl sm:text-2xl lg:text-[28px] font-semibold tracking-tight text-slate-100 leading-snug">
            From Messy Client Chats to{' '}
            <span className="animate-gradient-x bg-gradient-to-r from-emerald-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
              Grounded, Actionable Briefs.
            </span>
          </p>

          <p className="mt-5 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Stop scope creep before it starts. Extract, audit and verify project requirements directly
            from raw client communication with evidence-grounded AI and automated client feedback
            loops.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <motion.button
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="button"
              onClick={onStartAudit}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-[#051B14] font-semibold text-sm sm:text-base shadow-[0_14px_34px_rgba(16,185,129,0.34)] hover:brightness-110 transition cursor-pointer"
            >
              <span>Start Free Audit</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="button"
              onClick={onWatchDemo}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 backdrop-blur-md text-white font-medium text-sm sm:text-base transition cursor-pointer"
            >
              <span>Watch 2-Min Demo</span>
              <Play className="w-4 h-4 fill-current" />
            </motion.button>
          </div>

          <p className="mt-5 text-xs sm:text-sm text-slate-400">
            Evidence-Anchored Project Brief Review &amp; Scoping Pipeline · Built for freelancers,
            contractors &amp; digital agencies
          </p>
        </motion.div>

        {/* Realistic Laptop Mockup + Floating Glass Cards */}
        <motion.div
          initial={{ opacity: 0, y: 34 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.15, ease: 'easeOut' }}
          className="relative max-w-5xl mx-auto mt-12 sm:mt-16"
        >
          {/* Floating Left Glass Card */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden lg:flex items-center gap-3 absolute -left-10 bottom-14 z-20 px-4 py-3 rounded-2xl bg-[#0D1820]/85 backdrop-blur-xl border border-emerald-400/25 shadow-[0_22px_45px_rgba(0,0,0,0.65)]"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">100% Quote-Anchored</div>
              <div className="text-[11px] text-slate-400">Zero AI guesswork or hallucination</div>
            </div>
          </motion.div>

          {/* Floating Right Glass Card */}
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden lg:flex items-center gap-3 absolute -right-10 top-20 z-20 px-4 py-3 rounded-2xl bg-[#0D1820]/85 backdrop-blur-xl border border-purple-400/30 shadow-[0_22px_45px_rgba(0,0,0,0.65)]"
          >
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">Scope v1.0 Ready</div>
              <div className="text-[11px] text-slate-400">38% Confirmed · 3 Gaps Flagged</div>
            </div>
          </motion.div>

          {/* Laptop Screen Bezel */}
          <div className="rounded-t-[26px] rounded-b-xl bg-gradient-to-b from-[#232D36] via-[#131B22] to-[#0B1116] p-2.5 sm:p-3.5 border border-white/15 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.9),0_0_0_1px_rgba(16,185,129,0.12)]">
            {/* Camera Notch */}
            <div className="w-24 h-3.5 mx-auto -mt-2.5 mb-2 rounded-b-lg bg-[#070B0E] flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-700 ring-1 ring-white/10" />
            </div>

            {/* Screen Container */}
            <div className="rounded-xl overflow-hidden border border-white/10 bg-[#0B1319]">
              {/* Mockup App Top Bar */}
              <div className="px-4 py-2.5 bg-[#0F1921] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>BriefReady</span>
                  </div>

                  <div className="inline-flex items-center p-0.5 rounded-lg bg-white/[0.05] border border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setScreenMode('audit')}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition cursor-pointer ${
                        screenMode === 'audit'
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Evidence Trace
                    </button>
                    <button
                      type="button"
                      onClick={() => setScreenMode('workspace')}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition cursor-pointer ${
                        screenMode === 'workspace'
                          ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-400/30'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Dashboard View
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/25 text-[11px] text-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Strict Fact-Only Audit
                  </span>
                  <button
                    type="button"
                    onClick={onStartAudit}
                    className="px-2.5 py-1 rounded-md bg-emerald-500 hover:bg-emerald-400 text-[#042117] text-[11px] font-bold transition cursor-pointer"
                  >
                    + New Audit
                  </button>
                </div>
              </div>

              {/* Screen Body */}
              {screenMode === 'audit' ? (
                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                  {/* Left: Original Client Message + Grounding Spans */}
                  <div className="md:col-span-5 rounded-xl bg-[#101C24] border border-white/[0.08] p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                          <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                          Original Client Message
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-400">
                          Raw Chat
                        </span>
                      </div>

                      <div className="rounded-lg bg-[#081016] border border-white/[0.06] p-3 text-xs leading-relaxed text-slate-300">
                        “Hi, we need to build an e-commerce website{' '}
                        <button
                          type="button"
                          onMouseEnter={() => setFocusedId('timeline')}
                          onMouseLeave={() => setFocusedId(null)}
                          className={`px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/35 cursor-pointer ${
                            focusedId === 'timeline' ? 'ring-2 ring-amber-400' : ''
                          }`}
                        >
                          quickly
                        </button>
                        . It should have{' '}
                        <button
                          type="button"
                          onMouseEnter={() => setFocusedId('scope')}
                          onMouseLeave={() => setFocusedId(null)}
                          className={`px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/35 cursor-pointer ${
                            focusedId === 'scope' ? 'ring-2 ring-amber-400' : ''
                          }`}
                        >
                          some pages
                        </button>
                        ,{' '}
                        <button
                          type="button"
                          onMouseEnter={() => setFocusedId('login')}
                          onMouseLeave={() => setFocusedId(null)}
                          className={`px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 cursor-pointer ${
                            focusedId === 'login' ? 'ring-2 ring-emerald-400' : ''
                          }`}
                        >
                          user login
                        </button>
                        , a{' '}
                        <button
                          type="button"
                          onMouseEnter={() => setFocusedId('payment')}
                          onMouseLeave={() => setFocusedId(null)}
                          className={`px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 cursor-pointer ${
                            focusedId === 'payment' ? 'ring-2 ring-emerald-400' : ''
                          }`}
                        >
                          payment gateway
                        </button>
                        , and{' '}
                        <button
                          type="button"
                          onMouseEnter={() => setFocusedId('catalog')}
                          onMouseLeave={() => setFocusedId(null)}
                          className={`px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 cursor-pointer ${
                            focusedId === 'catalog' ? 'ring-2 ring-emerald-400' : ''
                          }`}
                        >
                          browse items
                        </button>{' '}
                        ASAP. Need it live very soon. Thanks!”
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                        Hover Phrases to Trace Grounding
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {GROUNDING_LINKS.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setFocusedId(item.id)}
                            onMouseLeave={() => setFocusedId(null)}
                            className={`text-[11px] font-medium px-2 py-1 rounded-md border transition cursor-pointer ${
                              item.color === 'emerald'
                                ? 'bg-emerald-500/12 border-emerald-400/30 text-emerald-300'
                                : 'bg-amber-500/12 border-amber-400/30 text-amber-300'
                            } ${focusedId === item.id ? 'scale-105 ring-1 ring-white/50' : ''}`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Center Visual Connectors (Desktop) */}
                  <div className="hidden md:flex md:col-span-1 items-center justify-center relative">
                    <svg className="w-full h-56 overflow-visible" viewBox="0 0 60 220" fill="none">
                      {[
                        { id: 'login', y1: 35, y2: 28, color: '#34D399' },
                        { id: 'payment', y1: 72, y2: 64, color: '#34D399' },
                        { id: 'catalog', y1: 108, y2: 100, color: '#34D399' },
                        { id: 'timeline', y1: 152, y2: 156, color: '#FBBF24' },
                        { id: 'scope', y1: 184, y2: 192, color: '#FBBF24' },
                      ].map((line) => {
                        const isActive = !focusedId || focusedId === line.id;
                        return (
                          <g key={line.id} opacity={isActive ? 0.95 : 0.18}>
                            <path
                              d={`M 0 ${line.y1} C 28 ${line.y1}, 32 ${line.y2}, 60 ${line.y2}`}
                              stroke={line.color}
                              strokeWidth={focusedId === line.id ? 2.6 : 1.7}
                              strokeLinecap="round"
                            />
                            <circle cx="2" cy={line.y1} r="2.6" fill={line.color} />
                            <circle cx="58" cy={line.y2} r="2.6" fill={line.color} />
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Right: Confirmed Facts, Unclear Terms & Missing Decisions */}
                  <div className="md:col-span-6 space-y-3">
                    <div className="rounded-xl bg-[#101C24] border border-white/[0.08] p-3.5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          Confirmed Facts (Exact Quotes)
                        </span>
                        <span className="text-[10px] text-emerald-300 font-medium">3 Verified</span>
                      </div>
                      <div className="space-y-1.5">
                        {GROUNDING_LINKS.filter((g) => g.color === 'emerald').map((item) => (
                          <div
                            key={item.id}
                            onMouseEnter={() => setFocusedId(item.id)}
                            onMouseLeave={() => setFocusedId(null)}
                            className={`flex items-center justify-between px-2.5 py-2 rounded-lg bg-emerald-500/10 border transition ${
                              focusedId === item.id
                                ? 'border-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                                : 'border-emerald-500/25'
                            }`}
                          >
                            <div>
                              <div className="text-xs font-semibold text-white">{item.fact}</div>
                              <div className="text-[11px] text-emerald-200/80">
                                Confirmed: {item.quote}
                              </div>
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 font-medium">
                              Quoted
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[#101C24] border border-white/[0.08] p-3">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-white mb-2">
                          <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
                          Unclear Terms
                        </div>
                        <div className="space-y-1.5">
                          {GROUNDING_LINKS.filter((g) => g.color === 'amber').map((item) => (
                            <div
                              key={item.id}
                              onMouseEnter={() => setFocusedId(item.id)}
                              onMouseLeave={() => setFocusedId(null)}
                              className={`p-2 rounded-lg bg-amber-500/10 border text-[11px] transition ${
                                focusedId === item.id ? 'border-amber-400' : 'border-amber-500/25'
                              }`}
                            >
                              <div className="font-semibold text-amber-100">{item.fact}</div>
                              <div className="text-amber-200/75">{item.quote}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#101C24] border border-white/[0.08] p-3">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-white mb-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                          Missing Decisions
                        </div>
                        <div className="space-y-1.5 text-[11px]">
                          <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/25 flex items-center justify-between gap-2">
                            <span className="text-rose-100 font-medium">Hosting &amp; Domain</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200">
                              Promote
                            </span>
                          </div>
                          <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/25 flex items-center justify-between gap-2">
                            <span className="text-rose-100 font-medium">Payment Provider</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200">
                              Promote
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Image 2 Light-Mode Internal Workspace Preview inside Laptop */
                <div className="bg-[#F4F6FA] text-slate-900 p-4 grid grid-cols-1 md:grid-cols-12 gap-3.5">
                  <div className="md:col-span-3 rounded-xl bg-white border border-slate-200 p-3 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 font-bold text-xs text-slate-900 mb-2.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        <span>BriefReady</span>
                      </div>
                      <div className="w-full py-1.5 rounded-lg bg-emerald-500 text-white text-[11px] font-semibold text-center mb-3">
                        + New Audit
                      </div>
                      <div className="space-y-1 text-[11px]">
                        <div className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold flex justify-between">
                          <span>Active Audit</span>
                          <span>Live</span>
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg text-slate-600 flex justify-between">
                          <span>Living Brief</span>
                          <span className="text-slate-400">v1.0</span>
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg text-slate-600 flex justify-between">
                          <span>Question Queue</span>
                          <span className="text-amber-600 font-semibold">4</span>
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg text-slate-600 flex justify-between">
                          <span>Scope-Shield Diff</span>
                          <span className="text-slate-400">v1.2</span>
                        </div>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-500">
                      Alex Carter · Freelance Builder
                    </div>
                  </div>

                  <div className="md:col-span-9 space-y-3">
                    <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-slate-900">E-Commerce Web Portal</div>
                        <span className="inline-block text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                          Strict Fact-Only Audit
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600">
                        <strong className="text-slate-900">Completeness:</strong> 38% Confirmed | 24%
                        Unclear | 38% Missing
                      </div>
                      <div className="flex gap-2">
                        <span className="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700">
                          Lock Scope v1.0
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-semibold">
                          Export Brief
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-white border border-slate-200 p-3 text-xs">
                        <div className="font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-slate-500" />
                          Original Client Message
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          “Hi, we need to build an e-commerce website{' '}
                          <span className="bg-amber-100 text-amber-800 px-1 rounded">quickly</span>. It
                          should have{' '}
                          <span className="bg-amber-100 text-amber-800 px-1 rounded">some pages</span>,{' '}
                          <span className="bg-emerald-100 text-emerald-800 px-1 rounded">
                            user login
                          </span>
                          , a{' '}
                          <span className="bg-emerald-100 text-emerald-800 px-1 rounded">
                            payment gateway
                          </span>
                          , and{' '}
                          <span className="bg-emerald-100 text-emerald-800 px-1 rounded">
                            browse items
                          </span>{' '}
                          ASAP.”
                        </p>
                      </div>

                      <div className="rounded-xl bg-white border border-slate-200 p-3 text-xs space-y-2">
                        <div className="font-bold text-slate-800">Client Question Generator</div>
                        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-700">
                          “What is your target launch timeline?” · ○ 2 weeks · ○ 4–6 weeks · ○ Flexible
                        </div>
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="text-indigo-600 font-semibold">WhatsApp / Slack Ready</span>
                          <span className="px-2 py-0.5 rounded border border-slate-200 text-slate-700 font-medium">
                            Copy Prompt
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Laptop Base Lip */}
          <div className="mx-auto w-[96%] h-3.5 rounded-b-2xl bg-gradient-to-b from-[#2A353F] to-[#11181F] border-x border-b border-white/10 shadow-2xl relative">
            <div className="w-24 h-1.5 mx-auto rounded-b-md bg-white/15" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
