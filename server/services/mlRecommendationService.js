import { readCollection } from '../storage/jsonStore.js';
import { rankHistoricalBriefs } from './ml/tfidfMatcher.js';

const INDUSTRY_TEMPLATES = {
  'E-Commerce': {
    frontend: 'React + Tailwind CSS',
    backend: 'Node.js + Express',
    hosting: 'Vercel + Managed Node Disk',
    database: 'Persistent JSON / PostgreSQL',
    authentication: 'Email/Password + OAuth',
    timeline: '4–6 weeks',
    pricingRange: '$3,500 – $6,500',
  },
  'Portfolio Website': {
    frontend: 'React + Tailwind CSS + Framer Motion',
    backend: 'Static / Contact API',
    hosting: 'Vercel + Cloudflare DNS',
    database: 'JSON Content Store',
    authentication: 'Not required',
    timeline: '1–2 weeks',
    pricingRange: '$1,000 – $2,200',
  },
  default: {
    frontend: 'React + Vite + Tailwind CSS',
    backend: 'Node.js + Express REST API',
    hosting: 'Vercel + Render Persistent Disk',
    database: 'Persistent JSON / Managed DB',
    authentication: 'JWT + HttpOnly Cookie Session',
    timeline: '4–6 weeks',
    pricingRange: '$3,000 – $6,000',
  },
};

function similarityLabel(score) {
  if (score >= 0.4) return 'Strong Historical Match';
  if (score >= 0.16) return 'Moderate Historical Match';
  return 'Low Similarity · Industry Template Fallback';
}

/**
 * Generates ML-Assumed Default recommendations for unresolved requirements
 * using TF-IDF + cosine similarity against approved historical briefs.
 * Falls back transparently to clearly labeled industry templates when similarity is too low.
 */
export async function getRecommendationsForProject(project) {
  const historicalBriefs = (await readCollection('historicalBriefs')).filter(
    (b) => b.approved !== false
  );

  const queryText = [
    project.projectName,
    project.category,
    project.originalMessage,
    ...(project.confirmedFacts || []).map((f) => `${f.title} ${f.quote}`),
  ].join(' ');

  const ranked = rankHistoricalBriefs(queryText, historicalBriefs);
  const topMatch = ranked[0] || null;
  const hasHistoricalConfidence = Boolean(topMatch && topMatch.similarity >= 0.12);
  const template = INDUSTRY_TEMPLATES[project.category] || INDUSTRY_TEMPLATES.default;

  const sourceLabel = hasHistoricalConfidence
    ? `TF-IDF Match: ${topMatch.brief.title}`
    : `Industry-Template Suggestion (${project.category || 'General'})`;

  const simScore = topMatch?.similarity ?? 0;

  const buildRec = (key, title, suggestedValue, alternatives, whyRecommended) => ({
    id: `rec-${key}`,
    key,
    title,
    suggestedValue,
    alternatives,
    whyRecommended,
    statusTag: 'ml-assumed',
    isIndustryTemplateFallback: !hasHistoricalConfidence,
    similarityScore: simScore,
    similarityIndicator: hasHistoricalConfidence
      ? `${Math.round(simScore * 100)}% Cosine Similarity (${similarityLabel(simScore)})`
      : 'Insufficient historical overlap — Industry-Template Suggestion',
    source: sourceLabel,
    historicalEvidence: hasHistoricalConfidence
      ? {
          briefId: topMatch.brief.id,
          title: topMatch.brief.title,
          category: topMatch.brief.category,
          matchedKeywords: topMatch.matchedKeywords,
          approvedAt: topMatch.brief.approvedAt,
        }
      : null,
    decisionState:
      (project.recommendations || []).find((r) => r.id === `rec-${key}`)?.decisionState ||
      'pending',
    editedValue:
      (project.recommendations || []).find((r) => r.id === `rec-${key}`)?.editedValue || null,
  });

  const b = hasHistoricalConfidence ? topMatch.brief : null;

  const recommendations = [
    buildRec(
      'frontend',
      'Recommended Frontend Framework',
      b?.techStack?.frontend || template.frontend,
      ['React + Vite + Tailwind CSS', 'Next.js App Router', 'Vue 3 + Tailwind CSS'],
      hasHistoricalConfidence
        ? `Matched "${b.title}" (${b.category}) using TF-IDF cosine similarity on features (${(topMatch.matchedKeywords || []).join(', ') || b.category}).`
        : 'Default modern component stack for responsive SaaS and web delivery.'
    ),
    buildRec(
      'backend',
      'Recommended Backend Framework',
      b?.techStack?.backend || template.backend,
      ['Node.js + Express REST API', 'Fastify + TypeScript', 'Python FastAPI'],
      hasHistoricalConfidence
        ? `Used successfully in approved brief "${b.title}" for structured REST validation.`
        : 'Lightweight REST API architecture compatible with persistent JSON or DB storage.'
    ),
    buildRec(
      'hosting',
      'Hosting Provider',
      b?.hosting || template.hosting,
      ['Vercel + Render Persistent Disk', 'AWS ECS / EC2', 'Railway Volume'],
      hasHistoricalConfidence
        ? `Selected in historical project "${b.title}" to support persistent writable storage.`
        : 'Standard frontend edge + persistent Node.js disk hosting split.'
    ),
    buildRec(
      'database',
      'Database / Storage Layer',
      b?.techStack?.database || template.database,
      ['Atomic Persistent JSON Files', 'Managed PostgreSQL', 'SQLite Volume'],
      hasHistoricalConfidence
        ? `Aligned with persistence requirements in "${b.title}".`
        : 'Zero-setup persistent JSON storage for rapid scoping and hackathon portability.'
    ),
    buildRec(
      'authentication',
      'Authentication Method',
      b?.authentication || template.authentication,
      ['Email/Password + HttpOnly JWT', 'Google + GitHub OAuth', 'Role-Based Access (RBAC)'],
      hasHistoricalConfidence
        ? `Mirrors verified auth structure from "${b.title}".`
        : 'Secure session authentication avoiding client-side token storage.'
    ),
    buildRec(
      'timeline',
      'Estimated Delivery Timeline',
      b?.timeline || template.timeline,
      ['Within 2 weeks (MVP)', '4–6 weeks (Standard)', '6–8 weeks (Full Scope)'],
      hasHistoricalConfidence
        ? `Historical delivery cadence recorded on approved "${b.title}" (${b.deliveryTerms}).`
        : 'Baseline milestone window when client specifies ambiguous timeline terms.'
    ),
    buildRec(
      'pricing',
      'Suggested Pricing Range',
      b?.pricingRange || template.pricingRange,
      ['$1,500 – $3,000 (Starter)', '$3,500 – $6,500 (Standard)', '$7,000 – $12,000 (Custom)'],
      hasHistoricalConfidence
        ? `Derived from approved commercial brief "${b.title}" with similar feature complexity.`
        : 'Typical market range — confirm final quote after resolving open client questions.'
    ),
  ];

  return {
    projectId: project.id,
    category: project.category,
    totalHistoricalBriefs: historicalBriefs.length,
    topMatches: ranked.slice(0, 3).map((r) => ({
      id: r.brief.id,
      title: r.brief.title,
      category: r.brief.category,
      similarity: r.similarity,
      matchedKeywords: r.matchedKeywords,
      pricingRange: r.brief.pricingRange,
      timeline: r.brief.timeline,
    })),
    recommendations,
    disclaimer:
      'Cosine similarity reflects historical text overlap—not calibrated predictive accuracy. All items remain ML-Assumed Defaults until approved by the client.',
  };
}
