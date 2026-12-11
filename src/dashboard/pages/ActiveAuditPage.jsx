import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  Database,
  Download,
  Edit3,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  HelpCircle,
  Link2,
  Lock,
  MessageSquare,
  Server,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Unlock,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import ExportModal from '../components/ExportModal';
import ShareApprovalModal from '../components/ShareApprovalModal';
import AnalyticsPage from './AnalyticsPage';
import DependencyRadarPage from './DependencyRadarPage';
import { useWorkspace } from '../context/useWorkspace';
import { calculateMetrics } from '../utils/auditEngine';

function getRequirementIcon(title = '') {
  const t = title.toLowerCase();
  if (t.includes('login') || t.includes('auth')) return UserCheck;
  if (t.includes('payment') || t.includes('checkout') || t.includes('billing')) return CreditCard;
  if (t.includes('catalog') || t.includes('browse') || t.includes('product') || t.includes('e-commerce'))
    return ShoppingBag;
  if (t.includes('analytics') || t.includes('dashboard')) return BarChart3;
  if (t.includes('booking') || t.includes('schedule') || t.includes('timeline')) return Calendar;
  if (t.includes('notification') || t.includes('alert')) return Bell;
  if (t.includes('hosting') || t.includes('server')) return Server;
  if (t.includes('domain') || t.includes('dns')) return Globe;
  if (t.includes('admin') || t.includes('role')) return Users;
  if (t.includes('database')) return Database;
  if (t.includes('security')) return ShieldCheck;
  return FileText;
}

function collectHighlightIntervals(text, confirmedFacts, unclearTerms) {
  const intervals = [];

  const pushMatches = (id, phrase, kind, explicitOccurrences) => {
    if (Array.isArray(explicitOccurrences) && explicitOccurrences.length > 0) {
      explicitOccurrences.forEach((occ) => {
        if (typeof occ.startOffset === 'number' && typeof occ.endOffset === 'number') {
          intervals.push({ id, start: occ.startOffset, end: occ.endOffset, kind });
        }
      });
      return;
    }
    if (!phrase) return;
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(escaped, 'gi');
    let m;
    while ((m = re.exec(text)) !== null) {
      intervals.push({ id, start: m.index, end: m.index + m[0].length, kind });
      if (m.index === re.lastIndex) re.lastIndex += 1;
    }
  };

  confirmedFacts.forEach((f) => pushMatches(f.id, f.quote, 'confirmed', f.occurrences));
  unclearTerms.forEach((u) => {
    const kind = u.status === 'confirmed' ? 'confirmed' : 'unclear';
    if (Array.isArray(u.occurrences) && u.occurrences.length > 0) {
      pushMatches(u.id, null, kind, u.occurrences);
    } else {
      (u.quotes || []).forEach((q) => pushMatches(u.id, q, kind, null));
    }
  });

  return intervals;
}

function highlightOriginalText(text, confirmedFacts, unclearTerms, focusedId, onFocus) {
  const intervals = collectHighlightIntervals(text, confirmedFacts, unclearTerms);
  if (intervals.length === 0) return text;

  const boundarySet = new Set([0, text.length]);
  intervals.forEach((iv) => {
    boundarySet.add(Math.max(0, Math.min(text.length, iv.start)));
    boundarySet.add(Math.max(0, Math.min(text.length, iv.end)));
  });
  const boundaries = [...boundarySet].sort((a, b) => a - b);

  return boundaries.slice(0, -1).map((start, idx) => {
    const end = boundaries[idx + 1];
    if (start >= end) return null;
    const slice = text.slice(start, end);
    const active = intervals.filter((iv) => iv.start <= start && iv.end >= end);
    if (active.length === 0) return <span key={`${start}-${end}`}>{slice}</span>;

    const primary = active.find((a) => a.id === focusedId) || active[0];
    const isFocused = active.some((a) => a.id === focusedId);
    const cls =
      primary.kind === 'confirmed'
        ? `bg-[#ECFDF5] text-emerald-900 border-b border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/50 ${
            isFocused ? 'ring-2 ring-[#059669]/50' : ''
          }`
        : `bg-[#FFFBEB] text-amber-900 border-b border-amber-400 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/50 ${
            isFocused ? 'ring-2 ring-amber-500/50' : ''
          }`;

    return (
      <button
        key={`${start}-${end}`}
        type="button"
        title={`Verified span [${start}..${end}]`}
        onMouseEnter={() => onFocus(primary.id)}
        onMouseLeave={() => onFocus(null)}
        onClick={() => onFocus(isFocused ? null : primary.id)}
        className={`inline px-1.5 py-0.5 rounded font-medium transition-colors duration-100 cursor-pointer ${cls}`}
      >
        {slice}
      </button>
    );
  });
}

export default function ActiveAuditPage() {
  const {
    activeAudit,
    currentUser,
    resolveUnclearTerm,
    resolveMissingDecision,
    editRequirementItem,
    toggleLockScope,
    notify,
  } = useWorkspace();

  const [dashboardTab, setDashboardTab] = useState('audit'); // 'audit' | 'risks' | 'analytics'
  const [focusedId, setFocusedId] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  // Modal States: Evidence, Edit, Clarify/Resolve
  const [evidenceModal, setEvidenceModal] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [resolveModal, setResolveModal] = useState(null);
  const [resolveQuote, setResolveQuote] = useState('');
  const [resolveApproval, setResolveApproval] = useState('');

  const metrics = calculateMetrics(activeAudit);
  const donutData = [
    { name: 'Confirmed', value: Math.max(0, metrics.confirmedPct), color: '#059669' },
    { name: 'Unclear', value: Math.max(0, metrics.unclearPct), color: '#F59E0B' },
    { name: 'Assumed', value: Math.max(0, metrics.assumedPct || 0), color: '#6366F1' },
    { name: 'Missing', value: Math.max(0, metrics.missingPct), color: '#F43F5E' },
  ].filter((d) => d.value > 0);

  if (donutData.length === 0) {
    donutData.push({ name: 'Pending', value: 100, color: '#E2E8F0' });
  }

  // Organized Evidence Labels (No Lines / No Arrows)
  const confirmedEvidenceLabels = [
    ...activeAudit.confirmedFacts.map((f) => ({
      id: f.id,
      phrase: f.quote,
    })),
    ...activeAudit.unclearTerms
      .filter((u) => u.status === 'confirmed')
      .map((u) => ({
        id: u.id,
        phrase: u.clientQuote || u.quotes?.[0] || u.clarificationNote,
      })),
  ].filter((item) => item.phrase);

  const unclearEvidenceLabels = activeAudit.unclearTerms
    .filter((u) => u.status === 'unclear')
    .flatMap((u) =>
      (u.quotes || []).map((q, idx) => ({
        key: `${u.id}-${idx}`,
        id: u.id,
        phrase: q,
      }))
    );

  const openResolveDialog = (type, item) => {
    setResolveModal({ type, item });
    setResolveQuote('');
    setResolveApproval('');
  };

  const handleResolveSubmit = async (e, mode = 'confirmed') => {
    e?.preventDefault();
    if (!resolveModal) return;
    if (resolveModal.type === 'unclear') {
      const ok = await resolveUnclearTerm(resolveModal.item.id, {
        clarificationNote: resolveApproval,
        clientQuote: resolveQuote,
      });
      if (ok) setResolveModal(null);
    } else {
      const ok = await resolveMissingDecision(resolveModal.item.id, {
        mode,
        evidenceQuote: resolveQuote,
        approvalNote: resolveApproval,
      });
      if (ok) setResolveModal(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Subtle Top View Switcher (Audit / Risks / Analytics) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-white dark:bg-[#111923] border border-[#E2E8F0] dark:border-slate-800 p-1 gap-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          {[
            { id: 'audit', label: 'Active Audit' },
            { id: 'risks', label: 'Dependency Risks' },
            { id: 'analytics', label: 'Project Analytics' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDashboardTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-100 cursor-pointer ${
                dashboardTab === tab.id
                  ? 'bg-[#ECFDF5] text-[#059669] border border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F6F8FC] border border-transparent dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/[0.05]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F6F8FC] text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-100 dark:bg-[#111923] dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
        >
          <Link2 className="w-3.5 h-3.5 text-[#059669]" />
          <span>Share with Client</span>
        </button>
      </div>

      {dashboardTab === 'risks' ? (
        <DependencyRadarPage />
      ) : dashboardTab === 'analytics' ? (
        <AnalyticsPage />
      ) : (
        <>
          {/* FULL-WIDTH WHITE PROJECT HEADER CARD */}
          <div className="bg-white dark:bg-[#111923] rounded-[16px] border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* LEFT SIDE: Project Icon, Name, Client, Source, Version */}
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] border border-emerald-200 dark:bg-emerald-500/15 dark:border-emerald-500/30 flex items-center justify-center shrink-0">
                <FolderKanban className="w-6 h-6 text-[#059669] dark:text-emerald-400" />
              </div>
              <div>
                <h1 className="font-display text-[26px] sm:text-[28px] font-bold tracking-tight text-[#0F172A] dark:text-white leading-tight">
                  {activeAudit.projectName}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#64748B] dark:text-slate-400">
                  <span>{activeAudit.clientName}</span>
                  <span>•</span>
                  <span>Source: {activeAudit.source}</span>
                  <span>•</span>
                  <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                    Audit {activeAudit.version || 'v1.0'}
                  </span>
                </div>
              </div>
            </div>

            {/* CENTER: Circular Completeness Progress Chart + Stacked Bar + Dynamic Percentages */}
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      innerRadius={21}
                      outerRadius={30}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {donutData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-[#0F172A] dark:text-white">
                  {metrics.confirmedPct}%
                </div>
              </div>

              <div className="min-w-[210px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#0F172A] dark:text-white">
                    Completeness Score
                  </span>
                  <span className="text-[11px] font-semibold text-[#059669] dark:text-emerald-400">
                    {metrics.confirmedPct}% Ready
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-[#F6F8FC] dark:bg-slate-800 overflow-hidden flex">
                  {metrics.confirmedPct > 0 && (
                    <div
                      className="h-full bg-[#059669] transition-[width] duration-150"
                      style={{ width: `${metrics.confirmedPct}%` }}
                    />
                  )}
                  {metrics.unclearPct > 0 && (
                    <div
                      className="h-full bg-amber-400 transition-[width] duration-150"
                      style={{ width: `${metrics.unclearPct}%` }}
                    />
                  )}
                  {(metrics.assumedPct || 0) > 0 && (
                    <div
                      className="h-full bg-[#6366F1] transition-[width] duration-150"
                      style={{ width: `${metrics.assumedPct}%` }}
                    />
                  )}
                  {metrics.missingPct > 0 && (
                    <div
                      className="h-full bg-rose-500 transition-[width] duration-150"
                      style={{ width: `${metrics.missingPct}%` }}
                    />
                  )}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#64748B] dark:text-slate-400">
                  <span className="text-[#059669] dark:text-emerald-400">
                    {metrics.confirmedPct}% Confirmed
                  </span>
                  <span className="text-amber-600 dark:text-amber-400">
                    {metrics.unclearPct}% Unclear
                  </span>
                  <span className="text-rose-600 dark:text-rose-400">
                    {metrics.missingPct}% Missing
                  </span>
                  {(metrics.assumedPct || 0) > 0 && (
                    <span className="text-[#6366F1] dark:text-indigo-400">
                      {metrics.assumedPct}% Assumed
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT SIDE: Emerald Lock Scope v1.0 + Outlined Export Brief */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => toggleLockScope()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold shadow-[0_2px_10px_-2px_rgba(5,150,105,0.3)] transition-colors duration-100 cursor-pointer"
              >
                {activeAudit.locked ? (
                  <Unlock className="w-4 h-4" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                <span>
                  {activeAudit.locked
                    ? `Scope ${activeAudit.version || 'v1.0'} Locked`
                    : `Lock Scope ${activeAudit.version || 'v1.0'}`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F6F8FC] text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-100 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800 text-sm font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
                <span>Export Brief</span>
              </button>
            </div>
          </div>

          {/* BALANCED TWO-COLUMN LAYOUT (Equal widths, 24px gap, NO connecting lines) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* LEFT COLUMN: ORIGINAL CLIENT MESSAGE + IDENTIFIED SOURCE EVIDENCE */}
            <div className="bg-white dark:bg-[#111923] rounded-[16px] border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)] space-y-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-[20px] font-semibold text-[#0F172A] dark:text-white flex items-center gap-2.5">
                  <MessageSquare className="w-5 h-5 text-[#059669]" />
                  <span>Original Client Message</span>
                </h2>
                <span className="px-3 py-1 rounded-full bg-[#F6F8FC] border border-[#E2E8F0] text-xs font-medium text-[#64748B] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300">
                  {activeAudit.source}
                </span>
              </div>

              {/* Exact Original Message in Soft Grey-Blue Container */}
              <div className="rounded-xl bg-[#F6F8FC] dark:bg-slate-900/70 border border-[#E2E8F0] dark:border-slate-800 p-5 text-[15px] leading-relaxed text-[#0F172A] dark:text-slate-200 break-words">
                “
                {highlightOriginalText(
                  activeAudit.originalMessage,
                  activeAudit.confirmedFacts,
                  activeAudit.unclearTerms,
                  focusedId,
                  setFocusedId
                )}
                ”
              </div>

              <hr className="border-[#E2E8F0] dark:border-slate-800" />

              {/* Identified Source Evidence (Two Organized Columns, Zero Lines/Arrows) */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white">
                  Identified Source Evidence
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Confirmed Evidence Column */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Confirmed evidence
                    </div>
                    {confirmedEvidenceLabels.length === 0 ? (
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        No exact quotes verified yet.
                      </p>
                    ) : (
                      <div className="flex flex-col items-start gap-2">
                        {confirmedEvidenceLabels.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setFocusedId(item.id)}
                            onMouseLeave={() => setFocusedId(null)}
                            onClick={() => setFocusedId(focusedId === item.id ? null : item.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECFDF5] border border-emerald-200 text-xs font-medium text-emerald-900 transition-colors duration-100 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-200 cursor-pointer ${
                              focusedId === item.id
                                ? 'ring-2 ring-[#059669]/40'
                                : 'hover:bg-emerald-100/70 dark:hover:bg-emerald-500/25'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0" />
                            <span>“{item.phrase}”</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Unclear Evidence Column */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Unclear evidence
                    </div>
                    {unclearEvidenceLabels.length === 0 ? (
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        No ambiguous phrases detected.
                      </p>
                    ) : (
                      <div className="flex flex-col items-start gap-2">
                        {unclearEvidenceLabels.map((item) => (
                          <button
                            key={item.key}
                            type="button"
                            onMouseEnter={() => setFocusedId(item.id)}
                            onMouseLeave={() => setFocusedId(null)}
                            onClick={() => setFocusedId(focusedId === item.id ? null : item.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFBEB] border border-amber-200 text-xs font-medium text-amber-900 transition-colors duration-100 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-200 cursor-pointer ${
                              focusedId === item.id
                                ? 'ring-2 ring-amber-500/40'
                                : 'hover:bg-amber-100/70 dark:hover:bg-amber-500/25'
                            }`}
                          >
                            <HelpCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                            <span>“{item.phrase}”</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: CONFIRMED FACTS, UNCLEAR TERMS, MISSING DECISIONS */}
            <div className="space-y-6">
              {/* 1. Confirmed Facts */}
              <div className="bg-white dark:bg-[#111923] rounded-[16px] border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-[20px] font-semibold text-[#0F172A] dark:text-white flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#059669]" />
                    <span>Confirmed Facts</span>
                  </h2>
                  <span className="text-xs font-semibold text-[#059669] bg-[#ECFDF5] border border-emerald-200 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300 px-2.5 py-1 rounded-full">
                    {activeAudit.confirmedFacts.length} Verified
                  </span>
                </div>

                {activeAudit.confirmedFacts.length === 0 ? (
                  <p className="text-sm text-[#64748B] dark:text-slate-400">
                    No confirmed requirements extracted yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activeAudit.confirmedFacts.map((fact) => {
                      const FeatureIcon = getRequirementIcon(fact.title);
                      return (
                        <div
                          key={fact.id}
                          onMouseEnter={() => setFocusedId(fact.id)}
                          onMouseLeave={() => setFocusedId(null)}
                          className={`rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/10 border p-4 transition-colors duration-100 flex flex-wrap items-center justify-between gap-3 ${
                            focusedId === fact.id
                              ? 'border-[#059669] shadow-xs dark:border-emerald-400'
                              : 'border-emerald-200/80 dark:border-emerald-500/25'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5">
                              <FeatureIcon className="w-4 h-4 text-[#059669] dark:text-emerald-400" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[15px] font-semibold text-[#0F172A] dark:text-white">
                                  {fact.title}
                                </span>
                                <span className="text-[11px] font-semibold text-[#059669] bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                                  Confirmed
                                </span>
                              </div>
                              <div className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                                Source quote: “{fact.quote}”
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setEvidenceModal({
                                  title: fact.title,
                                  status: 'Confirmed',
                                  quote: fact.quote,
                                  note:
                                    fact.evidenceNote ||
                                    'Verified against exact substring of original client message.',
                                })
                              }
                              title="View Evidence"
                              className="p-1.5 rounded-lg border border-emerald-200 bg-white text-[#64748B] hover:text-[#0F172A] transition-colors duration-150 dark:bg-slate-900 dark:border-emerald-500/30 dark:text-slate-300 dark:hover:text-white cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditModal({ group: 'confirmed', id: fact.id });
                                setEditValue(fact.title);
                              }}
                              title="Edit Requirement"
                              className="p-1.5 rounded-lg border border-emerald-200 bg-white text-[#64748B] hover:text-[#0F172A] transition-colors duration-150 dark:bg-slate-900 dark:border-emerald-500/30 dark:text-slate-300 dark:hover:text-white cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2. Unclear Terms */}
              <div className="bg-white dark:bg-[#111923] rounded-[16px] border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-[20px] font-semibold text-[#0F172A] dark:text-white flex items-center gap-2.5">
                    <HelpCircle className="w-5 h-5 text-amber-500" />
                    <span>Unclear Terms</span>
                  </h2>
                  <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                    {activeAudit.unclearTerms.filter((u) => u.status === 'unclear').length} Open
                  </span>
                </div>

                {activeAudit.unclearTerms.length === 0 ? (
                  <p className="text-sm text-[#64748B] dark:text-slate-400">
                    No ambiguous terms detected.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activeAudit.unclearTerms.map((term) => {
                      const isResolved = term.status === 'confirmed';
                      const TermIcon = getRequirementIcon(term.title);
                      return (
                        <div
                          key={term.id}
                          onMouseEnter={() => setFocusedId(term.id)}
                          onMouseLeave={() => setFocusedId(null)}
                          className={`rounded-xl border p-4 transition-colors duration-100 flex flex-wrap items-center justify-between gap-3 ${
                            isResolved
                              ? 'bg-[#ECFDF5] border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/25'
                              : focusedId === term.id
                              ? 'bg-[#FFFBEB] border-amber-400 dark:bg-amber-500/15 dark:border-amber-400'
                              : 'bg-[#FFFBEB] border-amber-200/90 dark:bg-amber-500/10 dark:border-amber-500/25'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center shrink-0 mt-0.5">
                              <TermIcon
                                className={`w-4 h-4 ${
                                  isResolved
                                    ? 'text-[#059669]'
                                    : 'text-amber-600 dark:text-amber-400'
                                }`}
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[15px] font-semibold text-[#0F172A] dark:text-white">
                                {term.title}
                              </div>
                              <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                                {isResolved
                                  ? `Clarified: ${term.clarificationNote}`
                                  : `Ambiguous phrase: ${(term.quotes || [])
                                      .map((q) => `“${q}”`)
                                      .join(', ')}`}
                              </div>
                            </div>
                          </div>

                          {isResolved ? (
                            <span className="text-xs font-semibold text-[#059669] bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 dark:text-emerald-300 px-3 py-1 rounded-lg">
                              Confirmed
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openResolveDialog('unclear', term)}
                              className="px-3.5 py-1.5 rounded-xl border border-amber-300 bg-white hover:bg-amber-50 text-amber-800 dark:bg-slate-900 dark:border-amber-500/40 dark:text-amber-300 dark:hover:bg-amber-500/10 text-xs font-semibold transition-colors duration-150 cursor-pointer shrink-0"
                            >
                              Clarify
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 3. Missing Decisions */}
              <div className="bg-white dark:bg-[#111923] rounded-[16px] border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-[20px] font-semibold text-[#0F172A] dark:text-white flex items-center gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-rose-500" />
                    <span>Missing Decisions</span>
                  </h2>
                  <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                    {activeAudit.missingDecisions.filter((m) => m.status === 'missing').length}{' '}
                    Missing
                  </span>
                </div>

                {activeAudit.missingDecisions.length === 0 ? (
                  <p className="text-sm text-[#64748B] dark:text-slate-400">
                    All category-relevant decisions covered.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activeAudit.missingDecisions.map((item) => {
                      const isConfirmed = item.status === 'confirmed';
                      const isMl = item.status === 'ml-assumed';
                      const MissingIcon = getRequirementIcon(item.title);
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border p-4 transition-colors duration-100 flex flex-wrap items-center justify-between gap-3 ${
                            isConfirmed
                              ? 'bg-[#ECFDF5] border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/25'
                              : isMl
                              ? 'bg-[#EEF2FF] border-indigo-200 dark:bg-indigo-500/10 dark:border-indigo-500/30'
                              : 'bg-[#FFF1F2] border-rose-200/90 dark:bg-rose-500/10 dark:border-rose-500/25'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <div
                              className={`w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border flex items-center justify-center shrink-0 mt-0.5 ${
                                isConfirmed
                                  ? 'border-emerald-200 dark:border-emerald-500/30'
                                  : isMl
                                  ? 'border-indigo-200 dark:border-indigo-500/30'
                                  : 'border-rose-200 dark:border-rose-500/30'
                              }`}
                            >
                              <MissingIcon
                                className={`w-4 h-4 ${
                                  isConfirmed
                                    ? 'text-[#059669]'
                                    : isMl
                                    ? 'text-[#6366F1]'
                                    : 'text-rose-600 dark:text-rose-400'
                                }`}
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[15px] font-semibold text-[#0F172A] dark:text-white">
                                  {item.title}
                                </span>
                                {isMl && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-200">
                                    ML-Assumed Default
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                                {isConfirmed
                                  ? `Client approved: “${item.clientApproval?.evidenceQuote}”`
                                  : isMl
                                  ? item.mlDefault
                                  : item.detail}
                              </div>
                            </div>
                          </div>

                          {isConfirmed ? (
                            <span className="text-xs font-semibold text-[#059669] bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 dark:text-emerald-300 px-3 py-1 rounded-lg shrink-0">
                              Confirmed
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openResolveDialog('missing', item)}
                              className="px-3.5 py-1.5 rounded-xl border border-rose-300 bg-white hover:bg-rose-50 text-rose-700 dark:bg-slate-900 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-500/10 text-xs font-semibold transition-colors duration-150 cursor-pointer shrink-0"
                            >
                              Add
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* VIEW EVIDENCE MODAL */}
      {evidenceModal && (
        <div
          onClick={() => setEvidenceModal(null)}
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-xl space-y-3 relative"
          >
            <button
              type="button"
              onClick={() => setEvidenceModal(null)}
              className="absolute top-4 right-4 p-1 text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
              {evidenceModal.title}
            </h3>
            <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] dark:bg-emerald-500/20 dark:text-emerald-300">
              {evidenceModal.status}
            </span>
            <div className="rounded-xl bg-[#F6F8FC] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-3 text-xs text-[#0F172A] dark:text-slate-200">
              <div className="font-semibold text-[#64748B] dark:text-slate-400 mb-1">
                Exact Supporting Quote
              </div>
              “{evidenceModal.quote}”
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-400">{evidenceModal.note}</p>
          </div>
        </div>
      )}

      {/* EDIT REQUIREMENT MODAL */}
      {editModal && (
        <div
          onClick={() => setEditModal(null)}
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-xl space-y-4"
          >
            <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
              Edit Requirement Name
            </h3>
            <input
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:bg-[#F6F8FC] dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  editRequirementItem(editModal.group, editModal.id, editValue);
                  setEditModal(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors duration-150 cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CLARIFY / ADD MISSING DECISION MODAL */}
      {resolveModal && (
        <div
          onClick={() => setResolveModal(null)}
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-xl space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setResolveModal(null)}
              className="absolute top-4 right-4 p-1 text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                {resolveModal.type === 'missing' ? 'Add Decision' : 'Clarify Term'}:{' '}
                {resolveModal.item.title}
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                Guardrail: Items cannot become <strong>Client-Confirmed</strong> without supporting
                client evidence and recorded client approval.
              </p>
            </div>

            <form onSubmit={(e) => handleResolveSubmit(e, 'confirmed')} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1">
                  Supporting Client Quote / Decision Detail
                </label>
                <input
                  type="text"
                  value={resolveQuote}
                  onChange={(e) => setResolveQuote(e.target.value)}
                  placeholder='e.g. "Client confirmed Stripe in USD on Vercel"'
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1">
                  Recorded Client Approval Note (Channel &amp; Date)
                </label>
                <input
                  type="text"
                  value={resolveApproval}
                  onChange={(e) => setResolveApproval(e.target.value)}
                  placeholder="e.g. Approved by client via WhatsApp on Dec 12"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                {resolveModal.type === 'missing' ? (
                  <button
                    type="button"
                    onClick={() => handleResolveSubmit(null, 'ml-assumed')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6366F1] hover:bg-indigo-600 text-white text-xs font-semibold transition-colors duration-150 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Save as ML-Assumed Default
                  </button>
                ) : (
                  <span className="text-[11px] text-[#64748B] dark:text-slate-400 inline-flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Client approval note required
                  </span>
                )}

                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors duration-150 cursor-pointer"
                >
                  Confirm with Client Evidence
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        audit={activeAudit}
        onNotified={notify}
      />

      <ShareApprovalModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        project={activeAudit}
        currentUser={currentUser}
        onNotified={notify}
      />
    </div>
  );
}
