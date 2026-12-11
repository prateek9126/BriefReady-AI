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
      className="relative py-24 sm:py-28 bg-gradient-to-b from-[#060B10] via-[#09131B] to-[#060B10] border-t border-white/[0.06] overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute top-1/3 left-0 w-[440px] h-[440px] rounded-full bg-emerald-500/10 blur-[130px]" />
        <div className="absolute bottom-10 right-0 w-[520px] h-[500px] rounded-full bg-purple-600/15 blur-[135px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* LEFT SIDE (50%): Heading, Carousel & Feedback Form */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="space-y-6"
        >
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-semibold uppercase tracking-wider mb-3">
              Feedback &amp; Reviews
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Your Feedback Shapes BriefReady
            </h2>
            <p className="mt-2.5 text-sm text-slate-400">
              Demonstration cards below are clearly marked as sample previews. Submit your own
              feedback to see it added live.
            </p>
          </div>

          {/* Review Carousel */}
          <div className="rounded-2xl bg-[#0B151D]/90 border border-white/10 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  currentReview.isSample
                    ? 'bg-amber-500/12 border-amber-400/30 text-amber-200'
                    : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                }`}
              >
                {currentReview.label}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous review"
                  className="p-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next review"
                  className="p-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentReview.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="space-y-3"
              >
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= currentReview.rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-600'
                      }`}
                    />
                  ))}
                </div>

                <p className="text-sm text-slate-200 leading-relaxed">“{currentReview.comment}”</p>

                <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-xs">
                  <span className="font-semibold text-white">{currentReview.name}</span>
                  <span className="text-slate-500">{currentReview.createdAt}</span>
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
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex ? 'w-6 bg-emerald-400' : 'w-1.5 bg-slate-600'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Feedback Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-[#0B151D]/90 border border-white/10 p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-white">Rate &amp; Share Feedback</span>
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
                      className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          active ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 resize-y"
              />
            </div>

            {formError && (
              <div className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                {formError}
              </div>
            )}

            {submittedNotice && (
              <div className="text-xs text-emerald-200 bg-emerald-500/15 border border-emerald-400/35 rounded-lg px-3 py-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{submittedNotice}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-[#051B14] font-semibold text-sm hover:brightness-110 transition disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Submitting...' : 'Submit Feedback'}</span>
            </button>
          </form>
        </motion.div>

        {/* RIGHT SIDE (50%): Large Project Illustration (Freelancer + Laptop + AI Brief Analysis) */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          <div className="relative rounded-3xl bg-gradient-to-br from-[#0B1622] via-[#0B141D] to-[#111226] border border-white/10 p-6 sm:p-8 shadow-[0_32px_85px_rgba(0,0,0,0.65)] overflow-hidden">
            {/* Dark Blue, Emerald & Purple Lighting */}
            <div
              className="pointer-events-none absolute -top-16 -left-16 w-64 h-64 rounded-full bg-emerald-500/20 blur-[90px]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-16 -right-16 w-72 h-72 rounded-full bg-purple-600/25 blur-[95px]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 rounded-full bg-sky-500/12 blur-[80px]"
              aria-hidden="true"
            />

            {/* Floating Scope Protection Callouts */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#071017]/90 border border-emerald-400/35 text-xs font-medium text-emerald-200 shadow-lg">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Scope Shield Active</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#071017]/90 border border-purple-400/35 text-xs font-medium text-purple-200 shadow-lg">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>AI Quote Grounding</span>
              </div>
            </div>

            {/* Custom Vector Scene: Freelancer on Laptop + Highlighted Messages + Verified Brief */}
            <svg
              viewBox="0 0 560 400"
              className="relative z-10 w-full h-auto drop-shadow-[0_24px_50px_rgba(0,0,0,0.6)]"
              role="img"
              aria-label="Illustration of a freelancer reviewing an AI-grounded project brief on a laptop"
            >
              <defs>
                <linearGradient id="screenGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#0E1B26" />
                  <stop offset="100%" stopColor="#141830" />
                </linearGradient>
                <linearGradient id="emGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>
                <linearGradient id="purGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </defs>

              {/* Ambient Desk Glow */}
              <ellipse cx="280" cy="365" rx="235" ry="22" fill="#04080D" opacity="0.85" />
              <ellipse cx="280" cy="356" rx="190" ry="10" fill="#10B981" opacity="0.14" />

              {/* Holographic Floating Analysis Card Left (Highlighted Client Chat) */}
              <g>
                <rect
                  x="20"
                  y="34"
                  width="176"
                  height="112"
                  rx="14"
                  fill="#0B1520"
                  stroke="#34D399"
                  strokeOpacity="0.45"
                  strokeWidth="1.4"
                />
                <text x="34" y="56" fill="#A7F3D0" fontSize="10" fontWeight="700">
                  HIGHLIGHTED CLIENT CHAT
                </text>
                <rect x="34" y="68" width="144" height="14" rx="4" fill="#10B981" fillOpacity="0.22" />
                <text x="40" y="78" fill="#6EE7B7" fontSize="8.5" fontWeight="600">
                  “user login + payment gateway”
                </text>
                <rect x="34" y="90" width="118" height="14" rx="4" fill="#F59E0B" fillOpacity="0.22" />
                <text x="40" y="100" fill="#FCD34D" fontSize="8.5" fontWeight="600">
                  “some pages · ASAP”
                </text>
                <rect x="34" y="114" width="90" height="18" rx="9" fill="url(#emGrad)" />
                <text x="46" y="126" fill="#052E16" fontSize="8.5" fontWeight="700">
                  2 Quotes Grounded
                </text>
              </g>

              {/* Holographic Floating Card Right (Verified Requirements + Scope Shield) */}
              <g>
                <rect
                  x="358"
                  y="24"
                  width="182"
                  height="122"
                  rx="14"
                  fill="#0E1426"
                  stroke="#A855F7"
                  strokeOpacity="0.45"
                  strokeWidth="1.4"
                />
                <text x="372" y="46" fill="#DDD6FE" fontSize="10" fontWeight="700">
                  VERIFIED REQUIREMENTS
                </text>
                <circle cx="380" cy="66" r="6" fill="#10B981" fillOpacity="0.25" />
                <text x="377" y="69" fill="#34D399" fontSize="8" fontWeight="700">
                  ✓
                </text>
                <text x="392" y="69" fill="#E2E8F0" fontSize="9">
                  User Login &amp; Auth
                </text>

                <circle cx="380" cy="88" r="6" fill="#10B981" fillOpacity="0.25" />
                <text x="377" y="91" fill="#34D399" fontSize="8" fontWeight="700">
                  ✓
                </text>
                <text x="392" y="91" fill="#E2E8F0" fontSize="9">
                  Payment Gateway
                </text>

                <rect x="372" y="108" width="154" height="24" rx="8" fill="url(#purGrad)" fillOpacity="0.28" stroke="#A855F7" strokeOpacity="0.45" />
                <text x="384" y="123" fill="#E9D5FF" fontSize="8.5" fontWeight="700">
                  🛡 Scope v1.0 Protection On
                </text>
              </g>

              {/* Connection Arcs from Floating Cards to Laptop */}
              <path
                d="M 110 146 C 110 185, 175 188, 210 205"
                stroke="#34D399"
                strokeWidth="1.8"
                strokeDasharray="4 4"
                fill="none"
                opacity="0.7"
              />
              <path
                d="M 448 146 C 448 185, 385 188, 350 205"
                stroke="#A855F7"
                strokeWidth="1.8"
                strokeDasharray="4 4"
                fill="none"
                opacity="0.7"
              />

              {/* Stylized Freelancer Silhouette Behind/At Laptop */}
              <g>
                {/* Head */}
                <circle cx="280" cy="122" r="24" fill="#1F2D3D" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="1.5" />
                <path
                  d="M262 118 C264 102, 296 102, 298 118"
                  fill="#0F172A"
                />
                {/* Shoulders / Hoodie */}
                <path
                  d="M214 218 C218 170, 245 154, 280 154 C315 154, 342 170, 346 218 Z"
                  fill="#172434"
                  stroke="#6366F1"
                  strokeOpacity="0.35"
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
                  fill="#1E293B"
                  stroke="#94A3B8"
                  strokeOpacity="0.32"
                  strokeWidth="2"
                />
                <rect x="148" y="206" width="264" height="132" rx="8" fill="url(#screenGrad)" />

                {/* Screen Mini Dashboard Content */}
                <rect x="158" y="216" width="244" height="18" rx="5" fill="#0A121B" />
                <circle cx="168" cy="225" r="3.5" fill="#10B981" />
                <text x="176" y="228" fill="#F8FAFC" fontSize="8" fontWeight="700">
                  BriefReady · AI Audit Engine
                </text>
                <rect x="338" y="219" width="56" height="12" rx="6" fill="#10B981" fillOpacity="0.22" />
                <text x="346" y="228" fill="#6EE7B7" fontSize="7" fontWeight="700">
                  76% Ready
                </text>

                {/* Left Mini Card inside Laptop */}
                <rect x="158" y="242" width="112" height="86" rx="7" fill="#0B1520" stroke="#334155" strokeWidth="1" />
                <text x="166" y="256" fill="#94A3B8" fontSize="7" fontWeight="700">
                  CLIENT MESSAGE
                </text>
                <rect x="166" y="264" width="94" height="7" rx="3" fill="#10B981" fillOpacity="0.35" />
                <rect x="166" y="276" width="80" height="7" rx="3" fill="#334155" />
                <rect x="166" y="288" width="90" height="7" rx="3" fill="#F59E0B" fillOpacity="0.35" />
                <rect x="166" y="304" width="66" height="14" rx="5" fill="#10B981" fillOpacity="0.2" />
                <text x="172" y="314" fill="#6EE7B7" fontSize="6.8" fontWeight="600">
                  3 Exact Quotes
                </text>

                {/* Right Mini Card inside Laptop */}
                <rect x="278" y="242" width="124" height="86" rx="7" fill="#0B1520" stroke="#334155" strokeWidth="1" />
                <text x="286" y="256" fill="#94A3B8" fontSize="7" fontWeight="700">
                  BRIEF &amp; SCOPE SHIELD
                </text>
                <rect x="286" y="264" width="108" height="14" rx="4" fill="#10B981" fillOpacity="0.16" />
                <text x="292" y="274" fill="#A7F3D0" fontSize="6.8">
                  ✓ Payment Gateway Verified
                </text>
                <rect x="286" y="283" width="108" height="14" rx="4" fill="#A855F7" fillOpacity="0.18" />
                <text x="292" y="293" fill="#DDD6FE" fontSize="6.8">
                  ⚡ ML Defaults Tagged
                </text>
                <rect x="286" y="303" width="108" height="15" rx="5" fill="url(#purGrad)" />
                <text x="307" y="313" fill="#FFFFFF" fontSize="7" fontWeight="700">
                  Lock Scope v1.0
                </text>

                {/* Laptop Base */}
                <path
                  d="M112 348 L448 348 L434 360 L126 360 Z"
                  fill="#334155"
                  stroke="#94A3B8"
                  strokeOpacity="0.25"
                />
                <rect x="248" y="348" width="64" height="4" rx="2" fill="#0F172A" />
              </g>
            </svg>

            <div className="relative z-10 mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                Scope-Shield Diffing Ready
              </span>
              <span className="text-slate-400">Dark Navy · Emerald · Purple Pipeline</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
