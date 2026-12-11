import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  HelpCircle,
  Lock,
  MessageSquare,
  Play,
  ShieldCheck,
  Sparkles,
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
  const [screenMode, setScreenMode] = useState('audit'); // 'audit' | 'workspace'

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-white via-[#F6F8FC] to-[#F6F8FC] dark:bg-[#060B10] dark:from-[#060B10] dark:via-[#060B10] dark:to-[#060B10] pt-12 sm:pt-16 pb-20 sm:pb-24 transition-colors duration-200"
    >
      {/* Background Atmospheres: Very faint grid + Subtle Mint & Lavender washes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="hero-grid-pattern absolute inset-0" />
        <div className="absolute -top-32 -left-32 w-[560px] h-[520px] rounded-full bg-emerald-200/35 blur-[110px] dark:bg-emerald-500/20 dark:blur-[125px]" />
        <div className="absolute -top-24 -right-32 w-[580px] h-[520px] rounded-full bg-indigo-200/35 blur-[115px] dark:bg-indigo-600/20 dark:blur-[135px]" />
        <div className="hidden dark:block absolute top-36 right-1/4 w-[420px] h-[420px] rounded-full bg-purple-600/14 blur-[120px]" />
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[820px] h-[320px] rounded-full bg-gradient-to-r from-emerald-100/50 via-teal-50/30 to-indigo-100/50 blur-[95px] dark:from-emerald-500/18 dark:via-teal-500/10 dark:to-purple-500/20 dark:blur-[110px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[#059669] text-xs sm:text-sm font-semibold shadow-[0_1px_3px_rgba(5,150,105,0.08)] dark:bg-emerald-950/70 dark:border-emerald-400/35 dark:text-emerald-200 dark:shadow-[0_0_30px_rgba(16,185,129,0.2)] mb-5">
            <Sparkles className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-300" />
            <span>Grounded AI Client Audit Engine</span>
          </div>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#0F172A] dark:text-white leading-[1.04]">
            BriefReady
          </h1>

          <p className="mt-4 font-display text-xl sm:text-2xl lg:text-[28px] font-bold tracking-tight text-[#0F172A] dark:text-slate-100 leading-snug">
            From Messy Client Chats to{' '}
            <span className="animate-gradient-x bg-gradient-to-r from-[#059669] via-teal-600 to-[#6366F1] dark:from-emerald-400 dark:via-cyan-300 dark:to-purple-400 bg-clip-text text-transparent">
              Grounded, Actionable Briefs.
            </span>
          </p>

          <p className="mt-4 text-base sm:text-lg text-[#64748B] dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Stop scope creep before it starts. Extract, audit and verify project requirements directly
            from raw client communication with evidence-grounded AI and automated client feedback
            loops.
          </p>

          {/* CTA Buttons */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={onStartAudit}
              className="inline-flex items-center gap-2.5 px-6.5 py-3.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-sm sm:text-base shadow-[0_8px_22px_-4px_rgba(5,150,105,0.38)] hover:shadow-[0_12px_28px_-4px_rgba(5,150,105,0.45)] hover:-translate-y-0.5 transition-all duration-150 dark:bg-gradient-to-r dark:from-emerald-500 dark:to-teal-500 dark:text-[#051B14] dark:shadow-[0_14px_34px_rgba(16,185,129,0.34)] cursor-pointer"
            >
              <span>Start Free Audit</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onWatchDemo}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] hover:border-slate-300 text-[#0F172A] font-semibold text-sm sm:text-base shadow-[0_2px_10px_rgba(15,23,42,0.06)] hover:-translate-y-0.5 transition-all duration-150 dark:bg-white/[0.06] dark:hover:bg-white/[0.11] dark:border-white/15 dark:text-white cursor-pointer"
            >
              <span>Watch 2-Min Demo</span>
              <Play className="w-4 h-4 text-[#6366F1] dark:text-white fill-current" />
            </button>
          </div>

          <p className="mt-4 text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
            Evidence-Anchored Project Brief Review &amp; Scoping Pipeline · Built for freelancers,
            contractors &amp; digital agencies
          </p>
        </motion.div>

        {/* Realistic Laptop Mockup + Subtle Floating Status Pills */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: 'easeOut' }}
          className="relative max-w-5xl mx-auto mt-10 sm:mt-14"
        >
          {/* Floating Left Card */}
          <div className="hidden lg:flex items-center gap-3 absolute -left-8 bottom-14 z-20 px-4 py-3 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E2E8F0] shadow-[0_14px_34px_-8px_rgba(15,23,42,0.12)] dark:bg-[#0D1820]/90 dark:border-emerald-400/25 dark:shadow-[0_22px_45px_rgba(0,0,0,0.65)] transition-transform duration-200 hover:-translate-y-0.5">
            <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-emerald-200 flex items-center justify-center text-[#059669] dark:bg-emerald-500/20 dark:border-emerald-400/30 dark:text-emerald-300">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#0F172A] dark:text-white">
                100% Quote-Anchored
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                Zero AI guesswork or hallucination
              </div>
            </div>
          </div>

          {/* Floating Right Card */}
          <div className="hidden lg:flex items-center gap-3 absolute -right-8 top-20 z-20 px-4 py-3 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E2E8F0] shadow-[0_14px_34px_-8px_rgba(15,23,42,0.12)] dark:bg-[#0D1820]/90 dark:border-purple-400/30 dark:shadow-[0_22px_45px_rgba(0,0,0,0.65)] transition-transform duration-200 hover:-translate-y-0.5">
            <div className="w-9 h-9 rounded-xl bg-[#EEF2FF] border border-indigo-200 flex items-center justify-center text-[#6366F1] dark:bg-purple-500/20 dark:border-purple-400/30 dark:text-purple-300">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#0F172A] dark:text-white">
                Scope v1.0 Ready
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                38% Confirmed · 3 Gaps Flagged
              </div>
            </div>
          </div>

          {/* Laptop Screen Bezel (Silver Aluminum in Light Mode, Anodized Slate in Dark Mode) */}
          <div className="rounded-t-[26px] rounded-b-xl bg-gradient-to-b from-[#E2E8F0] via-[#CBD5E1] to-[#94A3B8] dark:from-[#232D36] dark:via-[#131B22] dark:to-[#0B1116] p-2.5 sm:p-3.5 border border-slate-300/80 dark:border-white/15 shadow-[0_32px_80px_-18px_rgba(15,23,42,0.18),0_8px_24px_-6px_rgba(15,23,42,0.08)] dark:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.9)]">
            {/* Camera Notch */}
            <div className="w-24 h-3.5 mx-auto -mt-2.5 mb-2 rounded-b-lg bg-[#CBD5E1] dark:bg-[#070B0E] flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500 dark:bg-slate-700" />
            </div>

            {/* Screen Container */}
            <div className="rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-white/10 bg-[#F6F8FC] dark:bg-[#0B1319]">
              {/* Mockup App Top Bar */}
              <div className="px-4 py-2.5 bg-white dark:bg-[#0F1921] border-b border-[#E2E8F0] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] dark:text-white">
                    <ShieldCheck className="w-4 h-4 text-[#059669] dark:text-emerald-400" />
                    <span>BriefReady</span>
                  </div>

                  <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F6F8FC] border border-[#E2E8F0] dark:bg-white/[0.05] dark:border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setScreenMode('audit')}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all duration-150 cursor-pointer ${
                        screenMode === 'audit'
                          ? 'bg-[#ECFDF5] text-[#059669] border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/30'
                          : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white border border-transparent'
                      }`}
                    >
                      Audit Overview
                    </button>
                    <button
                      type="button"
                      onClick={() => setScreenMode('workspace')}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all duration-150 cursor-pointer ${
                        screenMode === 'workspace'
                          ? 'bg-[#EEF2FF] text-[#6366F1] border border-indigo-200 dark:bg-indigo-500/25 dark:text-indigo-200 dark:border-indigo-400/30'
                          : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white border border-transparent'
                      }`}
                    >
                      Workspace View
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[11px] font-medium text-[#059669] dark:bg-emerald-500/12 dark:border-emerald-400/25 dark:text-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#059669] dark:bg-emerald-400" />
                    Strict Fact-Only Audit
                  </span>
                  <button
                    type="button"
                    onClick={onStartAudit}
                    className="px-2.5 py-1 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-[11px] font-semibold transition-colors duration-150 cursor-pointer"
                  >
                    + New Project
                  </button>
                </div>
              </div>

              {/* Screen Body (Clean Two-Column Layout — No Connector Lines) */}
              {screenMode === 'audit' ? (
                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                  {/* Left: Original Client Message + Highlighted Evidence Pills */}
                  <div className="md:col-span-6 rounded-2xl bg-white dark:bg-[#101C24] border border-[#E2E8F0] dark:border-white/[0.08] p-4 flex flex-col justify-between gap-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-slate-200">
                          <MessageSquare className="w-3.5 h-3.5 text-[#059669]" />
                          Original Client Message
                        </span>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F6F8FC] border border-[#E2E8F0] text-[#64748B] dark:bg-white/[0.06] dark:border-white/10 dark:text-slate-400">
                          WhatsApp
                        </span>
                      </div>

                      <div className="rounded-xl bg-[#F6F8FC] dark:bg-[#081016] border border-[#E2E8F0] dark:border-white/[0.06] p-3.5 text-xs leading-relaxed text-[#0F172A] dark:text-slate-300">
                        “Hi, we need to build an e-commerce website{' '}
                        <button
                          type="button"
                          onMouseEnter={() => setFocusedId('timeline')}
                          onMouseLeave={() => setFocusedId(null)}
                          className={`px-1.5 py-0.5 rounded bg-[#FFFBEB] text-amber-900 border-b border-amber-400 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/40 font-medium cursor-pointer transition duration-150 ${
                            focusedId === 'timeline' ? 'ring-2 ring-amber-400/70' : ''
                          }`}
                        >
                          quickly
                        </button>
                        . It should have{' '}
                        <button
                          type="button"
                          onMouseEnter={() => setFocusedId('scope')}
                          onMouseLeave={() => setFocusedId(null)}
                          className={`px-1.5 py-0.5 rounded bg-[#FFFBEB] text-amber-900 border-b border-amber-400 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/40 font-medium cursor-pointer transition duration-150 ${
                            focusedId === 'scope' ? 'ring-2 ring-amber-400/70' : ''
                          }`}
                        >
                          some pages
                        </button>
                        ,{' '}
                        <button
                          type="button"
                          onMouseEnter={() => setFocusedId('login')}
                          onMouseLeave={() => setFocusedId(null)}
                          className={`px-1.5 py-0.5 rounded bg-[#ECFDF5] text-emerald-900 border-b border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/40 font-medium cursor-pointer transition duration-150 ${
                            focusedId === 'login' ? 'ring-2 ring-emerald-500/70' : ''
                          }`}
                        >
                          user login
                        </button>
                        , a{' '}
                        <button
                          type="button"
                          onMouseEnter={() => setFocusedId('payment')}
                          onMouseLeave={() => setFocusedId(null)}
                          className={`px-1.5 py-0.5 rounded bg-[#ECFDF5] text-emerald-900 border-b border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/40 font-medium cursor-pointer transition duration-150 ${
                            focusedId === 'payment' ? 'ring-2 ring-emerald-500/70' : ''
                          }`}
                        >
                          payment gateway
                        </button>
                        , and{' '}
                        <button
                          type="button"
                          onMouseEnter={() => setFocusedId('catalog')}
                          onMouseLeave={() => setFocusedId(null)}
                          className={`px-1.5 py-0.5 rounded bg-[#ECFDF5] text-emerald-900 border-b border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/40 font-medium cursor-pointer transition duration-150 ${
                            focusedId === 'catalog' ? 'ring-2 ring-emerald-500/70' : ''
                          }`}
                        >
                          browse items
                        </button>{' '}
                        ASAP. Need it live very soon. Thanks!”
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#E2E8F0] dark:border-white/[0.06]">
                      <div className="text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-500 font-semibold">
                        Identified Source Evidence (Hover to Spotlight)
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {GROUNDING_LINKS.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setFocusedId(item.id)}
                            onMouseLeave={() => setFocusedId(null)}
                            className={`text-[11px] font-medium px-2.5 py-1 rounded-full border transition-all duration-150 cursor-pointer ${
                              item.color === 'emerald'
                                ? 'bg-[#ECFDF5] border-emerald-200 text-emerald-800 dark:bg-emerald-500/12 dark:border-emerald-400/30 dark:text-emerald-300'
                                : 'bg-[#FFFBEB] border-amber-200 text-amber-800 dark:bg-amber-500/12 dark:border-amber-400/30 dark:text-amber-300'
                            } ${
                              focusedId === item.id
                                ? 'ring-2 ring-emerald-500/40 dark:ring-white/40'
                                : ''
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: Confirmed Facts, Unclear Terms & Missing Decisions */}
                  <div className="md:col-span-6 space-y-3">
                    <div className="rounded-2xl bg-white dark:bg-[#101C24] border border-[#E2E8F0] dark:border-white/[0.08] p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                      <div className="flex items-center justify-between mb-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-white">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400" />
                          Confirmed Facts (Exact Quotes)
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[#059669] dark:bg-emerald-500/15 dark:border-emerald-400/30 dark:text-emerald-300 font-semibold">
                          3 Verified
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {GROUNDING_LINKS.filter((g) => g.color === 'emerald').map((item) => (
                          <div
                            key={item.id}
                            onMouseEnter={() => setFocusedId(item.id)}
                            onMouseLeave={() => setFocusedId(null)}
                            className={`flex items-center justify-between px-3 py-2 rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/10 border transition-all duration-150 ${
                              focusedId === item.id
                                ? 'border-[#059669] shadow-xs dark:border-emerald-400'
                                : 'border-emerald-200/80 dark:border-emerald-500/25'
                            }`}
                          >
                            <div>
                              <div className="text-xs font-semibold text-[#0F172A] dark:text-white">
                                {item.fact}
                              </div>
                              <div className="text-[11px] text-[#64748B] dark:text-emerald-200/80">
                                Confirmed: {item.quote}
                              </div>
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-emerald-200 text-[#059669] dark:bg-emerald-500/20 dark:border-transparent dark:text-emerald-200 font-semibold">
                              Quoted
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-white dark:bg-[#101C24] border border-[#E2E8F0] dark:border-white/[0.08] p-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-white mb-2">
                          <HelpCircle className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                          Unclear Terms
                        </div>
                        <div className="space-y-1.5">
                          {GROUNDING_LINKS.filter((g) => g.color === 'amber').map((item) => (
                            <div
                              key={item.id}
                              onMouseEnter={() => setFocusedId(item.id)}
                              onMouseLeave={() => setFocusedId(null)}
                              className={`p-2 rounded-xl bg-[#FFFBEB] dark:bg-amber-500/10 border text-[11px] transition-all duration-150 ${
                                focusedId === item.id
                                  ? 'border-amber-400'
                                  : 'border-amber-200/80 dark:border-amber-500/25'
                              }`}
                            >
                              <div className="font-semibold text-[#0F172A] dark:text-amber-100">
                                {item.fact}
                              </div>
                              <div className="text-[#64748B] dark:text-amber-200/75">
                                {item.quote}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl bg-white dark:bg-[#101C24] border border-[#E2E8F0] dark:border-white/[0.08] p-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-white mb-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
                          Missing Decisions
                        </div>
                        <div className="space-y-1.5 text-[11px]">
                          <div className="p-2 rounded-xl bg-[#FFF1F2] dark:bg-rose-500/10 border border-rose-200/80 dark:border-rose-500/25 flex items-center justify-between gap-2">
                            <span className="text-[#0F172A] dark:text-rose-100 font-medium">
                              Hosting &amp; Domain
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-lg bg-white border border-rose-200 text-rose-700 dark:bg-rose-500/25 dark:border-transparent dark:text-rose-200 font-semibold">
                              Add
                            </span>
                          </div>
                          <div className="p-2 rounded-xl bg-[#FFF1F2] dark:bg-rose-500/10 border border-rose-200/80 dark:border-rose-500/25 flex items-center justify-between gap-2">
                            <span className="text-[#0F172A] dark:text-rose-100 font-medium">
                              Payment Provider
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-lg bg-white border border-rose-200 text-rose-700 dark:bg-rose-500/25 dark:border-transparent dark:text-rose-200 font-semibold">
                              Add
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Workspace Sidebar & Question Preview inside Laptop */
                <div className="bg-[#F6F8FC] dark:bg-[#0B1319] text-[#0F172A] dark:text-slate-100 p-4 grid grid-cols-1 md:grid-cols-12 gap-3.5">
                  <div className="md:col-span-3 rounded-2xl bg-white dark:bg-[#101C24] border border-[#E2E8F0] dark:border-white/[0.08] p-3 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 font-bold text-xs text-[#0F172A] dark:text-white mb-2.5">
                        <ShieldCheck className="w-4 h-4 text-[#059669]" />
                        <span>BriefReady</span>
                      </div>
                      <div className="w-full py-1.5 rounded-xl bg-[#059669] text-white text-[11px] font-semibold text-center mb-3">
                        + New Project
                      </div>
                      <div className="space-y-1 text-[11px]">
                        <div className="px-2.5 py-1.5 rounded-lg bg-[#ECFDF5] text-[#059669] dark:bg-emerald-500/15 dark:text-emerald-300 font-semibold">
                          Dashboard
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg text-[#64748B] dark:text-slate-400">
                          Project Brief
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg text-[#64748B] dark:text-slate-400">
                          Client Questions
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg text-[#64748B] dark:text-slate-400">
                          Scope Changes
                        </div>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-[#E2E8F0] dark:border-white/[0.08] text-[10px] text-[#64748B] dark:text-slate-400">
                      Alex Carter · Freelance Builder
                    </div>
                  </div>

                  <div className="md:col-span-9 space-y-3">
                    <div className="rounded-2xl bg-white dark:bg-[#101C24] border border-[#E2E8F0] dark:border-white/[0.08] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[#0F172A] dark:text-white">
                          E-Commerce Web Portal
                        </div>
                        <span className="inline-block text-[10px] font-semibold text-[#059669] bg-[#ECFDF5] px-2 py-0.5 rounded-full">
                          Strict Fact-Only Audit
                        </span>
                      </div>
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                        <strong className="text-[#0F172A] dark:text-white">Completeness:</strong>{' '}
                        38% Confirmed | 25% Unclear | 37% Missing
                      </div>
                      <div className="flex gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-[#059669] text-white text-[11px] font-semibold">
                          Lock Scope v1.0
                        </span>
                        <span className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-white/15 text-[11px] font-semibold text-[#0F172A] dark:text-slate-200">
                          Export Brief
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-white dark:bg-[#101C24] border border-[#E2E8F0] dark:border-white/[0.08] p-3 text-xs">
                        <div className="font-bold text-[#0F172A] dark:text-white mb-1.5 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-[#059669]" />
                          Original Client Message
                        </div>
                        <p className="text-[11px] text-[#64748B] dark:text-slate-300 leading-relaxed">
                          “Hi, we need to build an e-commerce website{' '}
                          <span className="bg-[#FFFBEB] text-amber-800 px-1 rounded">quickly</span>.
                          It should have{' '}
                          <span className="bg-[#FFFBEB] text-amber-800 px-1 rounded">
                            some pages
                          </span>
                          ,{' '}
                          <span className="bg-[#ECFDF5] text-emerald-800 px-1 rounded">
                            user login
                          </span>
                          , a{' '}
                          <span className="bg-[#ECFDF5] text-emerald-800 px-1 rounded">
                            payment gateway
                          </span>
                          , and{' '}
                          <span className="bg-[#ECFDF5] text-emerald-800 px-1 rounded">
                            browse items
                          </span>{' '}
                          ASAP.”
                        </p>
                      </div>

                      <div className="rounded-2xl bg-white dark:bg-[#101C24] border border-[#E2E8F0] dark:border-white/[0.08] p-3 text-xs space-y-2">
                        <div className="font-bold text-[#0F172A] dark:text-white">
                          Client Question Generator
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#F6F8FC] dark:bg-[#081016] border border-[#E2E8F0] dark:border-white/[0.06] text-[11px] text-[#0F172A] dark:text-slate-300">
                          “What is your target launch timeline?” · ○ 2 weeks · ○ 4–6 weeks · ○
                          Flexible
                        </div>
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="text-[#6366F1] dark:text-indigo-400 font-semibold">
                            WhatsApp / Slack Ready
                          </span>
                          <span className="px-2 py-0.5 rounded-lg border border-[#E2E8F0] dark:border-white/15 text-[#0F172A] dark:text-slate-200 font-medium">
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
          <div className="mx-auto w-[96%] h-3 rounded-b-2xl bg-gradient-to-b from-[#CBD5E1] to-[#94A3B8] dark:from-[#2A353F] dark:to-[#11181F] border-x border-b border-slate-300/80 dark:border-white/10 shadow-lg relative">
            <div className="w-24 h-1.5 mx-auto rounded-b-md bg-white/60 dark:bg-white/15" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
