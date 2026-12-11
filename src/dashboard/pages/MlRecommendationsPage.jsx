import { useEffect, useState } from 'react';
import {
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  Database,
  Edit3,
  Plus,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { mlApi } from '../../services/api';
import { useWorkspace } from '../context/useWorkspace';
import { PROJECT_CATEGORIES } from '../utils/auditEngine';

export default function MlRecommendationsPage() {
  const {
    activeAudit,
    currentUser,
    mlPayload,
    mlRecommendations,
    applyRecommendationAction,
    saveClientDeadline,
    notify,
  } = useWorkspace();

  const [deadline, setDeadline] = useState(activeAudit.clientResponseDeadline || '2026-12-18');
  const [fallbackTriggered, setFallbackTriggered] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [selectedAlt, setSelectedAlt] = useState({});

  const [historicalBriefs, setHistoricalBriefs] = useState([]);
  const [showAddBrief, setShowAddBrief] = useState(false);
  const [briefForm, setBriefForm] = useState({
    title: '',
    category: PROJECT_CATEGORIES[0],
    frontend: 'React + Tailwind CSS',
    backend: 'Node.js + Express',
    database: 'Persistent JSON / PostgreSQL',
    hosting: 'Vercel + Render Persistent Disk',
    paymentGateway: 'Stripe Checkout',
    pricingRange: '$4,000 – $6,000',
    timeline: '4–6 weeks',
    authentication: 'JWT + Email/Password',
    commonFeatures: 'user login, payment gateway, dashboard',
    deliveryTerms: 'Weekly staging + 14-day warranty',
  });

  useEffect(() => {
    if (!currentUser) return;
    mlApi
      .historicalBriefs()
      .then((res) => setHistoricalBriefs(res.historicalBriefs || []))
      .catch(() => {});
  }, [currentUser]);

  const pendingQuestionsCount = activeAudit.questions.filter((q) => q.status === 'pending').length;

  const handleAddHistoricalBrief = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      notify('Sign in with Demo Account to add historical approved briefs.');
      return;
    }
    try {
      const payload = {
        ...briefForm,
        commonFeatures: briefForm.commonFeatures
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await mlApi.addHistoricalBrief(payload);
      setHistoricalBriefs((prev) => [res.historicalBrief, ...prev]);
      setShowAddBrief(false);
      setBriefForm((f) => ({ ...f, title: '' }));
      notify('Added approved historical brief to historicalBriefs.json.');
    } catch (err) {
      notify(err.message);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Unresponsive Client Fallback */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-purple-600" />
                ML Recommendations &amp; Unresponsive Client Fallback
              </h1>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
                ML-Assumed Default
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              TF-IDF + Cosine Similarity matching across {historicalBriefs.length || 4} approved
              historical briefs for <strong>{activeAudit.projectName}</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddBrief((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-indigo-600" />
            Import / Add Historical Brief
          </button>
        </div>

        {/* Client Deadline & Immediate Estimate Controls */}
        <div className="rounded-xl bg-purple-50/60 border border-purple-200 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-purple-950 flex items-center gap-1.5">
              <CalendarClock className="w-4 h-4 text-purple-600" />
              Unresponsive Client Fallback Policy ({pendingQuestionsCount} Unresolved Questions)
            </div>
            <p className="text-[11px] text-purple-800">
              If the client misses the response deadline or needs an immediate ballpark, review these
              purple planning assumptions—never auto-promoted to client-confirmed.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-purple-200 bg-white text-xs text-slate-800"
            />
            <button
              type="button"
              onClick={() => saveClientDeadline(deadline)}
              className="px-3 py-1.5 rounded-lg border border-purple-300 bg-white text-xs font-semibold text-purple-900 hover:bg-purple-100 cursor-pointer"
            >
              Set Deadline
            </button>
            <button
              type="button"
              onClick={() => {
                setFallbackTriggered(true);
                notify('Immediate fallback estimate generated from historical matches.');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Trigger Immediate Estimate
            </button>
          </div>
        </div>

        {mlPayload?.disclaimer && (
          <div className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2">
            <strong>Model Transparency:</strong> {mlPayload.disclaimer}
          </div>
        )}
      </div>

      {/* Add Historical Brief Inline Form */}
      {showAddBrief && (
        <form
          onSubmit={handleAddHistoricalBrief}
          className="bg-white rounded-2xl border border-indigo-200 p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Add / Import Approved Historical Project Brief
            </h2>
            <button
              type="button"
              onClick={() => setShowAddBrief(false)}
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Brief Title (e.g. Acme Store v1.0)"
              value={briefForm.title}
              onChange={(e) => setBriefForm({ ...briefForm, title: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <select
              value={briefForm.category}
              onChange={(e) => setBriefForm({ ...briefForm, category: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              required
              placeholder="Hosting (e.g. Vercel + Render)"
              value={briefForm.hosting}
              onChange={(e) => setBriefForm({ ...briefForm, hosting: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              required
              placeholder="Pricing Range (e.g. $4,000 - $6,000)"
              value={briefForm.pricingRange}
              onChange={(e) => setBriefForm({ ...briefForm, pricingRange: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              required
              placeholder="Timeline (e.g. 4-6 weeks)"
              value={briefForm.timeline}
              onChange={(e) => setBriefForm({ ...briefForm, timeline: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              placeholder="Common features (comma-separated)"
              value={briefForm.commonFeatures}
              onChange={(e) => setBriefForm({ ...briefForm, commonFeatures: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold cursor-pointer"
            >
              Save to Historical Briefs
            </button>
          </div>
        </form>
      )}

      {/* Top Historical Matches Strip */}
      {mlPayload?.topMatches?.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {mlPayload.topMatches.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                  {m.category}
                </span>
                <span className="text-[11px] font-semibold text-purple-700">
                  Cosine: {Math.round(m.similarity * 100)}%
                </span>
              </div>
              <div className="text-xs font-bold text-slate-900">{m.title}</div>
              <div className="text-[11px] text-slate-500">
                {m.timeline} · {m.pricingRange}
              </div>
              {m.matchedKeywords?.length > 0 && (
                <div className="text-[10px] text-slate-400">
                  Matched tokens: {m.matchedKeywords.join(', ')}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Recommendation Cards Grid */}
      {!currentUser ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-xs text-slate-600">
          Sign in using the <strong>Sign In with Demo Account</strong> button above to generate live
          TF-IDF recommendations from <code>historicalBriefs.json</code>.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {mlRecommendations.map((rec) => {
            const displayVal = selectedAlt[rec.id] || rec.editedValue || rec.suggestedValue;
            const isAccepted = rec.decisionState === 'accepted';
            const isRejected = rec.decisionState === 'rejected';

            return (
              <div
                key={rec.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs space-y-3 ${
                  isAccepted
                    ? 'border-purple-400 bg-purple-50/25'
                    : isRejected
                    ? 'border-slate-200 opacity-65'
                    : fallbackTriggered
                    ? 'border-purple-300'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{rec.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{rec.source}</div>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                    {rec.isIndustryTemplateFallback
                      ? 'Industry-Template Suggestion'
                      : 'ML-Assumed Default'}
                  </span>
                </div>

                {/* Suggested Value / Inline Edit */}
                {editingId === rec.id ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-purple-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await applyRecommendationAction(rec.id, {
                          action: 'edit',
                          editedValue: editValue,
                          title: rec.title,
                        });
                        setEditingId(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl bg-purple-50/70 border border-purple-200 px-3.5 py-2.5 text-sm font-bold text-purple-950">
                    {displayVal}
                  </div>
                )}

                <div className="text-[11px] text-slate-600 space-y-1">
                  <div>
                    <strong>Similarity Indicator:</strong> {rec.similarityIndicator}
                  </div>
                  <div>
                    <strong>Why Recommended:</strong> {rec.whyRecommended}
                  </div>
                  {rec.historicalEvidence && (
                    <div className="text-slate-500">
                      <strong>Historical Evidence:</strong> {rec.historicalEvidence.title} (Approved{' '}
                      {rec.historicalEvidence.approvedAt})
                    </div>
                  )}
                </div>

                {/* Alternative Options */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase mr-1">
                    Alternatives:
                  </span>
                  {(rec.alternatives || []).map((alt) => (
                    <button
                      key={alt}
                      type="button"
                      onClick={() => setSelectedAlt((p) => ({ ...p, [rec.id]: alt }))}
                      className={`px-2 py-0.5 rounded-md border text-[11px] cursor-pointer ${
                        displayVal === alt
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {alt}
                    </button>
                  ))}
                </div>

                {/* 4 Action Buttons */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      applyRecommendationAction(rec.id, {
                        action: 'accept',
                        editedValue: displayVal,
                        title: rec.title,
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-[11px] font-semibold transition-colors duration-150 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isAccepted ? 'Accepted Assumption' : 'Accept as Planning Assumption'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      applyRecommendationAction(rec.id, { action: 'reject', title: rec.title })
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 text-[11px] font-semibold text-slate-600 cursor-pointer"
                  >
                    Reject
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(rec.id);
                      setEditValue(displayVal);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      applyRecommendationAction(rec.id, {
                        action: 'request_approval',
                        editedValue: displayVal,
                        title: rec.title,
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-[11px] font-semibold text-indigo-800 cursor-pointer"
                  >
                    <Send className="w-3 h-3" />
                    Request Client Approval
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Historical Approved Briefs Library */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Database className="w-4 h-4 text-indigo-600" />
          Approved Historical Briefs Repository ({historicalBriefs.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {historicalBriefs.map((hb) => (
            <div key={hb.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <strong className="text-slate-900">{hb.title}</strong>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  {hb.category}
                </span>
              </div>
              <div className="text-slate-600">
                Stack: {hb.techStack?.frontend} · {hb.techStack?.backend} · {hb.hosting}
              </div>
              <div className="text-slate-500">
                {hb.pricingRange} · {hb.timeline} · Auth: {hb.authentication}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
