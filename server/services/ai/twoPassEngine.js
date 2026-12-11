import { buildLivingBrief, calculateMetrics } from '../../../src/dashboard/utils/auditEngine.js';
import { detectDynamicGaps } from './categoryTemplates.js';
import { processClientInput } from './inputProcessor.js';
import { invokeStructuredLlmExtraction } from './llmClient.js';

const CANDIDATE_RULES = [
  {
    id: 'auth',
    title: 'User Login',
    category: 'functional',
    regex: /\b(user login|login|authentication|sign in|oauth|sso|accounts?)\b/gi,
    description: 'User account sign-in and session access.',
  },
  {
    id: 'payment',
    title: 'Payment Gateway',
    category: 'integration',
    regex: /\b(payment gateway|stripe|paypal|razorpay|checkout|billing|subscriptions?)\b/gi,
    description: 'Online payment processing and checkout capability.',
  },
  {
    id: 'catalog',
    title: 'Product Catalog',
    category: 'feature',
    regex: /\b(browse items|product catalog|catalog|inventory|products?)\b/gi,
    description: 'Browsable catalog or product listing.',
  },
  {
    id: 'dashboard',
    title: 'Analytics Dashboard',
    category: 'feature',
    regex: /\b(analytics dashboard|dashboard|reporting|metrics|charts?)\b/gi,
    description: 'Operational dashboard and metrics visualization.',
  },
  {
    id: 'booking',
    title: 'Booking & Scheduling',
    category: 'functional',
    regex: /\b(online booking|appointment booking|booking|appointments?|scheduling)\b/gi,
    description: 'Appointment or slot reservation workflow.',
  },
  {
    id: 'notifications',
    title: 'Email & Notification Alerts',
    category: 'integration',
    regex: /\b(email alerts?|notifications?|sms alerts?|webhooks?)\b/gi,
    description: 'Automated alerts and notifications.',
  },
  {
    id: 'export',
    title: 'PDF & CSV Export',
    category: 'deliverable',
    regex: /\b(pdf export|csv export|export|downloadable reports?)\b/gi,
    description: 'Exportable files and reporting.',
  },
  {
    id: 'security-req',
    title: 'Security & Access Controls',
    category: 'security',
    regex: /\b(gdpr|hipaa|pci|ssl|encryption|role-?based access|2fa)\b/gi,
    description: 'Explicit security or compliance constraint.',
  },
  {
    id: 'budget-req',
    title: 'Stated Budget Constraint',
    category: 'budget',
    regex: /(\$\s?\d[\d,]*(?:k)?|\b\d[\d,]+\s?(?:usd|eur|inr)\b)/gi,
    description: 'Client-stated budget figure.',
  },
  {
    id: 'timeline-req',
    title: 'Stated Calendar Timeline',
    category: 'timeline',
    regex: /\b(\d+\s*(?:weeks?|months?|days?)|q[1-4]\s*\d{4})\b/gi,
    description: 'Specific numeric delivery timeframe.',
  },
  {
    id: 'responsive-nfr',
    title: 'Mobile Responsive UI',
    category: 'non_functional',
    regex: /\b(mobile responsive|responsive design|responsive web|cross-browser)\b/gi,
    description: 'Non-functional responsiveness requirement.',
  },
];

const UNCLEAR_RULES = [
  {
    id: 'timeline',
    title: 'Vague Timeline',
    regex: /\b(quickly|asap|very soon|soon|urgent|right away|fast)\b/gi,
    question: 'What is your preferred project launch timeline?',
    options: ['Within 2 weeks', 'Within 4–6 weeks', 'Flexible deadline', 'Custom date'],
  },
  {
    id: 'scope',
    title: 'Undefined Scope',
    regex: /\b(some pages|a few screens|couple features|etc\.?|stuff|things)\b/gi,
    question: 'Which specific pages or deliverables must be included in v1.0?',
    options: ['Home + Catalog + Checkout', '5–7 core pages', 'Need sitemap review', 'Custom list'],
  },
  {
    id: 'quality',
    title: 'Subjective UX / Quality Terms',
    regex: /\b(modern|simple|scalable|user-friendly|nice|clean|premium|sleek)\b/gi,
    question: 'Can you share reference examples or measurable acceptance criteria for the design/scale?',
    options: ['Share Figma / reference links', 'Use standard brand kit', 'Target < 1,000 daily users', 'Custom target'],
  },
];

const NEGATION_PATTERN =
  /\b(no|not|don't|do not|never|without|exclude|skip|won't|would not|no need for|not required|out of scope)\b/i;
const UNCERTAINTY_PATTERN = /\b(maybe|might|possibly|perhaps|not sure|if possible|later|phase 2|eventually)\b/i;

/**
 * Find ALL occurrences of `quote` inside `originalMessage` (case-insensitive)
 * and return exact verbatim substrings + startOffset / endOffset.
 */
export function findAllSubstringOffsets(originalMessage, quote) {
  if (!quote || typeof quote !== 'string') return [];
  const escaped = quote.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(escaped, 'gi');
  const occurrences = [];
  let m;
  while ((m = re.exec(originalMessage)) !== null) {
    occurrences.push({
      startOffset: m.index,
      endOffset: m.index + m[0].length,
      text: m[0],
    });
    if (m.index === re.lastIndex) re.lastIndex += 1;
  }
  return occurrences;
}

/**
 * Extract the surrounding clause/sentence around [startOffset, endOffset]
 * to evaluate negation or hedging context.
 */
function getLocalClauseContext(originalMessage, startOffset, endOffset) {
  const before = originalMessage.slice(Math.max(0, startOffset - 60), startOffset);
  const after = originalMessage.slice(endOffset, Math.min(originalMessage.length, endOffset + 45));
  const clauseBefore = before.split(/[.!?\n,;]+/).pop() || '';
  const clauseAfter = after.split(/[.!?\n,;]+/)[0] || '';
  return `${clauseBefore} ${originalMessage.slice(startOffset, endOffset)} ${clauseAfter}`.trim();
}

function buildQuestionFormats(projectName, clientName, topic, question, options) {
  const optsText = (options || []).map((o, i) => `${i + 1}. ${o}`).join('\n');
  return {
    conversationalMessage: `Hi ${clientName || 'there'}! Quick check on *${topic}* for ${projectName}: ${question}\n${(options || []).map((o) => `• ${o}`).join('  ')}`,
    formalEmail: `Subject: Scope Clarification Needed (${topic}) — ${projectName}\n\nHello ${clientName || 'Team'},\n\nTo ensure our scope baseline is accurate before build kickoff, could you confirm:\n\n${question}\n${optsText}\n\nBest regards,\nBriefReady Scoping Team`,
  };
}

/**
 * Full Two-Pass Extraction & Evidence Verification Engine
 */
export async function runBriefReadyAnalysisEngine({
  projectName = 'Untitled Project',
  clientName = 'Client Stakeholder',
  category = '',
  source = 'WhatsApp',
  message = '',
}) {
  const startedAt = Date.now();
  const processed = processClientInput(message, source);
  const { originalMessage, normalizedText } = processed;

  // PASS 1: Structured Extraction (Deterministic Rules + Optional Configurable LLM)
  const llmResult = await invokeStructuredLlmExtraction(normalizedText);

  const candidatePool = [];
  CANDIDATE_RULES.forEach((rule) => {
    const matches = [...normalizedText.matchAll(rule.regex)];
    if (matches.length > 0) {
      candidatePool.push({
        id: `fact-${rule.id}`,
        title: rule.title,
        category: rule.category,
        quote: matches[0][0],
        description: rule.description,
        extractor: 'deterministic-rule',
      });
    }
  });

  if (llmResult.usedLlm && llmResult.data?.candidates) {
    llmResult.data.candidates.forEach((c, idx) => {
      if (!candidatePool.some((existing) => existing.title.toLowerCase() === c.title.toLowerCase())) {
        candidatePool.push({
          id: `fact-llm-${idx}`,
          title: c.title,
          category: c.category,
          quote: c.quote,
          description: `Extracted by LLM (${c.category}) and pending Pass 2 verification.`,
          extractor: 'llm',
        });
      }
    });
  }

  // PASS 2: Evidence Verification (Exact Substring + Offsets + Negation/Context Guardrail)
  const confirmedFacts = [];
  const contextualUnclear = [];
  const rejectedCandidates = [];

  candidatePool.forEach((candidate) => {
    const occurrences = findAllSubstringOffsets(originalMessage, candidate.quote);
    if (occurrences.length === 0) {
      rejectedCandidates.push({
        title: candidate.title,
        quote: candidate.quote,
        reason: 'Fabricated or unmatched substring — not found verbatim in original client message.',
      });
      return;
    }

    // Check context of primary occurrence for negation or uncertainty
    const primary = occurrences[0];
    const clause = getLocalClauseContext(originalMessage, primary.startOffset, primary.endOffset);

    if (NEGATION_PATTERN.test(clause)) {
      rejectedCandidates.push({
        title: candidate.title,
        quote: primary.text,
        startOffset: primary.startOffset,
        endOffset: primary.endOffset,
        reason: `Negated in client context ("${clause}") — excluded from Confirmed Facts.`,
      });
      return;
    }

    if (UNCERTAINTY_PATTERN.test(clause)) {
      contextualUnclear.push({
        id: `unclear-ctx-${candidate.id}`,
        title: `Uncertain: ${candidate.title}`,
        quotes: [primary.text],
        occurrences,
        status: 'unclear',
        clarificationNote: '',
        question: `Should "${candidate.title}" be included in v1.0 or deferred to Phase 2?`,
        options: ['Include in v1.0', 'Defer to Phase 2', 'Exclude completely', 'Need estimate first'],
      });
      return;
    }

    confirmedFacts.push({
      id: candidate.id,
      title: candidate.title,
      category: candidate.category,
      quote: primary.text,
      startOffset: primary.startOffset,
      endOffset: primary.endOffset,
      occurrences,
      status: 'confirmed',
      description: candidate.description,
      evidenceNote: `Pass 2 verified verbatim at chars [${primary.startOffset}..${primary.endOffset}] (${occurrences.length} match${occurrences.length > 1 ? 'es' : ''}).`,
    });
  });

  // Vague / Ambiguous Term Detection
  const unclearTerms = [...contextualUnclear];
  UNCLEAR_RULES.forEach((rule) => {
    const matches = [...normalizedText.matchAll(rule.regex)].map((m) => m[0]);
    const uniqueQuotes = [...new Set(matches.map((m) => m.trim()))];
    if (uniqueQuotes.length > 0) {
      const allOccurrences = uniqueQuotes.flatMap((q) => findAllSubstringOffsets(originalMessage, q));
      if (allOccurrences.length > 0) {
        unclearTerms.push({
          id: `unclear-${rule.id}`,
          title: rule.title,
          quotes: allOccurrences.map((o) => o.text).filter((v, i, a) => a.indexOf(v) === i),
          occurrences: allOccurrences,
          status: 'unclear',
          clarificationNote: '',
          question: rule.question,
          options: rule.options,
        });
      }
    }
  });

  // Dynamic Category-Specific Gap Detection
  const { templateLabel, missingDecisions, dependencies } = detectDynamicGaps(
    category || llmResult.data?.projectType,
    normalizedText
  );

  // Client Question Generator (WhatsApp/Slack + Formal Email)
  const questions = [
    ...unclearTerms.map((u, idx) => ({
      id: `q-u-${idx}-${u.id}`,
      linkedId: u.id,
      linkedType: 'unclear',
      topic: u.title,
      question: u.question,
      options: u.options,
      status: 'pending',
      response: '',
      ...buildQuestionFormats(projectName, clientName, u.title, u.question, u.options),
    })),
    ...missingDecisions.map((m, idx) => ({
      id: `q-m-${idx}-${m.id}`,
      linkedId: m.id,
      linkedType: 'missing',
      topic: m.title,
      question: m.question,
      options: m.options,
      status: 'pending',
      response: '',
      ...buildQuestionFormats(projectName, clientName, m.title, m.question, m.options),
    })),
  ];

  const livingBrief = buildLivingBrief({
    projectName,
    clientName,
    category: templateLabel,
    confirmedFacts,
    unclearTerms,
    missingDecisions,
  });

  const baseAudit = {
    id: `audit-${Date.now()}`,
    projectName,
    clientName,
    category: templateLabel,
    source,
    createdAt: new Date().toISOString().slice(0, 10),
    mode: 'Strict Fact-Only Audit',
    version: 'v1.0',
    locked: false,
    originalMessage,
    normalizedText,
    confirmedFacts,
    unclearTerms,
    missingDecisions,
    questions,
    dependencies,
    livingBrief,
    engineTelemetry: {
      extractorMode: llmResult.usedLlm ? 'Hybrid LLM + Pass 2 Verifier' : 'Rule-Based Fallback + Pass 2 Verifier',
      fallbackReason: llmResult.fallbackReason,
      processingTimeMs: Math.max(1, Date.now() - startedAt),
      rejectedCandidatesCount: rejectedCandidates.length,
      rejectedCandidates,
      categoryTemplate: templateLabel,
      sentenceCount: processed.sentences.length,
    },
  };

  baseAudit.metrics = calculateMetrics(baseAudit);
  return baseAudit;
}

/**
 * Re-run Pass 2 verification against a newly recorded client response.
 */
export function verifyRecordedClientResponse(responseText, linkedTitle = 'Clarification') {
  const trimmed = String(responseText || '').trim();
  if (!trimmed || NEGATION_PATTERN.test(trimmed)) {
    return {
      verified: !NEGATION_PATTERN.test(trimmed),
      quote: trimmed,
      reason: NEGATION_PATTERN.test(trimmed)
        ? `Recorded response indicates exclusion/negation for "${linkedTitle}".`
        : 'Empty response.',
    };
  }
  return {
    verified: true,
    quote: trimmed,
    startOffset: 0,
    endOffset: trimmed.length,
    reason: `Client response verified verbatim (${trimmed.length} chars).`,
  };
}
