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
          className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 bg-white border-r border-slate-200/90 flex flex-col justify-between transition-all duration-200 ${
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
              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4.5 h-4.5 text-emerald-600" />
              </div>
              {!collapsed && (
                <span className="text-[16px] font-bold tracking-tight text-slate-900 whitespace-nowrap">
                  BriefReady
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar width"
              className="hidden lg:inline-flex p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition cursor-pointer"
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
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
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
            className={`w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm shadow-xs transition mb-6 cursor-pointer whitespace-nowrap`}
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
                    } py-2.5 rounded-xl text-sm transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                        : 'text-slate-700 font-medium hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`w-4.5 h-4.5 shrink-0 ${
                          isActive ? 'text-emerald-600' : 'text-slate-400'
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

        {/* Bottom: Settings & User Profile */}
        <div className="p-4 border-t border-slate-200/90 space-y-3 bg-white">
          <NavLink
            to="/dashboard/settings"
            onClick={handleNavClick}
            title={collapsed ? 'Settings' : undefined}
            className={({ isActive }) =>
              `flex items-center ${
                collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
              } py-2 rounded-xl text-sm transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                  : 'text-slate-700 font-medium hover:bg-slate-50 hover:text-slate-900 border border-transparent'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Settings
                  className={`w-4.5 h-4.5 shrink-0 ${
                    isActive ? 'text-emerald-600' : 'text-slate-400'
                  }`}
                />
                {!collapsed && <span>Settings</span>}
              </>
            )}
          </NavLink>

          <div
            className={`pt-3 border-t border-slate-100 flex items-center ${
              collapsed ? 'flex-col gap-2' : 'justify-between gap-2'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 truncate">{displayName}</div>
                  <div className="text-[11px] text-slate-500 truncate">{displayRole}</div>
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
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
