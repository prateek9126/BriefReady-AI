import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  GitCompare,
  History,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { projectsApi } from '../../services/api';
import { useWorkspace } from '../context/useWorkspace';

export default function ScopeDiffPage() {
  const { activeAudit, currentUser, toggleLockScope, runScopeDiff, notify } = useWorkspace();

  const [followUpText, setFollowUpText] = useState(
    'Hey! Also can we add Arabic multi-language support, integrate Salesforce CRM, remove product catalog, and move deadline to next week?'
  );
  const [baselines, setBaselines] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeDiff, setActiveDiff] = useState(null);

  const [approvalStatusChoice, setApprovalStatusChoice] = useState('Freelancer-Locked Draft');
  const [approvalEvidence, setApprovalEvidence] = useState('');
  const [selectedBaselineVersion, setSelectedBaselineVersion] = useState('');
  const [compareVersionA, setCompareVersionA] = useState('');
  const [compareVersionB, setCompareVersionB] = useState('');

  const unresolvedQuestions = activeAudit.questions.filter((q) => q.status === 'pending').length;
  const assumptionCount =
    (activeAudit.livingBrief?.assumptions || []).length +
    activeAudit.missingDecisions.filter((m) => m.status === 'ml-assumed').length;

  const loadBaselineHistory = () => {
    if (!currentUser || !activeAudit?.id) return;
    projectsApi
      .listBaselines(activeAudit.id)
      .then((res) => {
        const bList = res.baselines || [];
        setBaselines(bList);
        setAuditLogs(res.auditLogs || []);
        if (bList.length > 0) {
          setSelectedBaselineVersion((curr) => curr || bList[0].version);
          setCompareVersionA((curr) => curr || bList[bList.length - 1].version);
          setCompareVersionB((curr) => curr || bList[0].version);
        }
        if ((res.scopeChanges || []).length > 0 && !activeDiff) {
          setActiveDiff(res.scopeChanges[0]);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadBaselineHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, activeAudit?.id]);

  const handleLockNewVersion = async (major = false) => {
    const locked = await toggleLockScope({
      approvalStatus: approvalStatusChoice,
      approvalEvidence,
      major,
      reason: `Locked baseline (${approvalStatusChoice})`,
    });
    if (locked) {
      setApprovalEvidence('');
      loadBaselineHistory();
    }
  };

  const handleRunDiff = async () => {
    const diffRes = await runScopeDiff(followUpText, selectedBaselineVersion);
    if (diffRes) {
      setActiveDiff(diffRes);
      loadBaselineHistory();
    }
  };

  const handleChangeDecision = async (changeId, action) => {
    if (!currentUser) {
      notify('Sign in to persist change impact decisions.');
      return;
    }
    try {
      const res = await projectsApi.decideScopeChange(activeAudit.id, changeId, {
        action,
        reason: `Freelancer selected ${action}`,
      });
      setActiveDiff(res.scopeChange);
      loadBaselineHistory();
      notify(`Change marked "${action.replace('_', ' ')}".`);
    } catch (err) {
      notify(err.message);
    }
  };

  const versionAObj = baselines.find((b) => b.version === compareVersionA);
  const versionBObj = baselines.find((b) => b.version === compareVersionB);

  return (
    <div className="space-y-5">
      {/* Header + Baseline Lock Panel */}
      <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
              <GitCompare className="w-5 h-5 text-[#059669]" />
              Scope-Shield Baseline &amp; Creep Detection · {activeAudit.projectName}
            </h1>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
              Lock immutable scope versions (v1.0, v1.1, v2.0), compare incoming messages
              side-by-side, and assess change impact.
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#EEF2FF] text-[#6366F1] border border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30">
            Active Version: {activeAudit.version || 'v1.0'}
          </span>
        </div>

        {/* Unresolved Warnings Before Locking */}
        {(unresolvedQuestions > 0 || assumptionCount > 0) && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Pre-lock Check: <strong>{unresolvedQuestions} unresolved questions</strong> and{' '}
              <strong>{assumptionCount} planning assumptions</strong> exist. Locking preserves them
              explicitly inside the immutable snapshot.
            </span>
          </div>
        )}

        {/* Lock Version Controls */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <select
            value={approvalStatusChoice}
            onChange={(e) => setApprovalStatusChoice(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] bg-[#F6F8FC] focus:bg-white focus:outline-none focus:border-[#059669] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
          >
            <option value="Freelancer-Locked Draft">Freelancer-Locked Draft</option>
            <option value="Client-Approved Scope">Client-Approved Scope (Requires Evidence)</option>
          </select>

          {approvalStatusChoice === 'Client-Approved Scope' && (
            <input
              type="text"
              value={approvalEvidence}
              onChange={(e) => setApprovalEvidence(e.target.value)}
              placeholder="Client sign-off reference (e.g. Approved via email Dec 11)"
              className="flex-1 min-w-[240px] px-3 py-2 rounded-xl border border-emerald-300 bg-[#F6F8FC] text-xs text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#059669] dark:bg-slate-900 dark:text-white"
            />
          )}

          <button
            type="button"
            onClick={() => handleLockNewVersion(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-[0_2px_8px_rgba(5,150,105,0.22)] transition-colors duration-100 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            Lock Next Minor Version
          </button>

          <button
            type="button"
            onClick={() => handleLockNewVersion(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] hover:bg-slate-100 text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 text-xs font-semibold transition-colors duration-150 cursor-pointer"
          >
            Lock Major (v2.0+)
          </button>
        </div>
      </div>

      {/* Follow-Up Message Comparison Trigger */}
      <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-bold text-[#0F172A] dark:text-white">
            Analyze New Client Message Against Locked Baseline
          </label>
          {baselines.length > 0 && (
            <select
              value={selectedBaselineVersion}
              onChange={(e) => setSelectedBaselineVersion(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F6F8FC] text-xs font-semibold text-[#0F172A] dark:bg-slate-900 dark:border-slate-700 dark:text-white"
            >
              {baselines.map((b) => (
                <option key={b.id} value={b.version}>
                  Compare vs {b.version} ({b.approvalStatus})
                </option>
              ))}
            </select>
          )}
        </div>

        <textarea
          rows={3}
          value={followUpText}
          onChange={(e) => setFollowUpText(e.target.value)}
          className="w-full p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] text-xs text-[#0F172A] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
        />

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleRunDiff}
            className="px-5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-[0_2px_8px_rgba(5,150,105,0.22)] transition-colors duration-100 cursor-pointer"
          >
            Detect Scope Creep &amp; Run Impact Analysis →
          </button>
        </div>
      </div>

      {/* Side-by-Side Comparison (Left: Original Scope v1.0 | Right: Proposed Updated Scope) */}
      {activeDiff && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* LEFT: Original Scope */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Original Scope ({activeDiff.leftOriginalScope?.version || activeDiff.baselineVersion})
              </h2>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {activeDiff.leftOriginalScope?.approvalStatus || 'Immutable Baseline'}
              </span>
            </div>

            <div className="space-y-2">
              {(activeDiff.leftOriginalScope?.items || []).map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>{item.title}</strong> (“{item.quote}”)
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Proposed Updated Scope (Green = Additions, Red = Removals, Amber = Modifications) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Proposed Updated Scope</h2>
              <div className="flex gap-1.5 text-[10px] font-bold">
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">Green: Added</span>
                <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800">Red: Removed</span>
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800">Amber: Modified</span>
              </div>
            </div>

            <div className="space-y-2">
              {(activeDiff.rightProposedScope?.items || []).map((item) => {
                const style =
                  item.diffStatus === 'addition'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : item.diffStatus === 'removal'
                    ? 'bg-rose-50 border-rose-300 text-rose-900 line-through'
                    : item.diffStatus === 'modification'
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-slate-50 border-slate-200 text-slate-700';

                const prefix =
                  item.diffStatus === 'addition'
                    ? '+ '
                    : item.diffStatus === 'removal'
                    ? '− '
                    : item.diffStatus === 'modification'
                    ? '~ '
                    : '';

                return (
                  <div key={item.id} className={`p-2.5 rounded-xl border text-xs ${style}`}>
                    <strong>
                      {prefix}
                      {item.title}
                    </strong>{' '}
                    <span className="opacity-80">(“{item.quote}”)</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Change Impact Analysis Cards */}
      {activeDiff?.changes?.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              Change Impact Analysis ({activeDiff.changes.length} Detected)
            </h2>
            <span className="text-[11px] text-slate-500">
              Effort, timeline &amp; cost figures are suggested estimates only.
            </span>
          </div>

          <div className="space-y-3">
            {activeDiff.changes.map((chg) => {
              const badgeStyle =
                chg.changeType === 'addition'
                  ? 'bg-emerald-100 text-emerald-800'
                  : chg.changeType === 'removal'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-amber-100 text-amber-800';

              return (
                <div
                  key={chg.id}
                  className="rounded-xl border border-slate-200 p-4 bg-slate-50/60 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${badgeStyle}`}>
                        {chg.category}
                      </span>
                      <span className="text-xs font-bold text-slate-900">{chg.description}</span>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 capitalize">
                      Status: {chg.approvalStatus.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                    <div className="bg-white rounded-lg border border-slate-200 p-2.5">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">Original</div>
                      <div className="text-slate-700 mt-0.5">{chg.originalRequirement}</div>
                    </div>
                    <div className="bg-white rounded-lg border border-slate-200 p-2.5">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">Proposed</div>
                      <div className="text-slate-900 font-medium mt-0.5">{chg.newRequirement}</div>
                    </div>
                    <div className="bg-white rounded-lg border border-slate-200 p-2.5">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">
                        Client Evidence
                      </div>
                      <div className="text-indigo-700 mt-0.5">“{chg.supportingEvidence}”</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap gap-3 text-[11px] font-medium text-slate-700">
                      <span>Effort: {chg.estimatedEffort}</span>
                      <span>Timeline: {chg.timelineImpact}</span>
                      <span>Cost: {chg.costImpact}</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleChangeDecision(chg.id, 'accept')}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChangeDecision(chg.id, 'reject')}
                        className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChangeDecision(chg.id, 'request_clarification')}
                        className="px-3 py-1 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-[11px] font-semibold cursor-pointer"
                      >
                        Request Clarification
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Version History Comparison & Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-600" />
              Immutable Scope Version History ({baselines.length})
            </h2>
            {baselines.length >= 2 && (
              <div className="flex items-center gap-1.5 text-xs">
                <select
                  value={compareVersionA}
                  onChange={(e) => setCompareVersionA(e.target.value)}
                  className="px-2 py-1 rounded border border-slate-200 text-xs"
                >
                  {baselines.map((b) => (
                    <option key={b.id} value={b.version}>
                      {b.version}
                    </option>
                  ))}
                </select>
                <span>vs</span>
                <select
                  value={compareVersionB}
                  onChange={(e) => setCompareVersionB(e.target.value)}
                  className="px-2 py-1 rounded border border-slate-200 text-xs"
                >
                  {baselines.map((b) => (
                    <option key={b.id} value={b.version}>
                      {b.version}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {versionAObj && versionBObj && compareVersionA !== compareVersionB && (
            <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 p-3 text-xs text-indigo-950">
              Comparing <strong>{versionAObj.version}</strong> ({versionAObj.requirements?.length || 0}{' '}
              reqs) → <strong>{versionBObj.version}</strong> ({versionBObj.requirements?.length || 0}{' '}
              reqs · {versionBObj.approvalStatus})
            </div>
          )}

          <div className="space-y-2">
            {baselines.map((b) => (
              <div
                key={b.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-slate-900">
                    {b.version} · {b.approvalStatus}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Locked by {b.lockedBy} on {b.createdAt?.slice(0, 10)} ·{' '}
                    {b.requirements?.length || 0} confirmed, {b.assumptions?.length || 0} assumptions
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                  Immutable
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Project Audit Log</h2>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="flex items-center justify-between text-[11px] text-slate-500 mb-0.5">
                  <span className="font-semibold text-slate-800">{log.user || 'Alex Carter'}</span>
                  <span>{log.createdAt?.slice(0, 19).replace('T', ' ')}</span>
                </div>
                <div className="text-slate-800 font-medium">{log.action}</div>
                {log.reason && <div className="text-[11px] text-slate-500">Reason: {log.reason}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
