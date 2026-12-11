import { ArrowUp, Code2, Mail } from 'lucide-react';
import BrandLogo from './BrandLogo';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ onOpenLegal }) {
  const scrollTo = (e, id) => {
    e.preventDefault();
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-white border-t border-[#E2E8F0] pt-14 pb-10 dark:bg-[#05090D] dark:border-white/[0.08] transition-colors duration-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-12 gap-10 pb-12 border-b border-[#E2E8F0] dark:border-white/[0.08]">
          {/* Brand & Description */}
          <div className="md:col-span-1 lg:col-span-5 space-y-4">
            <a href="#home" onClick={(e) => scrollTo(e, '#home')}>
              <BrandLogo showTagline />
            </a>
            <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed max-w-sm">
              Evidence-Anchored Project Brief Review &amp; Scoping Pipeline. Convert messy client
              conversations into verified, actionable briefs with zero AI guesswork.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFDF5] border border-emerald-200 text-xs font-semibold text-[#059669] dark:bg-emerald-500/10 dark:border-emerald-400/25 dark:text-emerald-300">
              Built by Team Black Rocket
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-1 lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm text-[#64748B] dark:text-slate-400">
              <li>
                <a
                  href="#home"
                  onClick={(e) => scrollTo(e, '#home')}
                  className="hover:text-[#059669] dark:hover:text-white transition-colors duration-150"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => scrollTo(e, '#how-it-works')}
                  className="hover:text-[#059669] dark:hover:text-white transition-colors duration-150"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#reviews"
                  onClick={(e) => scrollTo(e, '#reviews')}
                  className="hover:text-[#059669] dark:hover:text-white transition-colors duration-150"
                >
                  Reviews
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Legal */}
          <div className="md:col-span-1 lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              Contact &amp; Resources
            </h3>
            <ul className="space-y-2.5 text-sm text-[#64748B] dark:text-slate-400">
              <li>
                <a
                  href="mailto:team@briefready.dev"
                  className="inline-flex items-center gap-2 hover:text-[#059669] dark:hover:text-emerald-300 transition-colors duration-150"
                >
                  <Mail className="w-4 h-4 text-[#059669] dark:text-emerald-400" />
                  <span>team@briefready.dev</span>
                </a>
              </li>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#0F172A] dark:hover:text-white transition-colors duration-150"
                >
                  <Code2 className="w-4 h-4 text-[#6366F1] dark:text-slate-300" />
                  <span>GitHub Repository</span>
                </a>
              </li>
              <li className="flex items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="text-xs text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white underline underline-offset-4 transition-colors duration-150 cursor-pointer"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="text-xs text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white underline underline-offset-4 transition-colors duration-150 cursor-pointer"
                >
                  Terms of Use
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B] dark:text-slate-500">
          <p>© {CURRENT_YEAR} BriefReady · Built by Team Black Rocket. All rights reserved.</p>
          <a
            href="#home"
            onClick={(e) => scrollTo(e, '#home')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F6F8FC] border border-[#E2E8F0] text-[#0F172A] hover:border-emerald-300 hover:bg-[#ECFDF5] hover:text-[#059669] dark:bg-white/[0.05] dark:border-white/10 dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-200 transition-colors duration-100"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Back to Top</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
