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
      <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
            Client Question Queue · {activeAudit.projectName}
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
            {pendingList.length} pending clarification prompts · Recording a client reply updates
            Active Audit automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl bg-[#F6F8FC] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 p-1 gap-1">
            <button
              type="button"
              onClick={() => setChannel('chat')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-100 cursor-pointer ${
                channel === 'chat'
                  ? 'bg-[#ECFDF5] text-[#059669] border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30'
                  : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 border border-transparent'
              }`}
            >
              WhatsApp / Slack
            </button>
            <button
              type="button"
              onClick={() => setChannel('email')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-100 cursor-pointer ${
                channel === 'email'
                  ? 'bg-[#ECFDF5] text-[#059669] border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30'
                  : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 border border-transparent'
              }`}
            >
              Formal Email
            </button>
          </div>

          <button
            type="button"
            onClick={copyAllPending}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-[0_2px_8px_rgba(5,150,105,0.22)] transition-colors duration-100 cursor-pointer"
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
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors duration-100 cursor-pointer ${
              filter === tab.key
                ? 'bg-[#ECFDF5] text-[#059669] border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40'
                : 'bg-white text-[#64748B] border-[#E2E8F0] hover:bg-[#F6F8FC] hover:text-[#0F172A] dark:bg-[#111923] dark:text-slate-400 dark:border-slate-800'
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
              className={`bg-white dark:bg-[#111923] rounded-2xl border p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3 transition-colors duration-150 ${
                isResolved
                  ? 'border-emerald-200 bg-[#ECFDF5]/40 dark:border-emerald-500/30 dark:bg-emerald-500/5'
                  : 'border-[#E2E8F0] dark:border-slate-800'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        isResolved
                          ? 'bg-[#ECFDF5] text-[#059669] border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'bg-[#FFFBEB] text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300'
                      }`}
                    >
                      {isResolved ? 'Resolved' : 'Pending Reply'}
                    </span>
                    <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                      {q.topic}
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-[#6366F1] shrink-0" />
                    {q.question}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => copySingle(q)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F6F8FC] text-xs font-semibold text-[#0F172A] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors duration-150 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Question
                </button>
              </div>

              {/* Preview Box */}
              <div className="rounded-xl bg-[#F6F8FC] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-3.5 text-xs text-[#0F172A] dark:text-slate-200 whitespace-pre-line">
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
                    className={`px-3 py-1 rounded-lg border text-xs font-medium transition-colors duration-100 cursor-pointer ${
                      responses[q.id] === opt
                        ? 'bg-[#EEF2FF] border-[#6366F1]/50 text-[#4338CA] dark:bg-indigo-500/20 dark:text-indigo-200'
                        : 'bg-white border-[#E2E8F0] text-[#64748B] hover:bg-[#F6F8FC] hover:text-[#0F172A] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    ○ {opt}
                  </button>
                ))}
              </div>

              {/* Record Client Response */}
              {isResolved ? (
                <div className="flex items-center gap-2 text-xs text-[#065F46] bg-[#ECFDF5] border border-emerald-200 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-200 rounded-xl px-3.5 py-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                  <span>
                    <strong>Recorded Client Response:</strong> {q.response}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <div className="relative flex-1">
                    <MessageSquare className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-3" />
                    <input
                      type="text"
                      value={responses[q.id] || ''}
                      onChange={(e) =>
                        setResponses((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder="Record client response or select an option above..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => resolveQuestionItem(q.id, responses[q.id])}
                    className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors duration-150 cursor-pointer shrink-0"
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
