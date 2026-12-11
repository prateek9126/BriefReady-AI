import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, LogIn, Menu, ShieldCheck } from 'lucide-react';
import Sidebar from './Sidebar';
import ThemeToggle from '../../components/ThemeToggle';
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
    <div className="min-h-screen bg-[#F6F8FC] text-[#0F172A] dark:bg-[#0B1117] dark:text-slate-100 flex transition-colors duration-200">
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
        <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] dark:bg-[#0F172A]/95 dark:border-slate-800 px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="p-2 rounded-xl border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F6F8FC] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 font-display font-bold text-sm text-[#0F172A] dark:text-white">
              <ShieldCheck className="w-4 h-4 text-[#059669]" />
              <span>BriefReady</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-[#F6F8FC] dark:text-slate-300 dark:hover:text-white transition-colors duration-150 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Landing
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-5">
          {authChecked && !currentUser && (
            <div className="bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                <strong className="text-[#0F172A] dark:text-white">Preview Session:</strong> Sign in
                to persist audits, scope baselines, and logs permanently to JSON files on the server.
              </div>
              <button
                type="button"
                disabled={connecting}
                onClick={handleQuickDemoSignIn}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-[0_2px_8px_rgba(5,150,105,0.22)] transition-all duration-150 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                {connecting ? 'Connecting...' : 'Sign In with Demo Account'}
              </button>
            </div>
          )}

          {!authChecked ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-20 bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800" />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="h-64 bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800" />
                <div className="h-64 bg-white dark:bg-[#111923] rounded-2xl border border-[#E2E8F0] dark:border-slate-800" />
              </div>
            </div>
          ) : (
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
            >
              <Outlet />
            </motion.div>
          )}
        </main>
      </div>

      {/* Global Dashboard Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[90] flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0F172A] text-white text-sm font-medium shadow-xl border border-emerald-500/40">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
