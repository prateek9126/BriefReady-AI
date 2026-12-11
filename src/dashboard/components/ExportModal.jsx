import { useMemo, useState } from 'react';
import { Download, FileText, X } from 'lucide-react';
import {
  buildBriefMarkdown,
  buildBriefPlainText,
  createBriefPdfDoc,
  downloadTextFile,
} from '../utils/exportBrief';

export default function ExportModal({ open, onClose, audit, onNotified }) {
  const [tab, setTab] = useState('preview'); // 'preview' | 'markdown' | 'text'

  const markdownContent = useMemo(() => (audit ? buildBriefMarkdown(audit) : ''), [audit]);
  const plainTextContent = useMemo(() => (audit ? buildBriefPlainText(audit) : ''), [audit]);

  if (!open || !audit) return null;

  const slug = audit.projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const handleDownloadPdf = () => {
    const doc = createBriefPdfDoc(audit);
    doc.save(`${slug}-brief-${audit.version || 'v1.0'}.pdf`);
    onNotified?.('Downloaded formatted PDF Project Brief.');
  };

  const handleDownloadMd = () => {
    downloadTextFile(`${slug}-brief.md`, markdownContent, 'text/markdown;charset=utf-8');
    onNotified?.('Downloaded Markdown Project Brief.');
  };

  const handleDownloadTxt = () => {
    downloadTextFile(`${slug}-brief.txt`, plainTextContent, 'text/plain;charset=utf-8');
    onNotified?.('Downloaded Plain Text Project Brief.');
  };

  const b = audit.livingBrief || {};
  const assumedList = [
    ...audit.missingDecisions
      .filter((m) => m.status === 'ml-assumed')
      .map((m) => `${m.title}: ${m.mlDefault}`),
    ...(b.assumptions || []),
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[95] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              Export &amp; Preview Project Brief ({audit.version || 'v1.0'})
            </h3>
            <p className="text-xs text-slate-500">
              Confirmed client facts and ML-assumed defaults are strictly separated.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5 text-xs">
              {[
                { id: 'preview', label: 'PDF Preview' },
                { id: 'markdown', label: 'Markdown' },
                { id: 'text', label: 'Plain Text' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                    tab === t.id ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close export modal"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Preview Body */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-100/70">
          {tab === 'preview' && (
            <div className="max-w-3xl mx-auto bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden text-xs text-slate-700">
              <div className="bg-[#0B1215] px-6 py-4 text-white flex items-center justify-between">
                <div>
                  <div className="text-base font-bold text-emerald-400">BriefReady</div>
                  <div className="text-[11px] text-slate-300">
                    Evidence-Anchored Project Brief &amp; Scope Baseline
                  </div>
                </div>
                <div className="text-right text-[11px] text-slate-300">
                  <div>Version: {audit.version || 'v1.0'}</div>
                  <div>{audit.approvalStatus || b.draftStatus || 'Draft'}</div>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1">
                    {audit.projectName} — {audit.clientName}
                  </h4>
                  <p className="text-slate-600">{b.overview}</p>
                </div>

                {/* Confirmed Facts (Green) */}
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
                  <div className="font-bold text-emerald-900">
                    Confirmed Requirements &amp; Exact Quotes (CONFIRMED)
                  </div>
                  {audit.confirmedFacts.map((f) => (
                    <div key={f.id} className="text-emerald-950">
                      • <strong>{f.title}</strong> — Quote: “{f.quote}”
                    </div>
                  ))}
                </div>

                {/* Unclear & Missing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 space-y-1">
                    <div className="font-bold text-amber-900">Unclear Requirements</div>
                    {audit.unclearTerms
                      .filter((u) => u.status === 'unclear')
                      .map((u) => (
                        <div key={u.id}>• {u.title}</div>
                      ))}
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 space-y-1">
                    <div className="font-bold text-rose-900">Missing Decisions</div>
                    {audit.missingDecisions
                      .filter((m) => m.status === 'missing')
                      .map((m) => (
                        <div key={m.id}>• {m.title}</div>
                      ))}
                  </div>
                </div>

                {/* ML-Assumed Defaults (Visually Separated Purple Box) */}
                <div className="rounded-xl border-2 border-dashed border-purple-300 bg-purple-50/50 p-4 space-y-1.5">
                  <div className="font-bold text-purple-900">
                    ML-Assumed Defaults (Planning Assumptions — NOT Client-Confirmed)
                  </div>
                  {assumedList.length === 0 ? (
                    <div className="text-purple-700">None applied.</div>
                  ) : (
                    assumedList.map((a, i) => (
                      <div key={i} className="text-purple-900">
                        • {a}
                      </div>
                    ))
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                  <div>
                    <strong>Technical Stack:</strong> {b.technicalStack}
                  </div>
                  <div>
                    <strong>Timeline &amp; Budget:</strong> {b.timeline} · {b.budget}
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex flex-wrap justify-between gap-3">
                  <span>
                    <strong>Client Sign-Off:</strong>{' '}
                    {audit.clientApprovedBy || 'Pending Client Signature'}
                  </span>
                  <span>
                    <strong>Timestamp:</strong> {audit.clientApprovedAt || 'Pending'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {tab === 'markdown' && (
            <pre className="bg-slate-900 text-emerald-100 p-5 rounded-xl text-xs overflow-x-auto leading-relaxed">
              {markdownContent}
            </pre>
          )}

          {tab === 'text' && (
            <pre className="bg-white border border-slate-200 text-slate-800 p-5 rounded-xl text-xs overflow-x-auto leading-relaxed">
              {plainTextContent}
            </pre>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Plain Text
          </button>
          <button
            type="button"
            onClick={handleDownloadMd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-indigo-200 bg-indigo-50 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Markdown
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}
