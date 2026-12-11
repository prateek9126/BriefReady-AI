import { ShieldCheck } from 'lucide-react';

export default function BrandLogo({ size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.28)]`}
      >
        <ShieldCheck className="w-4.5 h-4.5 text-emerald-400" strokeWidth={2.2} />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-bold tracking-tight text-white`}>BriefReady</span>
        {showTagline && (
          <span className="text-[10px] font-medium tracking-wider uppercase text-emerald-400/80 mt-0.5">
            Evidence-Anchored AI
          </span>
        )}
      </div>
    </div>
  );
}
