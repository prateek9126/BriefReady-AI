import { calculateMetrics } from '../../src/dashboard/utils/auditEngine.js';
import { preserveClientMessage, sanitizeText } from '../utils/sanitize.js';
import {
  runBriefReadyAnalysisEngine,
  verifyRecordedClientResponse,
} from './ai/twoPassEngine.js';

export async function runTwoPassAudit({ projectName, clientName, category, source, message }) {
  const verbatimMessage = preserveClientMessage(message);
  const audit = await runBriefReadyAnalysisEngine({
    projectName: sanitizeText(projectName, 140) || 'Untitled Project',
    clientName: sanitizeText(clientName, 140) || 'Client Stakeholder',
    category: sanitizeText(category, 80) || '',
    source: sanitizeText(source, 40) || 'WhatsApp',
    message: verbatimMessage,
  });

  audit.originalMessage = verbatimMessage;
  audit.metrics = calculateMetrics(audit);
  return audit;
}

export { verifyRecordedClientResponse };

export function computeScopeDiff(project, baseline, followUpMessage) {
  const cleanFollowUp = preserveClientMessage(followUpMessage);
  const baseReqs = baseline?.requirements || project.confirmedFacts || [];
  const baseTimeline = baseline?.timeline || project.livingBrief?.timeline || '4–6 weeks';
  const baseBudget = baseline?.budget || project.livingBrief?.budget || 'Initial Quote';

  const changes = [];
  const addChange = (entry) => {
    changes.push({
      id: `chg-item-${changes.length + 1}-${Date.now()}`,
      approvalStatus: 'pending',
      ...entry,
    });
  };

  // 1. New Features (Additions — Green)
  const featureChecks = [
    {
      regex: /\b(multi-?language|arabic|spanish|french|translation|i18n)\b/i,
      label: 'Multi-language / i18n Localization',
      effort: '+18–24 hrs (Suggested Estimate)',
      timeline: '+1 week (Suggested Impact)',
      cost: '+$1,200 – $1,800 (Suggested Estimate)',
    },
    {
      regex: /\b(mobile app|ios app|android app|react native|flutter)\b/i,
      label: 'Native / Cross-Platform Mobile App',
      effort: '+80–120 hrs (Suggested Estimate)',
      timeline: '+4–6 weeks (Suggested Impact)',
      cost: '+$5,500 – $8,500 (Suggested Estimate)',
    },
    {
      regex: /\b(dark mode|custom theme|2fa|two-?factor|ai chat|chatbot)\b/i,
      label: 'New Feature Addition',
      effort: '+12–20 hrs (Suggested Estimate)',
      timeline: '+3–5 days (Suggested Impact)',
      cost: '+$900 – $1,500 (Suggested Estimate)',
    },
  ];

  featureChecks.forEach((fc) => {
    const m = cleanFollowUp.match(fc.regex);
    if (m && !/remove|drop|no longer|without/i.test(cleanFollowUp.slice(Math.max(0, m.index - 25), m.index))) {
      addChange({
        changeType: 'addition',
        category: 'New Feature',
        description: `Client requested new feature: "${m[0]}" not present in ${baseline?.version || 'v1.0'}.`,
        originalRequirement: 'Not included in baseline',
        newRequirement: `${fc.label} ("${m[0]}")`,
        supportingEvidence: m[0],
        estimatedEffort: fc.effort,
        timelineImpact: fc.timeline,
        costImpact: fc.cost,
      });
    }
  });

  // 2. Additional Integrations (Additions — Green)
  const intMatch = cleanFollowUp.match(
    /\b(salesforce|hubspot|zapier|crm|erp|shopify|shiprocket|slack bot|whatsapp api)\b/i
  );
  if (intMatch) {
    addChange({
      changeType: 'addition',
      category: 'Additional Integration',
      description: `Additional third-party integration requested: "${intMatch[0]}".`,
      originalRequirement: 'Baseline integrations only',
      newRequirement: `Integrate ${intMatch[0]}`,
      supportingEvidence: intMatch[0],
      estimatedEffort: '+20–32 hrs (Suggested Estimate)',
      timelineImpact: '+1–1.5 weeks (Suggested Impact)',
      costImpact: '+$1,400 – $2,400 (Suggested Estimate)',
    });
  }

  // 3. Removed Requirements (Removals — Red)
  const removeMatch = cleanFollowUp.match(
    /\b(?:remove|drop|skip|cut|no longer need|without)\s+(?:the\s+)?([a-z0-9\s-]{3,36})/i
  );
  if (removeMatch) {
    const targetPhrase = removeMatch[1].trim();
    const matchedBase = baseReqs.find(
      (r) =>
        targetPhrase.toLowerCase().includes((r.quote || '').toLowerCase()) ||
        (r.title || '').toLowerCase().includes(targetPhrase.toLowerCase())
    );
    addChange({
      changeType: 'removal',
      category: 'Removed Requirement',
      description: `Client requested removal of "${matchedBase?.title || targetPhrase}".`,
      originalRequirement: matchedBase ? `${matchedBase.title} ("${matchedBase.quote}")` : targetPhrase,
      newRequirement: 'Removed from Proposed Scope',
      supportingEvidence: removeMatch[0].trim(),
      estimatedEffort: '-8 to -16 hrs (Suggested Estimate)',
      timelineImpact: '-3–5 days (Suggested Impact)',
      costImpact: '-$600 – $1,200 credit (Suggested Estimate)',
    });
  }

  // 4. Modified Deliverables (Modifications — Amber)
  const modMatch = cleanFollowUp.match(
    /\b(?:change|switch|replace|instead of|update)\s+([^.!?\n]{5,65})/i
  );
  if (modMatch) {
    addChange({
      changeType: 'modification',
      category: 'Modified Deliverable',
      description: `Deliverable modification requested: "${modMatch[0].trim()}".`,
      originalRequirement: baseReqs[0] ? `${baseReqs[0].title} ("${baseReqs[0].quote}")` : 'Baseline deliverable',
      newRequirement: modMatch[0].trim(),
      supportingEvidence: modMatch[0].trim(),
      estimatedEffort: '+8–14 hrs refactor (Suggested Estimate)',
      timelineImpact: '+3–4 days (Suggested Impact)',
      costImpact: '+$650 – $1,100 (Suggested Estimate)',
    });
  }

  // 5. Timeline Changes (Modifications — Amber)
  const timeMatch = cleanFollowUp.match(
    /\b(move deadline|earlier|within \d+ days|within \d+ weeks|next week|launch by [a-z0-9\s]+)\b/i
  );
  if (timeMatch) {
    addChange({
      changeType: 'modification',
      category: 'Timeline Change',
      description: `Client proposed timeline shift: "${timeMatch[0]}".`,
      originalRequirement: baseTimeline,
      newRequirement: `Requested: "${timeMatch[0]}"`,
      supportingEvidence: timeMatch[0],
      estimatedEffort: 'Rush QA & parallelization (Suggested Estimate)',
      timelineImpact: `Target shifted to "${timeMatch[0]}" (Suggested Impact)`,
      costImpact: '+15–25% rush surcharge (Suggested Estimate)',
    });
  }

  // 6. Budget Changes (Modifications — Amber)
  const budgetMatch = cleanFollowUp.match(
    /\b(budget|reduce cost|lower price|cap at \$\s?\d[\d,k]*|\$\s?\d[\d,k]*\s*max)\b/i
  );
  if (budgetMatch) {
    addChange({
      changeType: 'modification',
      category: 'Budget Change',
      description: `Client referenced commercial/budget adjustment: "${budgetMatch[0]}".`,
      originalRequirement: baseBudget,
      newRequirement: `Updated constraint: "${budgetMatch[0]}"`,
      supportingEvidence: budgetMatch[0],
      estimatedEffort: 'Requires scope-to-budget trim (Suggested Estimate)',
      timelineImpact: 'May adjust milestone phasing (Suggested Impact)',
      costImpact: 'Commercial revision required (Suggested Estimate)',
    });
  }

  // Build Side-by-Side Comparison structures
  const leftOriginalScope = {
    version: baseline?.version || 'v1.0',
    approvalStatus: baseline?.approvalStatus || 'Freelancer-Locked Draft',
    timeline: baseTimeline,
    budget: baseBudget,
    items: baseReqs.map((r) => ({
      id: r.id,
      title: r.title,
      quote: r.quote,
      status: 'baseline',
    })),
  };

  const rightProposedItems = [
    ...leftOriginalScope.items.map((item) => {
      const removed = changes.find(
        (c) =>
          c.changeType === 'removal' &&
          c.originalRequirement.toLowerCase().includes(item.title.toLowerCase())
      );
      if (removed) {
        return { ...item, diffStatus: 'removal', note: removed.supportingEvidence };
      }
      return { ...item, diffStatus: 'unchanged' };
    }),
    ...changes
      .filter((c) => c.changeType === 'addition' || c.changeType === 'modification')
      .map((c) => ({
        id: c.id,
        title: c.newRequirement,
        quote: c.supportingEvidence,
        diffStatus: c.changeType,
      })),
  ];

  return {
    projectId: project.id,
    baselineVersion: leftOriginalScope.version,
    followUpMessage: cleanFollowUp,
    leftOriginalScope,
    rightProposedScope: {
      version: 'Proposed Update',
      items: rightProposedItems,
    },
    changes,
    checkedAt: new Date().toISOString(),
  };
}
