import { ShieldCheck } from 'lucide-react';

export default function BrandLogo({ size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl bg-[#ECFDF5] border border-emerald-200/90 flex items-center justify-center shadow-[0_1px_3px_rgba(5,150,105,0.12)] dark:bg-emerald-500/15 dark:border-emerald-400/40 dark:shadow-[0_0_20px_rgba(16,185,129,0.25)] transition-colors duration-150`}
      >
        <ShieldCheck className="w-4.5 h-4.5 text-[#059669] dark:text-emerald-400" strokeWidth={2.2} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSize} font-display font-bold tracking-tight text-[#0F172A] dark:text-white`}
        >
          BriefReady
        </span>
        {showTagline && (
          <span className="text-[10px] font-semibold tracking-wider uppercase text-[#059669] dark:text-emerald-400/80 mt-0.5">
            Evidence-Anchored AI
          </span>
        )}
      </div>
    </div>
  );
}
