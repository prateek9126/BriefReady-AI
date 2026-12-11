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
      className="relative py-20 sm:py-24 bg-white border-t border-[#E2E8F0] dark:bg-gradient-to-b dark:from-[#060B10] dark:via-[#091218] dark:to-[#060B10] dark:border-white/[0.06] overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[#059669] dark:bg-emerald-500/10 dark:border-emerald-400/30 dark:text-emerald-300 text-xs font-semibold uppercase tracking-wider mb-4">
            How It Works
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            The 6-Stage Scoping Pipeline
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#64748B] dark:text-slate-400">
            From fragmented client chats to a locked, sign-off-ready project brief in one continuous
            auditable flow.
          </p>
        </motion.div>

        {/* Horizontal Workflow on lg+, Vertical Timeline below lg */}
        <div className="relative">
          {/* Horizontal Connector Line (Desktop) */}
          <div
            className="hidden lg:block absolute top-11 left-[6%] right-[6%] h-0.5 bg-gradient-to-r from-[#059669]/30 via-[#6366F1]/30 to-[#059669]/30 dark:from-emerald-500/40 dark:via-cyan-400/40 dark:to-purple-500/40"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 relative">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = STEP_ICONS[item.icon] || MessagesSquare;
              const isLast = idx === WORKFLOW_STEPS.length - 1;

              return (
                <div key={item.step} className="relative flex flex-col">
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    className="relative flex lg:flex-col items-start lg:items-center gap-4 lg:gap-3 lg:text-center p-5 lg:p-4 rounded-2xl bg-[#F6F8FC] hover:bg-white border border-[#E2E8F0] hover:border-emerald-300 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_24px_-8px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 transition-all duration-150 dark:bg-[#0B141C]/90 dark:border-white/10 dark:hover:border-emerald-400/40 h-full"
                  >
                    {/* Step Icon Circle */}
                    <div className="relative z-10 shrink-0 w-12 h-12 rounded-2xl bg-[#ECFDF5] border border-emerald-200 flex items-center justify-center text-[#059669] dark:bg-gradient-to-br dark:from-emerald-500/20 dark:to-purple-500/20 dark:border-emerald-400/40 dark:text-emerald-300">
                      <Icon className="w-5 h-5" />
                      <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-md bg-white border border-[#E2E8F0] text-[10px] font-bold text-[#0F172A] shadow-2xs dark:bg-[#060B10] dark:border-white/15 dark:text-slate-200 font-mono-code">
                        {item.step}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A] dark:text-white mb-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {/* Desktop Arrow Badge */}
                    {!isLast && (
                      <div
                        className="hidden lg:flex absolute -right-3 top-9 z-20 w-6 h-6 rounded-full bg-white border border-[#E2E8F0] shadow-2xs items-center justify-center text-[#059669] dark:bg-[#091218] dark:border-white/15 dark:text-emerald-300"
                        aria-hidden="true"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </motion.div>

                  {/* Mobile Vertical Timeline Connector */}
                  {!isLast && (
                    <div
                      className="lg:hidden flex items-center justify-center py-1.5 text-[#059669]/60 dark:text-emerald-400/70"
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
