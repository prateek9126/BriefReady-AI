import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { SAMPLE_REVIEWS } from '../data/landingData';
import { reviewsApi } from '../services/api';

export default function FeedbackSection() {
  const [reviews, setReviews] = useState(SAMPLE_REVIEWS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    reviewsApi
      .list()
      .then((res) => {
        if (Array.isArray(res?.reviews) && res.reviews.length > 0) {
          setReviews(res.reviews);
        }
      })
      .catch(() => {
        // fallback to local sample reviews if backend is offline
      });
  }, []);

  const currentReview = reviews[activeIndex] || reviews[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % reviews.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmittedNotice('');

    if (name.trim().length < 2) {
      setFormError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!email.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (comment.trim().length < 8) {
      setFormError('Please share at least 8 characters of feedback.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await reviewsApi.submit({
        name: name.trim(),
        email: email.trim(),
        rating,
        comment: comment.trim(),
      });
      if (res?.review) {
        setReviews((prev) => [res.review, ...prev]);
        setActiveIndex(0);
        setName('');
        setEmail('');
        setComment('');
        setRating(5);
        setSubmittedNotice(
          `Thank you, ${res.review.name}! Your review has been saved to reviews.json and added to the carousel.`
        );
      }
    } catch (err) {
      setFormError(err.message || 'Unable to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="relative py-20 sm:py-24 bg-[#F6F8FC] border-t border-[#E2E8F0] dark:bg-[#060B10] dark:border-white/[0.06] overflow-hidden transition-colors duration-100"
    >
      <div
        className="pointer-events-none absolute inset-0 feedback-ambient-glow"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* LEFT SIDE (50%): Heading, Carousel & Feedback Form */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="space-y-6"
        >
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[#059669] dark:bg-emerald-500/10 dark:border-emerald-400/30 dark:text-emerald-300 text-xs font-semibold uppercase tracking-wider mb-3">
              Feedback &amp; Reviews
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              Your Feedback Shapes BriefReady
            </h2>
            <p className="mt-2.5 text-sm text-[#64748B] dark:text-slate-400">
              Demonstration cards below are clearly marked as sample previews. Submit your own
              feedback to see it added live.
            </p>
          </div>

          {/* Review Carousel */}
          <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.06)] dark:bg-[#0B151D] dark:border-white/10 dark:shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-colors duration-100">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  currentReview.isSample
                    ? 'bg-[#FFFBEB] border-amber-200 text-amber-800 dark:bg-amber-500/12 dark:border-amber-400/30 dark:text-amber-200'
                    : 'bg-[#ECFDF5] border-emerald-200 text-[#059669] dark:bg-emerald-500/15 dark:border-emerald-400/35 dark:text-emerald-200'
                }`}
              >
                {currentReview.label}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous review"
                  className="p-1.5 rounded-lg bg-[#F6F8FC] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors duration-100 dark:bg-white/[0.05] dark:border-white/10 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next review"
                  className="p-1.5 rounded-lg bg-[#F6F8FC] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors duration-100 dark:bg-white/[0.05] dark:border-white/10 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentReview.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-3"
              >
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= currentReview.rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  ))}
                </div>

                <p className="text-sm text-[#0F172A] dark:text-slate-200 leading-relaxed">
                  “{currentReview.comment}”
                </p>

                <div className="flex items-center justify-between pt-2.5 border-t border-[#E2E8F0] dark:border-white/[0.06] text-xs">
                  <span className="font-semibold text-[#0F172A] dark:text-white">
                    {currentReview.name}
                  </span>
                  <span className="text-[#64748B] dark:text-slate-500">
                    {currentReview.createdAt}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Carousel Dots */}
            <div className="flex items-center justify-center gap-1.5 mt-4">
              {reviews.map((rev, idx) => (
                <button
                  key={rev.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View review ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-150 cursor-pointer ${
                    idx === activeIndex
                      ? 'w-6 bg-[#059669] dark:bg-emerald-400'
                      : 'w-1.5 bg-slate-300 dark:bg-slate-600'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Feedback Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.06)] dark:bg-[#0B151D] dark:border-white/10 space-y-4 transition-colors duration-100"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#0F172A] dark:text-white">
                Rate &amp; Share Feedback
              </span>
              <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= (hoverRating || rating);
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      aria-label={`${star} star${star > 1 ? 's' : ''}`}
                      className="p-0.5 transition-transform duration-100 hover:scale-110 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          active
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="feedbackName" className="sr-only">
                  Name
                </label>
                <input
                  id="feedbackName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-sm text-[#0F172A] placeholder-[#64748B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-white/[0.04] dark:border-white/12 dark:text-white dark:placeholder-slate-500 dark:focus:bg-white/[0.06] dark:focus:border-emerald-400"
                />
              </div>
              <div>
                <label htmlFor="feedbackEmail" className="sr-only">
                  Email
                </label>
                <input
                  id="feedbackEmail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-sm text-[#0F172A] placeholder-[#64748B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-white/[0.04] dark:border-white/12 dark:text-white dark:placeholder-slate-500 dark:focus:bg-white/[0.06] dark:focus:border-emerald-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="feedbackComment" className="sr-only">
                Feedback
              </label>
              <textarea
                id="feedbackComment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts on BriefReady's scoping workflow..."
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] text-sm text-[#0F172A] placeholder-[#64748B] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#059669]/12 focus:border-[#059669] transition-colors duration-100 dark:bg-white/[0.04] dark:border-white/12 dark:text-white dark:placeholder-slate-500 dark:focus:bg-white/[0.06] dark:focus:border-emerald-400 resize-y"
              />
            </div>

            {formError && (
              <div className="text-xs text-rose-700 bg-[#FFF1F2] border border-rose-200 dark:text-rose-300 dark:bg-rose-500/10 dark:border-rose-500/30 rounded-xl px-3.5 py-2">
                {formError}
              </div>
            )}

            {submittedNotice && (
              <div className="text-xs text-[#059669] bg-[#ECFDF5] border border-emerald-200 dark:text-emerald-200 dark:bg-emerald-500/15 dark:border-emerald-400/35 rounded-xl px-3.5 py-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{submittedNotice}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-sm shadow-[0_4px_14px_-2px_rgba(5,150,105,0.3)] transition-colors duration-100 disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Submitting...' : 'Submit Feedback'}</span>
            </button>
          </form>
        </motion.div>

        {/* RIGHT SIDE (50%): CSS-Variable Powered Project Illustration (Zero React Re-Renders on Theme Change) */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="relative"
        >
          <div className="relative rounded-3xl bg-gradient-to-br from-white via-[#F6F8FC] to-[#EEF2FF]/70 border border-[#E2E8F0] p-6 sm:p-8 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.1)] dark:from-[#0B1622] dark:via-[#0B141D] dark:to-[#111226] dark:border-white/10 dark:shadow-[0_32px_85px_rgba(0,0,0,0.65)] overflow-hidden transition-colors duration-100">
            <div
              className="pointer-events-none absolute inset-0 card-ambient-glow"
              aria-hidden="true"
            />

            {/* Floating Scope Protection Callouts */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-emerald-200 text-xs font-semibold text-[#059669] shadow-2xs dark:bg-[#071017] dark:border-emerald-400/35 dark:text-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Scope Shield Active</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-indigo-200 text-xs font-semibold text-[#6366F1] shadow-2xs dark:bg-[#071017] dark:border-purple-400/35 dark:text-purple-200">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Quote Grounding</span>
              </div>
            </div>

            {/* CSS Variable Vector Scene (Theme Switches via Pure CSS Variables) */}
            <svg
              viewBox="0 0 560 400"
              className="relative z-10 w-full h-auto"
              role="img"
              aria-label="Illustration of a freelancer reviewing an AI-grounded project brief on a laptop"
            >
              <defs>
                <linearGradient id="screenGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" style={{ stopColor: 'var(--br-svg-screen-0)' }} />
                  <stop offset="100%" style={{ stopColor: 'var(--br-svg-screen-1)' }} />
                </linearGradient>
                <linearGradient id="emGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>

              {/* Soft Shadow Base */}
              <ellipse cx="280" cy="365" rx="225" ry="18" fill="var(--br-svg-ellipse)" />

              {/* Floating Card Left (Highlighted Client Chat) */}
              <g>
                <rect
                  x="20"
                  y="34"
                  width="178"
                  height="112"
                  rx="14"
                  fill="var(--br-svg-card)"
                  stroke="var(--br-svg-card-em-stroke)"
                  strokeWidth="1.4"
                />
                <text x="34" y="56" fill="var(--br-svg-em-title)" fontSize="9.5" fontWeight="700">
                  HIGHLIGHTED CLIENT CHAT
                </text>
                <rect x="34" y="68" width="146" height="16" rx="5" fill="var(--br-svg-em-bg)" />
                <text x="40" y="79" fill="var(--br-svg-em-text)" fontSize="8.5" fontWeight="600">
                  “user login + payment gateway”
                </text>
                <rect x="34" y="90" width="118" height="16" rx="5" fill="var(--br-svg-amb-bg)" />
                <text x="40" y="101" fill="var(--br-svg-amb-text)" fontSize="8.5" fontWeight="600">
                  “some pages · ASAP”
                </text>
                <rect x="34" y="114" width="94" height="18" rx="9" fill="url(#emGrad)" />
                <text x="45" y="126" fill="#FFFFFF" fontSize="8.5" fontWeight="700">
                  2 Quotes Grounded
                </text>
              </g>

              {/* Floating Card Right (Verified Requirements + Scope Shield) */}
              <g>
                <rect
                  x="358"
                  y="24"
                  width="182"
                  height="122"
                  rx="14"
                  fill="var(--br-svg-card)"
                  stroke="var(--br-svg-card-ind-stroke)"
                  strokeWidth="1.4"
                />
                <text x="372" y="46" fill="var(--br-svg-ind-title)" fontSize="9.5" fontWeight="700">
                  VERIFIED REQUIREMENTS
                </text>
                <circle cx="380" cy="66" r="6" fill="var(--br-svg-em-bg)" />
                <text x="377" y="69" fill="var(--br-svg-em-title)" fontSize="8" fontWeight="700">
                  ✓
                </text>
                <text x="392" y="69" fill="var(--br-svg-text)" fontSize="9">
                  User Login &amp; Auth
                </text>

                <circle cx="380" cy="88" r="6" fill="var(--br-svg-em-bg)" />
                <text x="377" y="91" fill="var(--br-svg-em-title)" fontSize="8" fontWeight="700">
                  ✓
                </text>
                <text x="392" y="91" fill="var(--br-svg-text)" fontSize="9">
                  Payment Gateway
                </text>

                <rect
                  x="372"
                  y="108"
                  width="154"
                  height="24"
                  rx="8"
                  fill="var(--br-svg-ind-bg)"
                  stroke="var(--br-svg-ind-stroke)"
                />
                <text x="384" y="123" fill="var(--br-svg-ind-text)" fontSize="8.5" fontWeight="700">
                  Scope v1.0 Protection On
                </text>
              </g>

              {/* Stylized Freelancer Silhouette Behind/At Laptop */}
              <g>
                <circle
                  cx="280"
                  cy="122"
                  r="24"
                  fill="var(--br-svg-head)"
                  stroke="var(--br-svg-head-stroke)"
                  strokeWidth="1.5"
                />
                <path d="M262 118 C264 102, 296 102, 298 118" fill="var(--br-svg-hair)" />
                <path
                  d="M214 218 C218 170, 245 154, 280 154 C315 154, 342 170, 346 218 Z"
                  fill="var(--br-svg-torso)"
                  stroke="var(--br-svg-torso-stroke)"
                  strokeWidth="1.4"
                />
              </g>

              {/* Laptop Frame (Foreground) */}
              <g>
                <rect
                  x="138"
                  y="196"
                  width="284"
                  height="152"
                  rx="14"
                  fill="var(--br-svg-bezel)"
                  stroke="var(--br-svg-bezel-stroke)"
                  strokeWidth="2"
                />
                <rect x="148" y="206" width="264" height="132" rx="8" fill="url(#screenGrad)" />

                {/* Screen Top Bar */}
                <rect
                  x="158"
                  y="216"
                  width="244"
                  height="18"
                  rx="5"
                  fill="var(--br-svg-inner-bar)"
                />
                <circle cx="168" cy="225" r="3.5" fill="#059669" />
                <text x="176" y="228" fill="var(--br-svg-text)" fontSize="8" fontWeight="700">
                  BriefReady · Audit Engine
                </text>
                <rect x="338" y="219" width="56" height="12" rx="6" fill="var(--br-svg-em-bg)" />
                <text x="346" y="228" fill="var(--br-svg-em-title)" fontSize="7" fontWeight="700">
                  76% Ready
                </text>

                {/* Left Mini Card inside Laptop */}
                <rect
                  x="158"
                  y="242"
                  width="112"
                  height="86"
                  rx="7"
                  fill="var(--br-svg-card)"
                  stroke="var(--br-svg-inner-line)"
                  strokeWidth="1"
                />
                <text x="166" y="256" fill="var(--br-svg-muted)" fontSize="7" fontWeight="700">
                  CLIENT MESSAGE
                </text>
                <rect
                  x="166"
                  y="264"
                  width="94"
                  height="7"
                  rx="3"
                  fill="#059669"
                  fillOpacity="0.28"
                />
                <rect
                  x="166"
                  y="276"
                  width="80"
                  height="7"
                  rx="3"
                  fill="var(--br-svg-inner-line)"
                />
                <rect
                  x="166"
                  y="288"
                  width="90"
                  height="7"
                  rx="3"
                  fill="#F59E0B"
                  fillOpacity="0.32"
                />
                <rect x="166" y="304" width="70" height="14" rx="5" fill="var(--br-svg-em-bg)" />
                <text x="172" y="314" fill="var(--br-svg-em-title)" fontSize="6.8" fontWeight="600">
                  3 Exact Quotes
                </text>

                {/* Right Mini Card inside Laptop */}
                <rect
                  x="278"
                  y="242"
                  width="124"
                  height="86"
                  rx="7"
                  fill="var(--br-svg-card)"
                  stroke="var(--br-svg-inner-line)"
                  strokeWidth="1"
                />
                <text x="286" y="256" fill="var(--br-svg-muted)" fontSize="7" fontWeight="700">
                  BRIEF &amp; SCOPE SHIELD
                </text>
                <rect x="286" y="264" width="108" height="14" rx="4" fill="var(--br-svg-em-bg)" />
                <text x="292" y="274" fill="var(--br-svg-em-text)" fontSize="6.8">
                  ✓ Payment Gateway Verified
                </text>
                <rect x="286" y="283" width="108" height="14" rx="4" fill="var(--br-svg-ind-bg)" />
                <text x="292" y="293" fill="var(--br-svg-ind-text)" fontSize="6.8">
                  ML Defaults Tagged
                </text>
                <rect x="286" y="303" width="108" height="15" rx="5" fill="url(#emGrad)" />
                <text x="307" y="313" fill="#FFFFFF" fontSize="7" fontWeight="700">
                  Lock Scope v1.0
                </text>

                {/* Laptop Base */}
                <path
                  d="M112 348 L448 348 L434 360 L126 360 Z"
                  fill="var(--br-svg-base)"
                  stroke="var(--br-svg-base-lip)"
                  strokeOpacity="0.35"
                />
                <rect x="248" y="348" width="64" height="4" rx="2" fill="var(--br-svg-base-lip)" />
              </g>
            </svg>

            <div className="relative z-10 mt-4 pt-4 border-t border-[#E2E8F0] dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] dark:text-slate-200">
                <Lock className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400" />
                Scope-Shield Diffing Ready
              </span>
              <span>Clean Evidence-Grounded Pipeline</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
