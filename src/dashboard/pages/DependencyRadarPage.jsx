import { AlertTriangle, CheckCircle2, Radar, ShieldAlert } from 'lucide-react';
import { useWorkspace } from '../context/useWorkspace';

const RISK_STYLES = {
  High: {
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    card: 'border-rose-200/80',
    icon: ShieldAlert,
    iconColor: 'text-rose-600',
  },
  Medium: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    card: 'border-amber-200/80',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  Low: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    card: 'border-emerald-200/80',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
};

export default function DependencyRadarPage() {
  const { activeAudit, notify } = useWorkspace();
  const deps = activeAudit.dependencies || [];

  const highCount = deps.filter((d) => d.risk === 'High').length;
  const medCount = deps.filter((d) => d.risk === 'Medium').length;
  const lowCount = deps.filter((d) => d.risk === 'Low').length;

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
            <Radar className="w-5 h-5 text-[#059669]" />
            Dependency Radar · {activeAudit.projectName}
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
            Technical risk assessment across infrastructure, auth, payments, security, and release
            dependencies.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="px-3 py-1 rounded-full bg-[#FFF1F2] text-rose-800 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30">
            {highCount} High Risk
          </span>
          <span className="px-3 py-1 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30">
            {medCount} Medium Risk
          </span>
          <span className="px-3 py-1 rounded-full bg-[#ECFDF5] text-[#059669] border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30">
            {lowCount} Low Risk
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {deps.map((dep) => {
          const style = RISK_STYLES[dep.risk] || RISK_STYLES.Medium;
          const Icon = style.icon;
          return (
            <div
              key={dep.id}
              className={`bg-white dark:bg-[#111923] rounded-2xl border p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4 dark:border-slate-800 ${style.card}`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4.5 h-4.5 ${style.iconColor}`} />
                    <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">
                      {dep.area}
                    </h2>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${style.badge}`}
                  >
                    {dep.risk} Risk
                  </span>
                </div>

                <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                  Status: <span className="text-[#0F172A] dark:text-slate-200">{dep.status}</span>
                </div>

                <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                  {dep.explanation}
                </p>
              </div>

              <button
                type="button"
                onClick={() => notify(`Flagged ${dep.area} dependency for client follow-up.`)}
                className="w-full py-2 rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] hover:bg-slate-100 text-xs font-semibold text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors duration-150 cursor-pointer"
              >
                Queue Clarification
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
