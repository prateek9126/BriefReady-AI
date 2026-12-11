import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ compact = false }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border transition-all duration-150 cursor-pointer ${
        compact ? 'p-2' : 'px-3 py-2 text-xs font-medium'
      } bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F6F8FC] hover:border-slate-300 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:bg-white/[0.06] dark:border-white/12 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/[0.11]`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-400" />
      ) : (
        <Moon className="w-4 h-4 text-[#6366F1]" />
      )}
      {!compact && <span>{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
}
