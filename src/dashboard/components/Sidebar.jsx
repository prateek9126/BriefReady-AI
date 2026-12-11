import { NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderKanban,
  GitCompare,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';
import { useWorkspace } from '../context/useWorkspace';

const MAIN_NAV_ITEMS = [
  {
    to: '/dashboard/active-audit',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    to: '/dashboard/living-brief',
    label: 'Project Brief',
    icon: FileText,
  },
  {
    to: '/dashboard/question-queue',
    label: 'Client Questions',
    icon: MessageSquare,
  },
  {
    to: '/dashboard/scope-diff',
    label: 'Scope Changes',
    icon: GitCompare,
  },
  {
    to: '/dashboard/history',
    label: 'My Projects',
    icon: FolderKanban,
  },
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const navigate = useNavigate();
  const { currentUser, logoutUser } = useWorkspace();

  const displayName = currentUser?.name || 'Alex Carter';
  const displayRole = currentUser?.role || 'Freelance Builder';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <>
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 bg-white border-r border-[#E2E8F0] dark:bg-[#0F172A] dark:border-slate-800 flex flex-col justify-between transition-[width,transform,background-color,border-color] duration-150 ${
          collapsed ? 'w-[76px]' : 'w-[248px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="p-4 flex-1 overflow-y-auto">
          {/* Top Brand + Mobile Close / Desktop Collapse */}
          <div className="flex items-center justify-between gap-2 pb-5">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
              title="Back to BriefReady Home"
            >
              <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] border border-emerald-200 dark:bg-emerald-500/15 dark:border-emerald-400/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4.5 h-4.5 text-[#059669] dark:text-emerald-400" />
              </div>
              {!collapsed && (
                <span className="font-display text-[16px] font-bold tracking-tight text-[#0F172A] dark:text-white whitespace-nowrap">
                  BriefReady
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar width"
              className="hidden lg:inline-flex p-1.5 rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F6F8FC] dark:border-slate-700 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/[0.06] transition-colors duration-150 cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] dark:border-slate-700 dark:text-slate-400 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Action: + New Project */}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              navigate('/dashboard/new-audit');
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-sm shadow-[0_2px_10px_-2px_rgba(5,150,105,0.35)] transition-colors duration-100 mb-6 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            {!collapsed && <span>New Project</span>}
          </button>

          {/* 5 Clean Main Navigation Options */}
          <nav className="space-y-1.5" aria-label="Dashboard Navigation">
            {MAIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={handleNavClick}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center ${
                      collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
                    } py-2.5 rounded-xl text-sm transition-colors duration-100 whitespace-nowrap ${
                      isActive
                        ? 'bg-[#ECFDF5] text-[#059669] font-semibold border border-emerald-200/80 shadow-2xs dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                        : 'text-[#64748B] font-medium hover:bg-[#F6F8FC] hover:text-[#0F172A] border border-transparent dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`w-4.5 h-4.5 shrink-0 ${
                          isActive
                            ? 'text-[#059669] dark:text-emerald-400'
                            : 'text-[#64748B] dark:text-slate-400'
                        }`}
                      />
                      {!collapsed && <span>{item.label}</span>}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom: Settings, Theme Toggle & User Profile */}
        <div className="p-4 border-t border-[#E2E8F0] dark:border-slate-800 space-y-2.5 bg-white dark:bg-[#0F172A]">
          <div className={`flex items-center ${collapsed ? 'flex-col gap-2' : 'gap-2'}`}>
            <NavLink
              to="/dashboard/settings"
              onClick={handleNavClick}
              title={collapsed ? 'Settings' : undefined}
              className={({ isActive }) =>
                `flex-1 flex items-center ${
                  collapsed ? 'justify-center px-2 w-full' : 'gap-3 px-3.5'
                } py-2 rounded-xl text-sm transition-colors duration-100 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#ECFDF5] text-[#059669] font-semibold border border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                    : 'text-[#64748B] font-medium hover:bg-[#F6F8FC] hover:text-[#0F172A] border border-transparent dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Settings
                    className={`w-4.5 h-4.5 shrink-0 ${
                      isActive
                        ? 'text-[#059669] dark:text-emerald-400'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  />
                  {!collapsed && <span>Settings</span>}
                </>
              )}
            </NavLink>

            <ThemeToggle compact />
          </div>

          <div
            className={`pt-3 border-t border-[#E2E8F0] dark:border-slate-800 flex items-center ${
              collapsed ? 'flex-col gap-2' : 'justify-between gap-2'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[#059669] dark:bg-emerald-500/20 dark:border-emerald-400/30 dark:text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#0F172A] dark:text-white truncate">
                    {displayName}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                    {displayRole}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={async () => {
                await logoutUser();
                navigate('/');
              }}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-1.5 rounded-lg text-[#64748B] hover:text-rose-600 hover:bg-[#FFF1F2] dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 transition-colors duration-150 cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
