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
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Radar className="w-5 h-5 text-emerald-600" />
            Dependency Radar · {activeAudit.projectName}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Technical risk assessment across infrastructure, auth, payments, security, and release
            dependencies.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800">
            {highCount} High Risk
          </span>
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800">
            {medCount} Medium Risk
          </span>
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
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
              className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between gap-4 ${style.card}`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4.5 h-4.5 ${style.iconColor}`} />
                    <h2 className="text-sm font-bold text-slate-900">{dep.area}</h2>
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${style.badge}`}>
                    {dep.risk} Risk
                  </span>
                </div>

                <div className="text-[11px] font-semibold text-slate-500">
                  Status: <span className="text-slate-800">{dep.status}</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{dep.explanation}</p>
              </div>

              <button
                type="button"
                onClick={() => notify(`Flagged ${dep.area} dependency for client follow-up.`)}
                className="w-full py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition cursor-pointer"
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
