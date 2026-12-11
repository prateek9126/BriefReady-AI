import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';
import { NAV_LINKS } from '../data/landingData';

export default function Navbar({ onOpenAuth }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);

      const scrollPos = window.scrollY + 140;
      for (let i = NAV_LINKS.length - 1; i >= 0; i -= 1) {
        const id = NAV_LINKS[i].href.slice(1);
        const el = document.getElementById(id);
        if (el && scrollPos >= el.offsetTop) {
          setActiveSection(id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToHref = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 backdrop-blur-xl border-b ${
        scrolled
          ? 'bg-white/95 border-[#E2E8F0] shadow-[0_4px_20px_-6px_rgba(15,23,42,0.08)] dark:bg-[#060B10]/90 dark:border-white/10 dark:shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
          : 'bg-white/85 border-[#E2E8F0]/80 dark:bg-[#060B10]/60 dark:border-white/[0.06]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-17 flex items-center justify-between gap-4">
        <a
          href="#home"
          onClick={(e) => scrollToHref(e, '#home')}
          aria-label="BriefReady Home"
          className="shrink-0"
        >
          <BrandLogo />
        </a>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.href.slice(1);
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => scrollToHref(e, item.href)}
                className={`relative text-sm font-medium transition-colors duration-150 py-1 ${
                  isActive
                    ? 'text-[#0F172A] font-semibold dark:text-white'
                    : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="navActiveIndicator"
                    className="absolute left-0 right-0 -bottom-1 h-0.5 rounded-full bg-gradient-to-r from-[#059669] to-[#6366F1] dark:from-emerald-400 dark:to-purple-400"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="px-4 py-2 text-sm font-medium text-[#64748B] hover:text-[#0F172A] rounded-xl hover:bg-[#F6F8FC] transition-colors duration-150 dark:text-slate-200 dark:hover:text-white dark:hover:bg-white/[0.06] cursor-pointer"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="px-4.5 py-2 text-sm font-semibold rounded-xl bg-[#059669] hover:bg-[#047857] text-white shadow-[0_2px_10px_-2px_rgba(5,150,105,0.35)] hover:shadow-[0_6px_16px_-4px_rgba(5,150,105,0.4)] transition-all duration-150 dark:bg-white dark:text-[#071015] dark:hover:bg-emerald-50 dark:shadow-[0_6px_22px_rgba(255,255,255,0.16)] cursor-pointer"
          >
            Get Started Free
          </button>
        </div>

        <div className="lg:hidden flex items-center gap-2">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
            className="p-2 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F6F8FC] transition-colors duration-150 dark:bg-white/[0.06] dark:border-white/10 dark:text-slate-200 dark:hover:text-white cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden overflow-hidden bg-white/98 border-t border-[#E2E8F0] backdrop-blur-xl dark:bg-[#081016]/95 dark:border-white/10"
          >
            <div className="px-4 py-4 flex flex-col gap-1.5">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => scrollToHref(e, item.href)}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-[#F6F8FC] transition-colors duration-150 dark:text-slate-200 dark:hover:text-white dark:hover:bg-white/[0.06]"
                >
                  {item.label}
                </a>
              ))}
              <div className="pt-3 mt-2 border-t border-[#E2E8F0] dark:border-white/10 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('signin');
                  }}
                  className="flex-1 py-2.5 text-sm font-medium text-[#0F172A] border border-[#E2E8F0] rounded-xl hover:bg-[#F6F8FC] transition-colors duration-150 dark:text-slate-200 dark:border-white/15 dark:hover:bg-white/[0.06] cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('signup');
                  }}
                  className="flex-1 py-2.5 text-sm font-semibold bg-[#059669] hover:bg-[#047857] text-white rounded-xl transition-colors duration-150 dark:bg-white dark:text-[#071015] cursor-pointer"
                >
                  Get Started Free
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
