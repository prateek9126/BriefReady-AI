import { useState } from 'react';
import { CheckCircle2, CheckSquare, Download, FileText, Lock, Plus, Save, Square, Unlock } from 'lucide-react';
import ExportModal from '../components/ExportModal';
import MlRecommendationsPage from './MlRecommendationsPage';
import { useWorkspace } from '../context/useWorkspace';

export default function LivingBriefPage() {
  const { activeAudit, updateLivingBrief, toggleLockScope, notify } = useWorkspace();
  const brief = activeAudit.livingBrief;

  const [newFuncReq, setNewFuncReq] = useState('');
  const [newDeliverable, setNewDeliverable] = useState('');
  const [exportOpen, setExportOpen] = useState(false);
  const [briefTab, setBriefTab] = useState('brief'); // 'brief' | 'evidence' | 'ml'

  const toggleChecklist = (field, id) => {
    const updated = brief[field].map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    updateLivingBrief({ [field]: updated });
  };

  const addChecklistItem = (field, text, setter) => {
    if (!text.trim()) return;
    const next = [
      ...brief[field],
      { id: `${field}-${Date.now()}`, text: text.trim(), checked: false },
    ];
    updateLivingBrief({ [field]: next });
    setter('');
  };

  const updateListLines = (field, rawText) => {
    updateLivingBrief({
      [field]: rawText.split('\n').filter((line) => line.trim() !== ''),
    });
  };

  return (
    <div className="space-y-5">
      {/* Project Brief Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-white dark:bg-[#111923] border border-[#E2E8F0] dark:border-slate-800 p-1 gap-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          {[
            { id: 'brief', label: 'Editable Brief' },
            { id: 'evidence', label: 'Confirmed Facts & Evidence' },
            { id: 'ml', label: 'ML Recommendations' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBriefTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-100 cursor-pointer ${
                briefTab === tab.id
                  ? 'bg-[#ECFDF5] text-[#059669] border border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F6F8FC] border border-transparent dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/[0.05]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {briefTab === 'ml' ? (
        <MlRecommendationsPage />
      ) : briefTab === 'evidence' ? (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Confirmed Facts &amp; Source Evidence · {activeAudit.projectName}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Every verified requirement is anchored to an exact quote and character span from the
                original client message.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Brief
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Verbatim Client Message ({activeAudit.source})
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700 leading-relaxed">
              “{activeAudit.originalMessage}”
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeAudit.confirmedFacts.map((fact) => (
              <div
                key={fact.id}
                className="bg-white rounded-2xl border border-emerald-200 p-4 shadow-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    {fact.title}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Confirmed
                  </span>
                </div>
                <div className="text-xs text-emerald-800 font-medium">
                  Exact Quote: “{fact.quote}”
                </div>
                <div className="text-[11px] text-slate-500">
                  {fact.evidenceNote || 'Verified against original client communication.'}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
      {/* Header */}
      <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-1">
            <h1 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
              Living Brief · {activeAudit.projectName}
            </h1>
            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                activeAudit.locked
                  ? 'bg-[#ECFDF5] text-[#059669] border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30'
                  : 'bg-[#FFFBEB] text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30'
              }`}
            >
              {brief.draftStatus}
            </span>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-400 flex items-center gap-1.5">
            <Save className="w-3.5 h-3.5 text-[#059669]" />
            <span>{brief.lastSaved} · Inline edits persist automatically</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleLockScope}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F6F8FC] text-xs font-semibold text-[#0F172A] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors duration-150 cursor-pointer"
          >
            {activeAudit.locked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            <span>{activeAudit.locked ? 'Unlock Draft' : 'Lock Scope v1.0'}</span>
          </button>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-[0_2px_8px_rgba(5,150,105,0.22)] transition-colors duration-100 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export PDF / MD</span>
          </button>
        </div>
      </div>

      {/* 12 Structured Editable Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. Project Overview */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
          <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-600" />
            1. Project Overview
          </label>
          <textarea
            rows={3}
            value={brief.overview}
            onChange={(e) => updateLivingBrief({ overview: e.target.value })}
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-700 leading-relaxed focus:bg-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* 2. Objectives */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
          <label className="text-sm font-bold text-slate-900">2. Objectives (one per line)</label>
          <textarea
            rows={3}
            value={brief.objectives.join('\n')}
            onChange={(e) => updateListLines('objectives', e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-700 leading-relaxed focus:bg-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* 3. Functional Requirements (Checklist Controls) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="text-sm font-bold text-slate-900">
            3. Functional Requirements (Checklist)
          </div>
          <div className="space-y-2">
            {brief.functionalRequirements.map((req) => (
              <div
                key={req.id}
                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200"
              >
                <button
                  type="button"
                  onClick={() => toggleChecklist('functionalRequirements', req.id)}
                  className="mt-0.5 text-emerald-600 cursor-pointer"
                >
                  {req.checked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                </button>
                <input
                  type="text"
                  value={req.text}
                  onChange={(e) => {
                    const updated = brief.functionalRequirements.map((r) =>
                      r.id === req.id ? { ...r, text: e.target.value } : r
                    );
                    updateLivingBrief({ functionalRequirements: updated });
                  }}
                  className={`flex-1 bg-transparent text-xs focus:outline-none ${
                    req.checked ? 'text-slate-800 font-medium' : 'text-slate-500'
                  }`}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newFuncReq}
              onChange={(e) => setNewFuncReq(e.target.value)}
              placeholder="Add functional requirement..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={() =>
                addChecklistItem('functionalRequirements', newFuncReq, setNewFuncReq)
              }
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors duration-150 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        {/* 4. Non-Functional Requirements */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
          <label className="text-sm font-bold text-slate-900">
            4. Non-Functional Requirements (one per line)
          </label>
          <textarea
            rows={5}
            value={brief.nonFunctionalRequirements.join('\n')}
            onChange={(e) => updateListLines('nonFunctionalRequirements', e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-700 leading-relaxed focus:bg-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* 5. Deliverables (Checklist Controls) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="text-sm font-bold text-slate-900">5. Deliverables (Checklist)</div>
          <div className="space-y-2">
            {brief.deliverables.map((del) => (
              <div
                key={del.id}
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200"
              >
                <button
                  type="button"
                  onClick={() => toggleChecklist('deliverables', del.id)}
                  className="text-indigo-600 cursor-pointer"
                >
                  {del.checked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                </button>
                <input
                  type="text"
                  value={del.text}
                  onChange={(e) => {
                    const updated = brief.deliverables.map((d) =>
                      d.id === del.id ? { ...d, text: e.target.value } : d
                    );
                    updateLivingBrief({ deliverables: updated });
                  }}
                  className="flex-1 bg-transparent text-xs text-slate-800 focus:outline-none"
                />
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newDeliverable}
              onChange={(e) => setNewDeliverable(e.target.value)}
              placeholder="Add milestone deliverable..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={() => addChecklistItem('deliverables', newDeliverable, setNewDeliverable)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        {/* 6. Technical Stack & 7. Timeline & 8. Budget */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-900 mb-1">
              6. Technical Stack
            </label>
            <input
              type="text"
              value={brief.technicalStack}
              onChange={(e) => updateLivingBrief({ technicalStack: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-900 mb-1">7. Timeline</label>
            <input
              type="text"
              value={brief.timeline}
              onChange={(e) => updateLivingBrief({ timeline: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-900 mb-1">8. Budget</label>
            <input
              type="text"
              value={brief.budget}
              onChange={(e) => updateLivingBrief({ budget: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* 9. Dependencies */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
          <label className="text-sm font-bold text-slate-900">9. Dependencies</label>
          <textarea
            rows={3}
            value={brief.dependencies}
            onChange={(e) => updateLivingBrief({ dependencies: e.target.value })}
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-700 leading-relaxed focus:bg-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* 10. Assumptions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
          <label className="text-sm font-bold text-slate-900">10. Assumptions (one per line)</label>
          <textarea
            rows={3}
            value={brief.assumptions.join('\n')}
            onChange={(e) => updateListLines('assumptions', e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-700 leading-relaxed focus:bg-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* 11. Out-of-Scope Items */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
          <label className="text-sm font-bold text-slate-900">
            11. Out-of-Scope Items (one per line)
          </label>
          <textarea
            rows={3}
            value={brief.outOfScope.join('\n')}
            onChange={(e) => updateListLines('outOfScope', e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-700 leading-relaxed focus:bg-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* 12. Acceptance Criteria */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
          <label className="text-sm font-bold text-slate-900">
            12. Acceptance Criteria (one per line)
          </label>
          <textarea
            rows={3}
            value={brief.acceptanceCriteria.join('\n')}
            onChange={(e) => updateListLines('acceptanceCriteria', e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-700 leading-relaxed focus:bg-white focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => notify('Living Brief snapshot saved.')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
        >
          <Save className="w-4 h-4" />
          Save Brief Snapshot
        </button>
      </div>

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        audit={activeAudit}
        onNotified={notify}
      />
        </>
      )}
    </div>
  );
}
