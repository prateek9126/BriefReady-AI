import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  CheckCheck,
  Cpu,
  FileCheck2,
  MessagesSquare,
  Send,
} from 'lucide-react';
import { WORKFLOW_STEPS } from '../data/landingData';

const STEP_ICONS = {
  MessagesSquare,
  Cpu,
  CheckCheck,
  AlertTriangle,
  Send,
  FileCheck2,
};

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative py-24 sm:py-28 bg-gradient-to-b from-[#060B10] via-[#091218] to-[#060B10] border-t border-white/[0.06] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-semibold uppercase tracking-wider mb-4">
            How It Works
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
            The 6-Stage Scoping Pipeline
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-400">
            From fragmented client chats to a locked, sign-off-ready project brief in one continuous
            auditable flow.
          </p>
        </motion.div>

        {/* Horizontal Workflow on lg+, Vertical Timeline below lg */}
        <div className="relative">
          {/* Horizontal Connector Line (Desktop) */}
          <div
            className="hidden lg:block absolute top-11 left-[6%] right-[6%] h-0.5 bg-gradient-to-r from-emerald-500/40 via-cyan-400/40 to-purple-500/40"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 lg:grid-cols-6 gap-5 lg:gap-4 relative">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = STEP_ICONS[item.icon] || MessagesSquare;
              const isLast = idx === WORKFLOW_STEPS.length - 1;

              return (
                <div key={item.step} className="relative flex flex-col">
                  <motion.div
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: idx * 0.08 }}
                    whileHover={{ y: -4 }}
                    className="relative flex lg:flex-col items-start lg:items-center gap-4 lg:gap-3 lg:text-center p-5 lg:p-4 rounded-2xl bg-[#0B141C]/90 border border-white/10 hover:border-emerald-400/40 transition h-full"
                  >
                    {/* Step Icon Circle */}
                    <div className="relative z-10 shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-purple-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.18)]">
                      <Icon className="w-5 h-5" />
                      <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-md bg-[#060B10] border border-white/15 text-[10px] font-bold text-slate-200 font-mono-code">
                        {item.step}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-white mb-1">{item.title}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
                    </div>

                    {/* Desktop Arrow Badge */}
                    {!isLast && (
                      <div
                        className="hidden lg:flex absolute -right-3 top-9 z-20 w-6 h-6 rounded-full bg-[#091218] border border-white/15 items-center justify-center text-emerald-300"
                        aria-hidden="true"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </motion.div>

                  {/* Mobile Vertical Timeline Connector */}
                  {!isLast && (
                    <div
                      className="lg:hidden flex items-center justify-center py-1.5 text-emerald-400/70"
                      aria-hidden="true"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
