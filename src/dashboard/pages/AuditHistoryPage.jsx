import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ArrowUpRight, History, Search, Trash2 } from 'lucide-react';
import { useWorkspace } from '../context/useWorkspace';
import { calculateMetrics, PROJECT_CATEGORIES } from '../utils/auditEngine';

export default function AuditHistoryPage() {
  const { history, activityLog, loadAuditFromHistory, deleteProjectById, currentUser } = useWorkspace();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const filtered = history.filter((item) => {
    const matchesQuery =
      item.projectName.toLowerCase().includes(query.toLowerCase()) ||
      item.clientName.toLowerCase().includes(query.toLowerCase());
    const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesQuery && matchesCat;
  });

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
              <History className="w-5 h-5 text-[#059669]" />
              Audit History
            </h1>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30">
              {currentUser ? 'JSON Persisted' : 'Demonstration Data'}
            </span>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
            Search past client brief audits and reload any snapshot into Active Audit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search project or client..."
              className="pl-9 pr-3 py-2 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-all duration-150 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-all duration-150 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
          >
            <option value="All">All Categories</option>
            {PROJECT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Searchable Project Cards */}
        <div className="lg:col-span-8 space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
              No projects match your current search or filter.
            </div>
          ) : (
            filtered.map((item) => {
              const m = calculateMetrics(item);
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-4 hover:border-emerald-300 dark:hover:border-emerald-500/40 transition-all duration-150"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">
                        {item.projectName}
                      </h2>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F6F8FC] border border-[#E2E8F0] text-[#64748B] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                        {item.category}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] dark:bg-emerald-500/20 dark:text-emerald-300">
                        {item.source}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      {item.clientName} · Audited {item.createdAt}
                    </p>
                    <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 pt-1">
                      <span className="text-[#059669] font-semibold">{m.confirmedPct}% Confirmed</span>{' '}
                      · <span className="text-amber-600">{m.unclearPct}% Unclear</span> ·{' '}
                      <span className="text-rose-600">{m.missingPct}% Missing</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        loadAuditFromHistory(item.id);
                        navigate('/dashboard/active-audit');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors duration-150 cursor-pointer"
                    >
                      <span>Open Audit</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(item)}
                      title="Delete project"
                      aria-label={`Delete ${item.projectName}`}
                      className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Recent Activity Feed */}
        <div className="lg:col-span-4 bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3 h-fit">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#059669]" />
            Recent Activity (Demo)
          </h2>
          <div className="space-y-3">
            {activityLog.map((act) => (
              <div
                key={act.id}
                className="pb-3 border-b border-[#E2E8F0] dark:border-slate-800 last:border-none last:pb-0"
              >
                <div className="flex items-center justify-between text-[11px] mb-0.5">
                  <span className="font-semibold text-[#0F172A] dark:text-white">{act.project}</span>
                  <span className="text-[#64748B] dark:text-slate-400">{act.time}</span>
                </div>
                <p className="text-xs text-[#64748B] dark:text-slate-400">{act.action}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {confirmDelete && (
        <div
          onClick={() => setConfirmDelete(null)}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 p-5 shadow-xl space-y-3"
          >
            <h3 className="text-base font-bold text-slate-900">Delete Project?</h3>
            <p className="text-xs text-slate-600">
              Permanently remove <strong>{confirmDelete.projectName}</strong> from your workspace?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = confirmDelete.id;
                  setConfirmDelete(null);
                  await deleteProjectById(id);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
