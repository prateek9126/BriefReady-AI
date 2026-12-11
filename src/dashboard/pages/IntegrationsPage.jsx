import { useState } from 'react';
import { Plug } from 'lucide-react';
import { useWorkspace } from '../context/useWorkspace';

const INTEGRATIONS = [
  {
    id: 'slack',
    name: 'Slack Channels',
    desc: 'Import client threads directly into New Audit and push clarification prompts.',
    connected: true,
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    desc: 'Parse exported client chat logs and copy formatted multiple-choice prompts.',
    connected: true,
  },
  {
    id: 'email',
    name: 'Gmail / IMAP',
    desc: 'Pull project inquiry threads with exact sender timestamps.',
    connected: false,
  },
  {
    id: 'linear',
    name: 'Linear & Jira',
    desc: 'Convert Confirmed Facts into scoped engineering issues after Scope v1.0 lock.',
    connected: false,
  },
];

export default function IntegrationsPage() {
  const { notify } = useWorkspace();
  const [items, setItems] = useState(INTEGRATIONS);

  const toggle = (id) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, connected: !i.connected } : i))
    );
    notify('Integration status updated (Phase 2 local demo state).');
  };

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <h1 className="font-display text-xl font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
          <Plug className="w-5 h-5 text-[#059669]" />
          Integration Hub
        </h1>
        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
          Connect messaging channels and issue trackers to streamline brief intake.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex items-center justify-between gap-4"
          >
            <div>
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">{item.name}</h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">{item.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => toggle(item.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors duration-150 cursor-pointer shrink-0 ${
                item.connected
                  ? 'bg-[#ECFDF5] border-emerald-200 text-[#059669] dark:bg-emerald-500/20 dark:border-emerald-500/30 dark:text-emerald-300'
                  : 'bg-[#059669] border-[#059669] hover:bg-[#047857] text-white'
              }`}
            >
              {item.connected ? 'Connected' : 'Connect'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
