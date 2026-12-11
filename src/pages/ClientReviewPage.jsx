import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { clientReviewApi } from '../services/api';

export default function ClientReviewPage() {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [brief, setBrief] = useState(null);
  const [shareInfo, setShareInfo] = useState(null);

  const [signerName, setSignerName] = useState('');
  const [answers, setAnswers] = useState({});
  const [assumptionDecisions, setAssumptionDecisions] = useState({});
  const [requestedChanges, setRequestedChanges] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState('');

  useEffect(() => {
    let active = true;
    clientReviewApi
      .get(token)
      .then((res) => {
        if (!active) return;
        setBrief(res.brief);
        setShareInfo(res.shareInfo);
        setSignerName(res.brief.clientName || '');
      })
      .catch((err) => {
        if (active) setError(err.message || 'Review link unavailable.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (approveFinalScope) => {
    setSubmitting(true);
    setSubmittedMsg('');
    try {
      const res = await clientReviewApi.respond(token, {
        clientSignerName: signerName,
        questionAnswers: answers,
        assumptionDecisions,
        requestedChanges,
        approveFinalScope,
      });
      setBrief(res.project);
      setSubmittedMsg(
        approveFinalScope
          ? `Scope approved by ${signerName} and timestamped (${res.project.clientApprovedAt}).`
          : 'Your answers and feedback have been recorded.'
      );
      setRequestedChanges('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F8FC] dark:bg-[#0B1117] flex items-center justify-center p-6">
        <div className="w-full max-w-2xl bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-8 space-y-4 animate-pulse">
          <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
          <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-2/3" />
          <div className="h-32 bg-slate-100 dark:bg-slate-800 rounded" />
        </div>
      </div>
    );
  }

  if (error || !brief) {
    return (
      <div className="min-h-screen bg-[#F6F8FC] dark:bg-[#0B1117] flex items-center justify-center p-6">
        <div className="max-w-md bg-white dark:bg-[#111923] rounded-2xl border border-rose-200 dark:border-rose-500/30 p-6 text-center space-y-3 shadow-sm">
          <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
          <h1 className="text-lg font-bold text-[#0F172A] dark:text-white">
            Review Link Unavailable
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  const mlAssumptions = (brief.missingDecisions || []).filter((m) => m.status === 'ml-assumed');

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#0F172A] dark:bg-[#0B1117] dark:text-slate-100 py-8 px-4 sm:px-6 transition-colors duration-100">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#059669] dark:text-emerald-400 font-bold text-sm mb-1">
              <ShieldCheck className="w-5 h-5" />
              <span>BriefReady · Client Scope Review Portal</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white">
              {brief.projectName}
            </h1>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
              Prepared for {shareInfo?.clientName} · Version {brief.version} · Link expires{' '}
              {shareInfo?.expiresAt?.slice(0, 10)}
            </p>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              brief.approvalStatus === 'Client-Approved Scope'
                ? 'bg-[#ECFDF5] text-[#059669] border border-emerald-200'
                : 'bg-[#EEF2FF] text-[#6366F1] border border-indigo-200'
            }`}
          >
            {brief.approvalStatus}
          </span>
        </div>

        {/* Confirmed Facts */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900">
            1. Verified Requirements (From Your Messages)
          </h2>
          <div className="space-y-2">
            {(brief.confirmedFacts || []).map((f) => (
              <div
                key={f.id}
                className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200 text-xs flex items-center justify-between gap-2"
              >
                <span>
                  <strong className="text-emerald-950">{f.title}</strong> — Quote: “{f.quote}”
                </span>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Confirmed
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Clarification Questions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900">2. Pending Clarification Questions</h2>
          {(brief.questions || []).filter((q) => q.status === 'pending').length === 0 ? (
            <p className="text-xs text-emerald-700">All clarification questions have been answered.</p>
          ) : (
            (brief.questions || [])
              .filter((q) => q.status === 'pending')
              .map((q) => (
                <div key={q.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-slate-900">{q.question}</div>
                  <div className="flex flex-wrap gap-2">
                    {(q.options || []).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt }))}
                        className={`px-3 py-1 rounded-lg border text-xs transition-colors duration-150 cursor-pointer ${
                          answers[q.id] === opt
                            ? 'bg-[#059669] text-white border-[#059669]'
                            : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:bg-[#F6F8FC]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={answers[q.id] || ''}
                    onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                    placeholder="Or type your custom answer..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                  />
                </div>
              ))
          )}
        </div>

        {/* Proposed ML-Assumed Defaults */}
        {mlAssumptions.length > 0 && (
          <div className="bg-white rounded-2xl border border-purple-200 p-6 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-purple-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              3. Proposed Planning Assumptions (Requires Your Approval)
            </h2>
            {mlAssumptions.map((m) => (
              <div
                key={m.id}
                className="p-3.5 rounded-xl bg-purple-50/50 border border-purple-200 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{m.title}</div>
                  <div className="text-purple-900">{m.mlDefault}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAssumptionDecisions((p) => ({ ...p, [m.id]: 'approve' }))}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      assumptionDecisions[m.id] === 'approve'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-emerald-300 text-emerald-800'
                    }`}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setAssumptionDecisions((p) => ({ ...p, [m.id]: 'reject' }))}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      assumptionDecisions[m.id] === 'reject'
                        ? 'bg-rose-600 text-white'
                        : 'bg-white border border-rose-300 text-rose-700'
                    }`}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Request Changes & Final Sign-Off */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900">4. Request Changes or Approve Final Scope</h2>
          <textarea
            rows={3}
            value={requestedChanges}
            onChange={(e) => setRequestedChanges(e.target.value)}
            placeholder="Optional: Note any scope modifications or additions..."
            className="w-full p-3 rounded-xl border border-slate-200 text-xs"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <input
              type="text"
              value={signerName}
              onChange={(e) => setSignerName(e.target.value)}
              placeholder="Your Full Name for Sign-Off"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
            />
            <div className="flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmit(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Submit Feedback Only
              </button>
              <button
                type="button"
                disabled={submitting || !signerName.trim()}
                onClick={() => handleSubmit(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Lock className="w-3.5 h-3.5" />
                Approve Final Scope
              </button>
            </div>
          </div>

          {submittedMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{submittedMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
