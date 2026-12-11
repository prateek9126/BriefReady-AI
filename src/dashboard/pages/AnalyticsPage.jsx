import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { useWorkspace } from '../context/useWorkspace';
import { calculateMetrics } from '../utils/auditEngine';

const DEMO_TREND_DATA = [
  { week: 'Wk 1', completeness: 42 },
  { week: 'Wk 2', completeness: 58 },
  { week: 'Wk 3', completeness: 69 },
  { week: 'Wk 4', completeness: 84 },
  { week: 'Wk 5', completeness: 92 },
];

export default function AnalyticsPage() {
  const { activeAudit, history } = useWorkspace();
  const metrics = calculateMetrics(activeAudit);

  const donutData = [
    { name: 'Confirmed', value: Math.max(1, metrics.confirmedPct), color: '#10B981' },
    { name: 'Unclear', value: Math.max(0, metrics.unclearPct), color: '#F59E0B' },
    { name: 'ML-Assumed', value: Math.max(0, metrics.assumedPct || 0), color: '#8B5CF6' },
    { name: 'Missing', value: Math.max(0, metrics.missingPct), color: '#EF4444' },
  ];

  const barData = history.slice(0, 5).map((item) => {
    const m = calculateMetrics(item);
    return {
      name: item.projectName.split(' ').slice(0, 2).join(' '),
      Confirmed: m.confirmedCount,
      Unclear: m.unclearCount,
      Missing: m.missingCount,
    };
  });

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#059669]" />
              Project Analytics
            </h1>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30">
              Demonstration &amp; Live Metrics
            </span>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
            Live audit metrics combined with demonstration historical trend series.
          </p>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Completeness', value: `${metrics.confirmedPct}%`, color: 'text-[#059669]' },
          { label: 'Confirmed Facts', value: metrics.confirmedCount, color: 'text-[#0F172A] dark:text-white' },
          { label: 'Open Ambiguities', value: metrics.unclearCount, color: 'text-amber-600' },
          { label: 'Projects Audited', value: history.length, color: 'text-[#6366F1]' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
          >
            <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">{kpi.label}</div>
            <div className={`text-2xl font-bold mt-1 ${kpi.color}`}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Donut Chart */}
        <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-white mb-4">
            Active Audit Breakdown ({activeAudit.projectName})
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={3}
                >
                  {donutData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs font-medium text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Confirmed ({metrics.confirmedPct}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Unclear ({metrics.unclearPct}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Assumed ({metrics.assumedPct || 0}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Missing ({metrics.missingPct}%)
            </span>
          </div>
        </div>

        {/* Bar Chart Across Projects */}
        <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-white mb-4">
            Requirement Clarity Across Projects
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="Confirmed" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Unclear" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Missing" fill="#F43F5E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Area Chart Trend */}
        <div className="lg:col-span-2 bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-white mb-4">
            Brief Completeness Velocity Over Time (Demonstration Trend)
          </h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DEMO_TREND_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="completeness"
                  stroke="#059669"
                  fill="#059669"
                  fillOpacity={0.14}
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
