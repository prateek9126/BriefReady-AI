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
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Plug className="w-5 h-5 text-indigo-600" />
          Integration Hub
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Connect messaging channels and issue trackers to streamline brief intake.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between gap-4"
          >
            <div>
              <h2 className="text-sm font-bold text-slate-900">{item.name}</h2>
              <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => toggle(item.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer shrink-0 ${
                item.connected
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-indigo-600 border-indigo-600 text-white'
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
