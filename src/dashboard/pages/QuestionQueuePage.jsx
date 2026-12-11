import { useState } from 'react';
import { CheckCircle2, Copy, HelpCircle, MessageSquare } from 'lucide-react';
import { useWorkspace } from '../context/useWorkspace';

export default function QuestionQueuePage() {
  const { activeAudit, resolveQuestionItem, notify } = useWorkspace();
  const [channel, setChannel] = useState('chat'); // 'chat' | 'email'
  const [filter, setFilter] = useState('all'); // 'all' | 'pending' | 'resolved'
  const [responses, setResponses] = useState({});

  const filteredQuestions = activeAudit.questions.filter((q) =>
    filter === 'all' ? true : q.status === filter
  );

  const pendingList = activeAudit.questions.filter((q) => q.status === 'pending');

  const formatPrompt = (q) => {
    if (channel === 'email' && q.formalEmail) return q.formalEmail;
    if (channel === 'chat' && q.conversationalMessage) return q.conversationalMessage;
    const opts = (q.options || []).map((o, idx) => `${idx + 1}. ${o}`).join('  ');
    if (channel === 'email') {
      return `Subject: Scope Clarification Needed (${q.topic}) — ${activeAudit.projectName}\n\nHi ${activeAudit.clientName},\nCould you please confirm: ${q.question}\nOptions: ${opts}`;
    }
    return `Quick check on *${q.topic}*: ${q.question}\nOptions: ${opts}`;
  };

  const copySingle = async (q) => {
    try {
      await navigator.clipboard.writeText(formatPrompt(q));
      notify(`Copied question for "${q.topic}".`);
    } catch {
      notify('Question copied/ready.');
    }
  };

  const copyAllPending = async () => {
    if (pendingList.length === 0) {
      notify('No pending questions to copy.');
      return;
    }
    const text = pendingList.map((q, idx) => `${idx + 1}) ${formatPrompt(q)}`).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      notify(`Copied all ${pendingList.length} pending clarification questions.`);
    } catch {
      notify(`Prepared ${pendingList.length} pending questions.`);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Client Question Queue · {activeAudit.projectName}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {pendingList.length} pending clarification prompts · Recording a client reply updates
            Active Audit automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1">
            <button
              type="button"
              onClick={() => setChannel('chat')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                channel === 'chat' ? 'bg-indigo-600 text-white' : 'text-slate-600'
              }`}
            >
              WhatsApp / Slack
            </button>
            <button
              type="button"
              onClick={() => setChannel('email')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                channel === 'email' ? 'bg-indigo-600 text-white' : 'text-slate-600'
              }`}
            >
              Formal Email
            </button>
          </div>

          <button
            type="button"
            onClick={copyAllPending}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy All Questions ({pendingList.length})
          </button>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2">
        {[
          { key: 'all', label: `All (${activeAudit.questions.length})` },
          { key: 'pending', label: `Pending (${pendingList.length})` },
          {
            key: 'resolved',
            label: `Resolved (${activeAudit.questions.length - pendingList.length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
              filter === tab.key
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Question Cards */}
      <div className="space-y-4">
        {filteredQuestions.map((q) => {
          const isResolved = q.status === 'resolved';
          return (
            <div
              key={q.id}
              className={`bg-white rounded-2xl border p-5 shadow-xs space-y-3 ${
                isResolved ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        isResolved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isResolved ? 'Resolved' : 'Pending Reply'}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{q.topic}</span>
                  </div>
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                    {q.question}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => copySingle(q)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Question
                </button>
              </div>

              {/* Preview Box */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 whitespace-pre-line">
                {formatPrompt(q)}
              </div>

              {/* Multiple-Choice Quick Options */}
              <div className="flex flex-wrap gap-2">
                {(q.options || []).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={isResolved}
                    onClick={() => setResponses((prev) => ({ ...prev, [q.id]: opt }))}
                    className={`px-3 py-1 rounded-lg border text-xs font-medium transition cursor-pointer ${
                      responses[q.id] === opt
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    ○ {opt}
                  </button>
                ))}
              </div>

              {/* Record Client Response */}
              {isResolved ? (
                <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Recorded Client Response:</strong> {q.response}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <div className="relative flex-1">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={responses[q.id] || ''}
                      onChange={(e) =>
                        setResponses((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder="Record client response or select an option above..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => resolveQuestionItem(q.id, responses[q.id])}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shrink-0"
                  >
                    Mark Question Resolved
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
