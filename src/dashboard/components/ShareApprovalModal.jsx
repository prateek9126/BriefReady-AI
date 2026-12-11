import { useEffect, useState } from 'react';
import { Copy, ExternalLink, Link2, Trash2, X } from 'lucide-react';
import { projectsApi } from '../../services/api';

export default function ShareApprovalModal({ open, onClose, project, currentUser, onNotified }) {
  const [links, setLinks] = useState([]);
  const [expiresHours, setExpiresHours] = useState(72);
  const [loading, setLoading] = useState(false);
  const [renderNow] = useState(() => Date.now());

  const loadLinks = () => {
    if (!open || !currentUser || !project?.id) return;
    projectsApi
      .listShareLinks(project.id)
      .then((res) => setLinks(res.shareLinks || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadLinks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, currentUser, project?.id]);

  if (!open || !project) return null;

  const handleGenerate = async () => {
    if (!currentUser) {
      onNotified?.('Sign in with Demo Account first to generate revocable share tokens.');
      return;
    }
    setLoading(true);
    try {
      const res = await projectsApi.createShareLink(project.id, expiresHours);
      setLinks((prev) => [res.shareLink, ...prev]);
      onNotified?.('Generated expiring client review link.');
    } catch (err) {
      onNotified?.(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (tokenId) => {
    try {
      const res = await projectsApi.revokeShareLink(project.id, tokenId);
      setLinks((prev) => prev.map((l) => (l.id === tokenId ? res.shareLink : l)));
      onNotified?.('Revoked client review link.');
    } catch (err) {
      onNotified?.(err.message);
    }
  };

  const buildUrl = (token) => `${window.location.origin}/#/client-review/${token}`;

  const copyLink = async (token) => {
    try {
      await navigator.clipboard.writeText(buildUrl(token));
      onNotified?.('Copied client approval link to clipboard.');
    } catch {
      onNotified?.(buildUrl(token));
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[95] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-2xl space-y-4 relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close share modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-emerald-600" />
            Shareable Client Approval Links
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Generate a secure, expiring, revocable token so <strong>{project.clientName}</strong> can
            review requirements, answer questions, approve assumptions, and sign off Scope v1.0.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3">
          <select
            value={expiresHours}
            onChange={(e) => setExpiresHours(Number(e.target.value))}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700"
          >
            <option value={24}>Expires in 24 hours</option>
            <option value={72}>Expires in 72 hours</option>
            <option value={168}>Expires in 7 days</option>
          </select>

          <button
            type="button"
            disabled={loading}
            onClick={handleGenerate}
            className="px-4 py-1.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors duration-150 cursor-pointer"
          >
            {loading ? 'Creating...' : '+ Generate Review Link'}
          </button>
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto">
          {links.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">No active share links created yet.</p>
          ) : (
            links.map((link) => {
              const expired = new Date(link.expiresAt).getTime() <= renderNow;
              const disabled = link.revoked || expired;
              return (
                <div
                  key={link.id}
                  className={`p-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                    disabled ? 'bg-slate-50 border-slate-200 opacity-65' : 'bg-white border-emerald-200'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-[11px] text-slate-700 truncate">
                      /#/client-review/{link.token}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {link.revoked
                        ? 'Revoked'
                        : expired
                        ? 'Expired'
                        : `Expires ${link.expiresAt.slice(0, 16).replace('T', ' ')} UTC`}
                    </div>
                  </div>

                  {!disabled && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => copyLink(link.token)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                        title="Copy link"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <a
                        href={`#/client-review/${link.token}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg border border-slate-200 text-indigo-600 hover:bg-indigo-50"
                        title="Open client review page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleRevoke(link.id)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Revoke token"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
