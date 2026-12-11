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
    <footer className="bg-[#05090D] border-t border-white/[0.08] pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-12 gap-10 pb-12 border-b border-white/[0.08]">
          {/* Brand & Description */}
          <div className="md:col-span-1 lg:col-span-5 space-y-4">
            <a href="#home" onClick={(e) => scrollTo(e, '#home')}>
              <BrandLogo showTagline />
            </a>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Evidence-Anchored Project Brief Review &amp; Scoping Pipeline. Convert messy client
              conversations into verified, actionable briefs with zero AI guesswork.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-xs font-medium text-emerald-300">
              Built by Team Black Rocket
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-1 lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Quick Links</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <a href="#home" onClick={(e) => scrollTo(e, '#home')} className="hover:text-white transition">
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => scrollTo(e, '#how-it-works')}
                  className="hover:text-white transition"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a href="#reviews" onClick={(e) => scrollTo(e, '#reviews')} className="hover:text-white transition">
                  Reviews
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Legal */}
          <div className="md:col-span-1 lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Contact &amp; Resources
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <a
                  href="mailto:team@briefready.dev"
                  className="inline-flex items-center gap-2 hover:text-emerald-300 transition"
                >
                  <Mail className="w-4 h-4 text-emerald-400" />
                  <span>team@briefready.dev</span>
                </a>
              </li>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white transition"
                >
                  <Code2 className="w-4 h-4 text-slate-300" />
                  <span>GitHub Repository (Phase 2)</span>
                </a>
              </li>
              <li className="flex items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="text-xs text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="text-xs text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Terms of Use
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {CURRENT_YEAR} BriefReady · Built by Team Black Rocket. All rights reserved.</p>
          <a
            href="#home"
            onClick={(e) => scrollTo(e, '#home')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-slate-200 hover:border-emerald-400/40 hover:text-emerald-200 transition"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Back to Top</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
