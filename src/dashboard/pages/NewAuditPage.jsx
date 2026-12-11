import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ClipboardPaste,
  Eraser,
  FileText,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { PROJECT_CATEGORIES, SAMPLE_RAW_MESSAGE, SOURCE_CHANNELS } from '../utils/auditEngine';
import { useWorkspace } from '../context/useWorkspace';

const DRAFT_STORAGE_KEY = 'briefready_temp_new_audit_draft_v1';

const PROGRESS_STAGES = [
  'Normalizing raw client thread...',
  'Pass 1: Extracting candidate deliverables...',
  'Pass 2: Anchoring exact substring quotes...',
  'Detecting vague terms & missing technical decisions...',
];

function readTempDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function NewAuditPage() {
  const navigate = useNavigate();
  const { createNewAudit, notify } = useWorkspace();

  const initialDraft = readTempDraft();
  const [projectName, setProjectName] = useState(initialDraft?.projectName || '');
  const [clientName, setClientName] = useState(initialDraft?.clientName || '');
  const [category, setCategory] = useState(initialDraft?.category || PROJECT_CATEGORIES[0]);
  const [source, setSource] = useState(initialDraft?.source || 'WhatsApp');
  const [message, setMessage] = useState(initialDraft?.message || '');
  const [analyzing, setAnalyzing] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);

  // Temporary draft caching in LocalStorage (never stores credentials or JWTs)
  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ projectName, clientName, category, source, message })
      );
    } catch {
      // ignore quota error
    }
  }, [projectName, clientName, category, source, message]);

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setMessage(text);
        notify('Pasted client message from clipboard.');
      } else {
        notify('Clipboard is empty.');
      }
    } catch {
      notify('Clipboard permission blocked — paste directly into the textarea.');
    }
  };

  const handleLoadSample = () => {
    setProjectName('E-Commerce Web Portal');
    setClientName('Northwind Retail Co.');
    setCategory('E-Commerce');
    setSource('WhatsApp');
    setMessage(SAMPLE_RAW_MESSAGE);
    notify('Loaded sample client conversation.');
  };

  const handleClear = () => {
    setProjectName('');
    setClientName('');
    setMessage('');
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleAnalyze = (e) => {
    e.preventDefault();
    if (message.trim().length < 10) {
      notify('Please enter at least 10 characters of raw client text to analyze.');
      return;
    }

    setAnalyzing(true);
    setStageIdx(0);

    const interval = setInterval(() => {
      setStageIdx((prev) => (prev >= PROGRESS_STAGES.length - 1 ? prev : prev + 1));
    }, 350);

    setTimeout(async () => {
      clearInterval(interval);
      try {
        await createNewAudit({
          projectName: projectName.trim() || 'New Client Scope Audit',
          clientName: clientName.trim() || 'Client Stakeholder',
          category,
          source,
          message,
        });
        try {
          localStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {
          // ignore
        }
        setAnalyzing(false);
        navigate('/dashboard/active-audit');
      } catch {
        setAnalyzing(false);
      }
    }, 1250);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#059669] bg-[#ECFDF5] border border-emerald-200 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300 px-2.5 py-0.5 rounded-full mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Strict Fact-Only Intake · Draft Recovery Enabled
          </span>
          <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white">
            New Client Brief Audit
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
            Paste raw client chats from any channel to extract quote-anchored facts, unclear phrases,
            and missing decisions.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] hover:bg-slate-100 text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 text-xs font-semibold transition-colors duration-150 cursor-pointer"
        >
          <Wand2 className="w-4 h-4 text-[#6366F1]" />
          Load Sample Project
        </button>
      </div>

      {/* Input Workspace Form */}
      <form
        onSubmit={handleAnalyze}
        className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="projectName"
              className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5"
            >
              Project Name
            </label>
            <input
              id="projectName"
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. E-Commerce Web Portal"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] text-sm text-[#0F172A] placeholder-[#64748B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="clientName"
              className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5"
            >
              Client Name
            </label>
            <input
              id="clientName"
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g. Northwind Retail Co."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] text-sm text-[#0F172A] placeholder-[#64748B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="projectCategory"
              className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5"
            >
              Project Category
            </label>
            <select
              id="projectCategory"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
            >
              {PROJECT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Source Channel Selector */}
        <div>
          <span className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-2">
            Source Channel
          </span>
          <div className="flex flex-wrap gap-2">
            {SOURCE_CHANNELS.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setSource(ch)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors duration-100 cursor-pointer ${
                  source === ch
                    ? 'bg-[#ECFDF5] text-[#059669] border-emerald-300 shadow-2xs dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40'
                    : 'bg-white text-[#64748B] border-[#E2E8F0] hover:bg-[#F6F8FC] hover:text-[#0F172A] dark:bg-slate-900 dark:text-slate-400 dark:border-slate-700'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>

        {/* Raw Client Message Textarea */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label
              htmlFor="rawMessage"
              className="text-xs font-semibold text-[#0F172A] dark:text-slate-200 flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-[#059669]" />
              Raw Client Message
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePasteClipboard}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-[#F6F8FC] text-xs font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors duration-150 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                Paste from Clipboard
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-[#F6F8FC] text-xs font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors duration-150 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                Clear Input
              </button>
            </div>
          </div>

          <textarea
            id="rawMessage"
            rows={8}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Paste raw WhatsApp chats, Slack threads, email chains, or call notes here..."
            className="w-full p-4 rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] text-sm text-[#0F172A] placeholder-[#64748B] leading-relaxed focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
          />

          <div className="mt-2 flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
            <span>Two-pass substring verifier preserves every word verbatim.</span>
            <span className="font-mono-code">{message.length} characters</span>
          </div>
        </div>

        {/* Animated Analysis Progress Indicator */}
        {analyzing && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-[#ECFDF5] border border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/30 p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A] dark:text-emerald-200">
              <span className="inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#059669]" />
                {PROGRESS_STAGES[stageIdx]}
              </span>
              <span>{Math.round(((stageIdx + 1) / PROGRESS_STAGES.length) * 100)}%</span>
            </div>
            <div className="h-2 rounded-full bg-emerald-100 dark:bg-slate-800 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-[#059669] to-[#6366F1]"
                initial={{ width: '15%' }}
                animate={{ width: `${((stageIdx + 1) / PROGRESS_STAGES.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </motion.div>
        )}

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="submit"
            disabled={analyzing}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold shadow-[0_4px_14px_-2px_rgba(5,150,105,0.3)] transition-colors duration-100 disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{analyzing ? 'Analyzing Requirements...' : 'Analyze Requirements'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
