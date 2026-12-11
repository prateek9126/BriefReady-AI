import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { authApi } from '../services/api';
import { useWorkspace } from '../dashboard/context/useWorkspace';

function ModalShell({ open, onClose, title, maxWidth = 'max-w-lg', children }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-slate-900/50 dark:bg-black/75 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${maxWidth} rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-2xl dark:bg-[#0B151D] dark:border-white/15 relative`}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-[#F6F8FC] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] transition-colors duration-150 dark:bg-white/[0.06] dark:border-white/10 dark:text-slate-300 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {title && (
              <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-white mb-2 pr-8">
                {title}
              </h3>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AuthModal({ mode, open, onClose, onEnterDashboard }) {
  const { syncFromBackend } = useWorkspace();
  const [authMode, setAuthMode] = useState(mode || 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const effectiveMode = mode || authMode;

  const fillDemoAccount = () => {
    setAuthMode('signin');
    setEmail('alex@briefready.dev');
    setPassword('BriefReady#2026');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setStatus('');
    try {
      if (effectiveMode === 'signin') {
        await authApi.login({ email, password });
      } else {
        await authApi.register({ name, email, password });
      }
      await syncFromBackend();
      setStatus('Authenticated! Redirecting to your BriefReady workspace...');
      if (onEnterDashboard) {
        setTimeout(() => {
          setStatus('');
          onClose();
          onEnterDashboard();
        }, 350);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={() => {
        setStatus('');
        setError('');
        onClose();
      }}
      title={effectiveMode === 'signin' ? 'Sign In to BriefReady' : 'Get Started Free'}
    >
      <p className="text-sm text-[#64748B] dark:text-slate-400 mb-4">
        {effectiveMode === 'signin'
          ? 'Sign in with your account or try the seeded demo workspace.'
          : 'Create your BriefReady account backed by persistent JSON storage.'}
      </p>

      <div className="mb-4 flex items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={fillDemoAccount}
          className="px-3 py-1.5 rounded-lg bg-[#ECFDF5] border border-emerald-200 text-[#059669] hover:bg-emerald-100/80 dark:bg-emerald-500/15 dark:border-emerald-400/35 dark:text-emerald-200 dark:hover:bg-emerald-500/25 cursor-pointer font-semibold transition-colors duration-150"
        >
          Fill Demo Credentials (alex@briefready.dev)
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {effectiveMode !== 'signin' && (
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Full Name"
            required
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-sm text-[#0F172A] placeholder-[#64748B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-white/[0.04] dark:border-white/15 dark:text-white dark:placeholder-slate-500 dark:focus:border-emerald-400"
          />
        )}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@agency.com"
          required
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-sm text-[#0F172A] placeholder-[#64748B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-white/[0.04] dark:border-white/15 dark:text-white dark:placeholder-slate-500 dark:focus:border-emerald-400"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min 6 characters)"
          required
          minLength={6}
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-sm text-[#0F172A] placeholder-[#64748B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-white/[0.04] dark:border-white/15 dark:text-white dark:placeholder-slate-500 dark:focus:border-emerald-400"
        />

        {error && (
          <div className="text-xs text-rose-700 bg-[#FFF1F2] border border-rose-200 dark:text-rose-200 dark:bg-rose-500/15 dark:border-rose-500/35 rounded-xl p-3">
            {error}
          </div>
        )}

        {status && (
          <div className="text-xs text-[#059669] bg-[#ECFDF5] border border-emerald-200 dark:text-emerald-200 dark:bg-emerald-500/15 dark:border-emerald-400/35 rounded-xl p-3 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{status}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-sm shadow-[0_4px_14px_-2px_rgba(5,150,105,0.3)] transition-colors duration-100 cursor-pointer"
        >
          {loading
            ? 'Authenticating...'
            : effectiveMode === 'signin'
            ? 'Sign In →'
            : 'Create Free Workspace →'}
        </button>
      </form>
    </ModalShell>
  );
}

const DEMO_STEPS = [
  {
    step: 1,
    title: 'Paste Raw Client Messages',
    badge: 'Sample E-Commerce Project',
    summary:
      'Start with messy WhatsApp/Slack input: "Hi, we need to build an e-commerce website quickly. It should have some pages, user login, a payment gateway, and browse items ASAP."',
    preview: 'Original text is preserved verbatim; a normalized copy removes chat timestamps.',
  },
  {
    step: 2,
    title: 'AI Requirement Extraction (Pass 1)',
    badge: 'Structured Extraction',
    summary:
      'BriefReady extracts candidate deliverables, integrations, timeline words, and vague phrases using strict JSON schema validation.',
    preview: 'Candidates found: User Login, Payment Gateway, Product Catalog, Vague Timeline.',
  },
  {
    step: 3,
    title: 'Exact Quote Verification (Pass 2)',
    badge: 'Zero Hallucination',
    summary:
      'Every candidate is verified against an exact substring of the original client message with character offsets and negation/context checks.',
    preview: 'Verified: "user login" [72..82], "payment gateway" [86..101], "browse items" [107..119].',
  },
  {
    step: 4,
    title: 'Interactive Evidence Highlighting',
    badge: 'Bidirectional Spotlight',
    summary:
      'Highlighted phrases in the source message and organized evidence labels synchronize cleanly with Confirmed Facts and Unclear Terms cards.',
    preview: 'Hovering any quote or requirement card highlights every matching source phrase.',
  },
  {
    step: 5,
    title: 'Completeness Score',
    badge: 'Live Scoring',
    summary:
      'Completeness = Confirmed / Total applicable requirements × 100, rendered via Recharts donut chart with Confirmed, Unclear, Assumed, and Missing slices.',
    preview: 'Sample E-Commerce Portal starts at 38% Confirmed | 25% Unclear | 37% Missing.',
  },
  {
    step: 6,
    title: 'Missing Requirement Detection',
    badge: 'Category-Aware Radar',
    summary:
      'E-Commerce gap detection automatically flags Hosting & Domain, Admin Role Management, and Payment Provider & Currency without false positives.',
    preview: '3 High/Medium risk technical gaps surfaced prior to build kickoff.',
  },
  {
    step: 7,
    title: 'Client Question Generation',
    badge: 'WhatsApp / Slack & Email',
    summary:
      'Turns "ASAP" into: "What is your preferred project launch timeline?" with options (Within 2 weeks, Within 4–6 weeks, Flexible deadline, Custom date).',
    preview: 'Copy individual questions or all pending prompts in one click.',
  },
  {
    step: 8,
    title: 'ML Fallback Recommendations',
    badge: 'ML-Assumed Default',
    summary:
      'TF-IDF + Cosine Similarity matches similar approved briefs to suggest Vercel/Render hosting, Stripe USD, and 4–6 week timeline—labeled ML-Assumed Default.',
    preview: 'Never auto-promoted to client-confirmed until explicitly approved.',
  },
  {
    step: 9,
    title: 'Scope Baseline Locking',
    badge: 'Immutable v1.0',
    summary:
      'Locks requirements, deliverables, timeline, budget, and assumptions into an immutable snapshot distinguishing Freelancer-Locked Draft vs Client-Approved Scope.',
    preview: 'Supports v1.0 → v1.1 → v2.0 version history and client approval links.',
  },
  {
    step: 10,
    title: 'Scope Creep Detection',
    badge: 'Side-by-Side Diff',
    summary:
      'When a client later asks for Arabic localization, Salesforce CRM, or removing a catalog, Scope-Shield highlights additions (green), removals (red), and modifications (amber).',
    preview: 'Displays suggested effort, timeline, and cost impact for each change.',
  },
  {
    step: 11,
    title: 'Final PDF, Markdown & Text Export',
    badge: 'Client Sign-Off Ready',
    summary:
      'Preview and download a branded PDF, Markdown, or Plain Text brief with Confirmed Facts strictly separated from ML-Assumed Defaults.',
    preview: 'Includes executive summary, exact quotes, dependencies, and sign-off block.',
  },
];

export function DemoModal({ open, onClose, onLaunchAudit }) {
  const [stepIdx, setStepIdx] = useState(0);
  const current = DEMO_STEPS[stepIdx];

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Interactive Product Walkthrough (Sample E-Commerce Project)"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
          <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[#059669] dark:bg-emerald-500/15 dark:border-emerald-400/30 dark:text-emerald-300 font-semibold">
            {current.badge}
          </span>
          <span className="font-mono-code">
            Step {current.step} of {DEMO_STEPS.length}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-[#E2E8F0] dark:bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#059669] to-[#6366F1] transition-[width] duration-150"
            style={{ width: `${((stepIdx + 1) / DEMO_STEPS.length) * 100}%` }}
          />
        </div>

        <div className="rounded-2xl bg-[#F6F8FC] border border-[#E2E8F0] p-5 space-y-3 dark:bg-[#060C12] dark:border-emerald-400/25">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] border border-emerald-200 flex items-center justify-center text-[#059669] dark:bg-emerald-500/15 dark:border-emerald-400/30 dark:text-emerald-300 shrink-0">
              <Play className="w-4 h-4 fill-current" />
            </div>
            <h4 className="text-base font-bold text-[#0F172A] dark:text-white">{current.title}</h4>
          </div>

          <p className="text-sm text-[#0F172A]/85 dark:text-slate-300 leading-relaxed">
            {current.summary}
          </p>

          <div className="rounded-xl bg-white border border-[#E2E8F0] p-3 text-xs text-[#059669] font-medium font-mono-code dark:bg-white/[0.04] dark:border-white/10 dark:text-emerald-200">
            {current.preview}
          </div>
        </div>

        {/* Step Dots */}
        <div className="flex flex-wrap justify-center gap-1.5">
          {DEMO_STEPS.map((s, idx) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setStepIdx(idx)}
              aria-label={`Demo step ${s.step}`}
              className={`h-2 rounded-full transition-[width,background-color] duration-150 cursor-pointer ${
                idx === stepIdx
                  ? 'w-7 bg-[#059669] dark:bg-emerald-400'
                  : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-400'
              }`}
            />
          ))}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:bg-[#F6F8FC] disabled:opacity-40 transition-colors duration-150 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Prev
            </button>
            <button
              type="button"
              disabled={stepIdx === DEMO_STEPS.length - 1}
              onClick={() => setStepIdx((i) => Math.min(DEMO_STEPS.length - 1, i + 1))}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:bg-[#F6F8FC] disabled:opacity-40 transition-colors duration-150 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLaunchAudit();
            }}
            className="px-5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors duration-150 cursor-pointer"
          >
            Try Live Workspace Now →
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function LegalModal({ type, open, onClose }) {
  const isPrivacy = type === 'privacy';
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={isPrivacy ? 'Privacy Policy (BriefReady)' : 'Terms of Use (BriefReady)'}
    >
      <div className="text-sm text-[#0F172A] dark:text-slate-300 space-y-3 leading-relaxed">
        {isPrivacy ? (
          <>
            <p>
              BriefReady processes client brief text solely to extract verified project requirements,
              flag ambiguities, and generate clarification prompts.
            </p>
            <p className="text-[#64748B] dark:text-slate-400">
              Project audits, scope baselines, and feedback are persisted securely in structured JSON
              storage without third-party data resale.
            </p>
          </>
        ) : (
          <>
            <p>
              BriefReady is built by Team Black Rocket as an evidence-anchored project scoping
              assistant for freelancers, contractors, and digital agencies.
            </p>
            <p className="text-[#64748B] dark:text-slate-400">
              Teams remain responsible for reviewing final locked Statements of Work (Scope v1.0)
              prior to client sign-off.
            </p>
          </>
        )}
      </div>
    </ModalShell>
  );
}
