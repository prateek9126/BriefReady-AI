import { useState } from 'react';
import { Moon, Settings, Sun } from 'lucide-react';
import IntegrationsPage from './IntegrationsPage';
import { useWorkspace } from '../context/useWorkspace';
import { useTheme } from '../../context/useTheme';

export default function SettingsPage() {
  const { currentUser, updateProfile, uiPrefs, updateUiPrefs, notify } = useWorkspace();
  const { theme, setTheme } = useTheme();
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
      <div className="inline-flex rounded-xl bg-white dark:bg-[#111923] border border-[#E2E8F0] dark:border-slate-800 p-1 gap-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {[
          { id: 'account', label: 'Account & Preferences' },
          { id: 'integrations', label: 'Integrations' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSettingsTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-100 cursor-pointer ${
              settingsTab === tab.id
                ? 'bg-[#ECFDF5] text-[#059669] border border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F6F8FC] border border-transparent dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/[0.05]'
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
          <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <h1 className="font-display text-xl font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#059669]" />
              Account &amp; Preferences
            </h1>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
              Manage your profile, theme appearance, audit verification strictness, and JSON
              storage.
            </p>
          </div>

          <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-[#E2E8F0] dark:border-slate-800">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                  Role
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                />
              </div>
            </div>

            {/* Theme Appearance Selector */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0] dark:border-slate-800">
              <div>
                <div className="text-sm font-bold text-[#0F172A] dark:text-white">
                  Interface Theme
                </div>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                  Light Mode is default across landing and workspace views; switch to Dark Mode
                  anytime.
                </p>
              </div>
              <div className="inline-flex rounded-xl bg-[#F6F8FC] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-100 cursor-pointer ${
                    theme === 'light'
                      ? 'bg-white text-[#059669] shadow-2xs border border-[#E2E8F0]'
                      : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 border border-transparent'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-100 cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-[#1E293B] text-white shadow-2xs border border-slate-700'
                      : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 border border-transparent'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  Dark
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0] dark:border-slate-800">
              <div>
                <div className="text-sm font-bold text-[#0F172A] dark:text-white">
                  Strict Fact-Only Audit Guardrail
                </div>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                  Require verbatim client evidence or recorded approval before marking any gap
                  Confirmed.
                </p>
              </div>
              <input
                type="checkbox"
                checked={uiPrefs.strictMode}
                onChange={(e) => updateUiPrefs({ strictMode: e.target.checked })}
                className="w-4 h-4 accent-[#059669] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0] dark:border-slate-800">
              <div>
                <div className="text-sm font-bold text-[#0F172A] dark:text-white">
                  Label Predicted Defaults in Purple (ML-Assumed Default)
                </div>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                  Visually isolate historical ML predictions from client-verified quotes.
                </p>
              </div>
              <input
                type="checkbox"
                checked={uiPrefs.mlFallback}
                onChange={(e) => updateUiPrefs({ mlFallback: e.target.checked })}
                className="w-4 h-4 accent-[#6366F1] cursor-pointer"
              />
            </div>

            <div>
              <div className="text-sm font-bold text-[#0F172A] dark:text-white mb-1.5">
                Permanent Storage Engine
              </div>
              <input
                type="text"
                readOnly
                value={storageMode}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] text-xs text-[#64748B] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSave}
                className="px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-[0_2px_8px_rgba(5,150,105,0.22)] transition-colors duration-100 cursor-pointer"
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
