import { useState } from 'react';
import { Settings } from 'lucide-react';
import IntegrationsPage from './IntegrationsPage';
import { useWorkspace } from '../context/useWorkspace';

export default function SettingsPage() {
  const { currentUser, updateProfile, uiPrefs, updateUiPrefs, notify } = useWorkspace();
  const [name, setName] = useState(currentUser?.name || 'Alex Carter');
  const [role, setRole] = useState(currentUser?.role || 'Freelance Builder');
  const [storageMode] = useState('Persistent Atomic JSON Files (server/data/*.json)');
  const [settingsTab, setSettingsTab] = useState('account'); // 'account' | 'integrations'

  const handleSave = async () => {
    if (currentUser) {
      await updateProfile({ name, role });
    } else {
      notify('UI preferences saved locally (Sign in to save profile to JSON storage).');
    }
  };

  return (
    <div className="space-y-5">
      {/* Settings Section Tabs */}
      <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 gap-1 shadow-2xs">
        {[
          { id: 'account', label: 'Account & Preferences' },
          { id: 'integrations', label: 'Integrations' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSettingsTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              settingsTab === tab.id
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {settingsTab === 'integrations' ? (
        <IntegrationsPage />
      ) : (
        <div className="max-w-3xl space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Settings className="w-5 h-5 text-emerald-600" />
              Account &amp; Preferences
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage your profile, audit verification strictness, ML fallback labeling, and JSON
              storage.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="text-sm font-bold text-slate-900">
                  Strict Fact-Only Audit Guardrail
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Require verbatim client evidence or recorded approval before marking any gap
                  Confirmed.
                </p>
              </div>
              <input
                type="checkbox"
                checked={uiPrefs.strictMode}
                onChange={(e) => updateUiPrefs({ strictMode: e.target.checked })}
                className="w-4 h-4 accent-emerald-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="text-sm font-bold text-slate-900">
                  Label Predicted Defaults in Purple (ML-Assumed Default)
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Visually isolate historical ML predictions from client-verified quotes.
                </p>
              </div>
              <input
                type="checkbox"
                checked={uiPrefs.mlFallback}
                onChange={(e) => updateUiPrefs({ mlFallback: e.target.checked })}
                className="w-4 h-4 accent-purple-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="text-sm font-bold text-slate-900 mb-1">Permanent Storage Engine</div>
              <input
                type="text"
                readOnly
                value={storageMode}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSave}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
