import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, LogIn, Menu, ShieldCheck } from 'lucide-react';
import Sidebar from './Sidebar';
import { authApi } from '../../services/api';
import { useWorkspace } from '../context/useWorkspace';

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const { toast, currentUser, authChecked, syncFromBackend, notify } = useWorkspace();
  const navigate = useNavigate();
  const location = useLocation();

  const handleQuickDemoSignIn = async () => {
    setConnecting(true);
    try {
      await authApi.login({
        email: 'alex@briefready.dev',
        password: 'BriefReady#2026',
      });
      await syncFromBackend();
      notify('Signed in as Alex Carter — persistent JSON storage active.');
    } catch (err) {
      notify(err.message || 'Backend unavailable — running in local preview mode.');
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#0F172A] flex">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-[252px]'
        }`}
      >
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="p-2 rounded-lg border border-slate-200 text-slate-700 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>BriefReady</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Landing
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto space-y-4">
          {authChecked && !currentUser && (
            <div className="bg-white rounded-2xl border border-indigo-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="text-xs text-slate-600">
                <strong className="text-slate-900">Preview Session:</strong> Sign in to persist
                audits, scope baselines, and logs permanently to JSON files on the server.
              </div>
              <button
                type="button"
                disabled={connecting}
                onClick={handleQuickDemoSignIn}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                {connecting ? 'Connecting...' : 'Sign In with Demo Account'}
              </button>
            </div>
          )}

          {!authChecked ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-20 bg-white rounded-2xl border border-slate-200" />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="h-64 bg-white rounded-2xl border border-slate-200" />
                <div className="h-64 bg-white rounded-2xl border border-slate-200" />
              </div>
            </div>
          ) : (
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          )}
        </main>
      </div>

      {/* Global Dashboard Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[90] flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-xl border border-emerald-400/40">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
