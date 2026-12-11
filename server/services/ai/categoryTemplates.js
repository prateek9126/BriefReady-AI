/**
 * Category-Specific Gap Detection Templates
 * Covers all 7 project categories so BriefReady never flags irrelevant gaps.
 */

export const SUPPORTED_CATEGORIES = [
  'E-Commerce',
  'Portfolio Website',
  'Mobile App',
  'SaaS Web App',
  'AI/ML Project',
  'Business Website',
  'Management System',
];

const DECISION_LIBRARY = {
  hosting: {
    id: 'missing-hosting',
    title: 'Hosting & Infrastructure',
    test: /\b(aws|vercel|netlify|render|fly\.io|heroku|gcp|azure|cloud|hosting|vps|server)\b/i,
    detail: 'Target cloud/hosting provider and billing owner are unstated.',
    mlDefault: 'Vercel / Render Managed Hosting (Historical 93% match)',
    question: 'Where should the application be hosted and who owns the cloud account?',
    options: ['Client owns AWS/Vercel account', 'Agency provisions hosting', 'Need hosting recommendation', 'Undecided'],
    depArea: 'Hosting',
    risk: 'High',
  },
  domain: {
    id: 'missing-domain',
    title: 'Domain & DNS Ownership',
    test: /\b(domain|dns|custom url|\.com|\.io|\.in|ssl|cloudflare)\b/i,
    detail: 'Custom domain registrar access and SSL/DNS setup are not specified.',
    mlDefault: 'Cloudflare DNS + Auto SSL (Historical 95% match)',
    question: 'Do you already own the domain name and registrar access?',
    options: ['Yes, have domain access', 'Need to register new domain', 'Using existing subdomain', 'Need guidance'],
    depArea: 'Domain',
    risk: 'Medium',
  },
  authentication: {
    id: 'missing-auth',
    title: 'Authentication Method',
    test: /\b(oauth|google login|magic link|jwt|2fa|mfa|sso|passwordless|email\/password)\b/i,
    detail: 'Sign-in flow (Email/Password, Google OAuth, Magic Link, MFA) is not specified.',
    mlDefault: 'Email/Password + Google OAuth (Historical 91% match)',
    question: 'Which sign-in methods should users have at launch?',
    options: ['Email & password only', 'Email + Google/Social OAuth', 'Magic link / OTP', 'Enterprise SSO'],
    depArea: 'Authentication',
    risk: 'Medium',
  },
  payments: {
    id: 'missing-payments',
    title: 'Payment Provider & Currency',
    test: /\b(stripe|paypal|razorpay|square|adyen|usd|eur|inr|gbp|apple pay)\b/i,
    detail: 'Payment gateway vendor, supported currencies, and refund rules are missing.',
    mlDefault: 'Stripe Checkout · USD default (Historical 96% match)',
    question: 'Which payment provider and settlement currencies must be supported?',
    options: ['Stripe (Global / USD)', 'Razorpay (India / INR)', 'PayPal + Cards', 'Multiple currencies'],
    depArea: 'Payments',
    risk: 'High',
  },
  adminRoles: {
    id: 'missing-admin',
    title: 'Admin Role Management',
    test: /\b(rbac|roles?|permissions?|super.?admin|moderator|staff access)\b/i,
    detail: 'Permission levels for admins, staff, and standard users are undefined.',
    mlDefault: '2-Tier Admin + Staff RBAC (Historical 89% match)',
    question: 'Which user roles and permission tiers are needed in the admin portal?',
    options: ['Single Admin only', 'Admin + Staff roles', 'Multi-role RBAC', 'No admin panel needed'],
    depArea: 'Admin Roles',
    risk: 'High',
  },
  apis: {
    id: 'missing-apis',
    title: 'External APIs & Webhooks',
    test: /\b(rest api|graphql|webhook|third.?party|twilio|sendgrid|shiprocket|erp|crm)\b/i,
    detail: 'External API keys, rate limits, and third-party integration contracts are unconfirmed.',
    mlDefault: 'REST JSON APIs + Webhook retries (Historical 88% match)',
    question: 'Which third-party APIs or external services must integrate in v1.0?',
    options: ['Email/SMS notifications only', 'Shipping / CRM / ERP sync', 'AI model APIs', 'None for v1.0'],
    depArea: 'APIs',
    risk: 'Medium',
  },
  database: {
    id: 'missing-database',
    title: 'Database & Persistence Strategy',
    test: /\b(postgres|postgresql|mysql|mongodb|sqlite|json storage|database|supabase|firebase|s3)\b/i,
    detail: 'Data storage engine, backup cadence, and retention policy are unstated.',
    mlDefault: 'Persistent JSON / Managed DB with daily snapshots (Historical 90% match)',
    question: 'Do you have a preferred database or data retention requirement?',
    options: ['JSON File Storage (Lightweight)', 'Managed PostgreSQL', 'Client existing DB', 'Open to recommendation'],
    depArea: 'Database',
    risk: 'Medium',
  },
  security: {
    id: 'missing-security',
    title: 'Security & Compliance Scope',
    test: /\b(gdpr|hipaa|pci|encryption|rate limit|audit log|soc2|owasp)\b/i,
    detail: 'Compliance standards (GDPR/PCI), rate limiting, and audit trails are unconfirmed.',
    mlDefault: 'OWASP Baseline + HTTPS + Rate Limiting (Historical 94% match)',
    question: 'Are there specific security or compliance requirements (GDPR, PCI, HIPAA)?',
    options: ['Standard HTTPS + OWASP', 'GDPR data export/delete', 'PCI/HIPAA compliance', 'Not sure'],
    depArea: 'Security',
    risk: 'Medium',
  },
  maintenance: {
    id: 'missing-maintenance',
    title: 'Post-Launch Maintenance & SLA',
    test: /\b(maintenance|sla|retainer|support window|uptime|monitoring)\b/i,
    detail: 'Post-launch bug-fix warranty window and ongoing maintenance ownership are unstated.',
    mlDefault: '14-Day Post-Launch Bug Warranty (Historical 92% match)',
    question: 'What post-launch support or maintenance arrangement is expected?',
    options: ['14-day handover warranty', 'Monthly maintenance retainer', 'Client internal team takes over', 'Discuss later'],
    depArea: 'Maintenance',
    risk: 'Low',
  },
  deployment: {
    id: 'missing-deployment',
    title: 'Deployment & CI/CD Pipeline',
    test: /\b(ci\/cd|staging|docker|kubernetes|github actions|vercel deploy|app store|play store)\b/i,
    detail: 'Staging environment, release approvals, or app store submission responsibilities are missing.',
    mlDefault: 'Staging Preview + Production Pipeline (Historical 93% match)',
    question: 'How should staging reviews and final production deployment be handled?',
    options: ['Staging URL + 1-click prod release', 'Deploy to client repo/CI', 'App Store / Play Store submission', 'Standard handover'],
    depArea: 'Deployment',
    risk: 'Low',
  },
};

const CATEGORY_MAP = {
  'e-commerce': {
    label: 'E-Commerce',
    keys: ['hosting', 'domain', 'authentication', 'payments', 'adminRoles', 'apis', 'database', 'security', 'maintenance', 'deployment'],
  },
  'portfolio website': {
    label: 'Portfolio Website',
    keys: ['hosting', 'domain', 'maintenance', 'deployment'],
  },
  'business website': {
    label: 'Business Website',
    keys: ['hosting', 'domain', 'apis', 'security', 'maintenance', 'deployment'],
  },
  'mobile app': {
    label: 'Mobile App',
    keys: ['hosting', 'authentication', 'payments', 'apis', 'database', 'security', 'maintenance', 'deployment'],
  },
  'saas web app': {
    label: 'SaaS Web App',
    keys: ['hosting', 'domain', 'authentication', 'payments', 'adminRoles', 'apis', 'database', 'security', 'maintenance', 'deployment'],
  },
  'ai/ml project': {
    label: 'AI/ML Project',
    keys: ['hosting', 'authentication', 'apis', 'database', 'security', 'maintenance', 'deployment'],
  },
  'management system': {
    label: 'Management System',
    keys: ['hosting', 'authentication', 'adminRoles', 'apis', 'database', 'security', 'maintenance', 'deployment'],
  },
};

export function inferProjectCategory(categoryInput, normalizedText = '') {
  const lowerCat = (categoryInput || '').toLowerCase();
  if (CATEGORY_MAP[lowerCat]) return CATEGORY_MAP[lowerCat];

  const lowerText = normalizedText.toLowerCase();
  if (/\b(e-?commerce|storefront|checkout|catalog|cart|browse items)\b/.test(lowerText)) {
    return CATEGORY_MAP['e-commerce'];
  }
  if (/\b(portfolio|personal site|resume site|photography showcase)\b/.test(lowerText)) {
    return CATEGORY_MAP['portfolio website'];
  }
  if (/\b(ios|android|react native|flutter|mobile app)\b/.test(lowerText)) {
    return CATEGORY_MAP['mobile app'];
  }
  if (/\b(llm|rag|machine learning|ai model|embeddings|inference|ml pipeline)\b/.test(lowerText)) {
    return CATEGORY_MAP['ai/ml project'];
  }
  if (/\b(erp|crm|inventory system|hospital management|school management|management system)\b/.test(lowerText)) {
    return CATEGORY_MAP['management system'];
  }
  if (/\b(saas|multi-?tenant|subscription|analytics dashboard)\b/.test(lowerText)) {
    return CATEGORY_MAP['saas web app'];
  }
  return CATEGORY_MAP['business website'];
}

export function detectDynamicGaps(categoryInput, normalizedText) {
  const template = inferProjectCategory(categoryInput, normalizedText);
  const missingDecisions = [];
  const dependencies = [];

  template.keys.forEach((key) => {
    const spec = DECISION_LIBRARY[key];
    if (!spec) return;

    const mentioned = spec.test.test(normalizedText);
    if (!mentioned) {
      missingDecisions.push({
        id: spec.id,
        title: spec.title,
        detail: spec.detail,
        mlDefault: spec.mlDefault,
        status: 'missing',
        clientApproval: null,
        question: spec.question,
        options: spec.options,
        categoryRelevant: template.label,
      });
    }

    dependencies.push({
      id: `dep-${key}`,
      area: spec.depArea,
      risk: mentioned ? 'Low' : spec.risk,
      status: mentioned ? 'Mentioned in Source' : 'Missing Decision',
      explanation: mentioned
        ? `${spec.depArea} was referenced in client notes; verify credentials and exact configuration.`
        : spec.detail,
    });
  });

  return {
    templateLabel: template.label,
    missingDecisions,
    dependencies,
  };
}
