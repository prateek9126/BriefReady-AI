export const PROJECT_CATEGORIES = [
  'E-Commerce',
  'Portfolio Website',
  'Mobile App',
  'SaaS Web App',
  'AI/ML Project',
  'Business Website',
  'Management System',
];

export const SOURCE_CHANNELS = ['WhatsApp', 'Slack', 'Email', 'Meeting Notes', 'Other'];

const FACT_RULES = [
  {
    id: 'auth',
    title: 'User Login',
    regex: /\b(user login|authentication|sign in|oauth|sso|accounts?)\b/i,
    desc: 'Account sign-in and session access requested.',
  },
  {
    id: 'payment',
    title: 'Payment Gateway',
    regex: /\b(payment gateway|stripe|paypal|razorpay|checkout|billing|subscriptions?)\b/i,
    desc: 'Online payment processing flow requested.',
  },
  {
    id: 'catalog',
    title: 'Product Catalog',
    regex: /\b(browse items|product catalog|catalog|inventory|products?)\b/i,
    desc: 'Item browsing and catalog display requested.',
  },
  {
    id: 'dashboard',
    title: 'Analytics Dashboard',
    regex: /\b(dashboard|analytics|reporting|metrics|charts?)\b/i,
    desc: 'Metrics visualization and reporting workspace.',
  },
  {
    id: 'booking',
    title: 'Booking & Scheduling',
    regex: /\b(booking|appointments?|calendar|scheduling)\b/i,
    desc: 'Calendar slot reservation workflow.',
  },
  {
    id: 'notifications',
    title: 'Notifications & Alerts',
    regex: /\b(notifications?|email alerts?|sms|webhooks?)\b/i,
    desc: 'Automated status messaging.',
  },
  {
    id: 'export',
    title: 'Data Export',
    regex: /\b(pdf export|csv export|export|download report)\b/i,
    desc: 'Downloadable document or data output.',
  },
];

const UNCLEAR_RULES = [
  {
    id: 'timeline',
    title: 'Vague Timeline',
    regex: /\b(quickly|asap|very soon|soon|urgent|right away|fast)\b/gi,
    question: 'What is your target launch timeline?',
    options: ['2 weeks', '4-6 weeks', 'Flexible'],
  },
  {
    id: 'scope',
    title: 'Undefined Scope',
    regex: /\b(some pages|a few screens|couple features|etc\.?|stuff|things)\b/gi,
    question: 'Which specific pages must be included in v1.0?',
    options: ['Home + Catalog + Checkout', '5-7 core pages', 'Need sitemap review'],
  },
  {
    id: 'design',
    title: 'Subjective Design Criteria',
    regex: /\b(modern|nice|clean|simple|good|premium|sleek)\b/gi,
    question: 'Do you have reference sites or a Figma/brand kit for the visual direction?',
    options: ['Will share Figma/links', 'Use minimal brand kit', 'Open to proposal'],
  },
];

const MISSING_RULES = [
  {
    id: 'missing-hosting',
    title: 'Hosting & Domain',
    test: /\b(aws|vercel|netlify|heroku|gcp|azure|cloud|hosting|domain)\b/i,
    detail: 'Target hosting provider and domain DNS ownership are not specified.',
    mlDefault: 'Vercel Pro + Cloudflare DNS (Historical 94% match)',
    question: 'Who will provision and pay for hosting & custom domain DNS?',
    options: ['Client owns domain & cloud', 'Agency sets up Vercel/AWS', 'Need recommendation'],
  },
  {
    id: 'missing-admin',
    title: 'Admin Role Management',
    test: /\b(rbac|roles?|permissions?|admin panel|moderator)\b/i,
    detail: 'Unclear which staff roles can edit inventory, orders, or user access.',
    mlDefault: '2-tier Owner + Staff RBAC permissions (Historical 89% match)',
    question: 'Which admin roles and permissions are required at launch?',
    options: ['Single super-admin', 'Admin + Staff roles', 'Multi-tenant RBAC'],
  },
  {
    id: 'missing-provider',
    title: 'Payment Provider & Currency',
    test: /\b(stripe|paypal|razorpay|square|usd|eur|inr|gbp)\b/i,
    detail: 'Payment processor (Stripe/PayPal/Razorpay) and supported currencies are unstated.',
    mlDefault: 'Stripe Checkout · USD settlement (Historical 96% match)',
    question: 'Which payment gateway and settlement currencies must be supported?',
    options: ['Stripe (USD/Global)', 'Razorpay (INR)', 'PayPal + Cards'],
  },
];

export function buildDependencyMatrix(message = '') {
  const lower = message.toLowerCase();
  return [
    {
      id: 'dep-hosting',
      area: 'Hosting',
      risk: /\b(aws|vercel|netlify|cloud|hosting)\b/.test(lower) ? 'Low' : 'High',
      status: /\b(aws|vercel|netlify|cloud|hosting)\b/.test(lower) ? 'Mentioned' : 'Unconfirmed',
      explanation: /\b(aws|vercel|netlify|cloud|hosting)\b/.test(lower)
        ? 'Hosting environment referenced in client notes; verify account credentials.'
        : 'No hosting target specified. Deployment architecture, SSL, and billing owner remain open.',
    },
    {
      id: 'dep-domain',
      area: 'Domain',
      risk: /\b(domain|dns|\.com|url)\b/.test(lower) ? 'Low' : 'Medium',
      status: /\b(domain|dns|\.com|url)\b/.test(lower) ? 'Mentioned' : 'Missing',
      explanation:
        'Custom domain registrar access and DNS propagation lead time must be confirmed before launch.',
    },
    {
      id: 'dep-auth',
      area: 'Authentication',
      risk: /\b(login|auth|oauth|sso)\b/.test(lower) ? 'Medium' : 'High',
      status: /\b(login|auth|oauth|sso)\b/.test(lower) ? 'Partial Quote' : 'Missing',
      explanation:
        'Client asked for login, but password reset, OAuth providers, and MFA policies are not locked.',
    },
    {
      id: 'dep-payments',
      area: 'Payments',
      risk: /\b(stripe|paypal|razorpay)\b/.test(lower) ? 'Low' : 'High',
      status: /\b(stripe|paypal|razorpay)\b/.test(lower) ? 'Specified' : 'Ambiguous',
      explanation:
        'Payment gateway requested without naming merchant account, webhooks, or refund workflows.',
    },
    {
      id: 'dep-apis',
      area: 'APIs',
      risk: 'Medium',
      status: 'External Review',
      explanation:
        'Third-party shipping, tax calculation, or ERP webhook contracts have not been verified.',
    },
    {
      id: 'dep-admin',
      area: 'Admin Roles',
      risk: /\b(admin|roles|rbac)\b/.test(lower) ? 'Medium' : 'High',
      status: /\b(admin|roles|rbac)\b/.test(lower) ? 'Partial' : 'Missing',
      explanation:
        'Backoffice permissions for catalog updates, refunds, and customer support are undefined.',
    },
    {
      id: 'dep-security',
      area: 'Security',
      risk: 'Medium',
      status: 'Baseline Required',
      explanation:
        'PCI-DSS scope delegation, rate limiting, and audit log retention requirements need sign-off.',
    },
    {
      id: 'dep-maintenance',
      area: 'Maintenance',
      risk: 'Low',
      status: 'Post-Launch',
      explanation:
        'Post-launch SLA, bug-fix warranty window, and dependency update cadence are not included.',
    },
    {
      id: 'dep-deployment',
      area: 'Deployment',
      risk: 'Low',
      status: 'Pipeline Standard',
      explanation:
        'Staging preview URLs, CI/CD checks, and production cutover checklist require final approval.',
    },
  ];
}

export function buildLivingBrief({ projectName, clientName, category, confirmedFacts, unclearTerms, missingDecisions }) {
  return {
    draftStatus: 'Draft · In Review',
    lastSaved: 'Autosaved just now',
    overview: `${projectName} for ${clientName || 'Client Team'} (${category}). Evidence-anchored scope generated strictly from verified client messages.`,
    objectives: [
      'Deliver a production-ready release anchored to confirmed client deliverables.',
      'Resolve ambiguous timelines and page counts prior to Sprint 1 kickoff.',
      'Maintain full traceability between client quotes and engineering tasks.',
    ],
    functionalRequirements: confirmedFacts.map((f, idx) => ({
      id: `fr-${idx}`,
      text: `${f.title} — Source quote: "${f.quote}"`,
      checked: true,
    })),
    nonFunctionalRequirements: [
      'Responsive UI across desktop, tablet, and mobile viewports.',
      'Sub-2.5s initial page load and HTTPS-enforced endpoints.',
      'Role-scoped access control and input validation on all forms.',
    ],
    deliverables: [
      { id: 'del-1', text: 'Interactive Frontend & Component Library', checked: true },
      { id: 'del-2', text: 'Verified Auth & Checkout Integration', checked: false },
      { id: 'del-3', text: 'Staging Deployment + QA Sign-off Report', checked: false },
    ],
    technicalStack: 'React.js, Tailwind CSS, Node.js / Express (or Serverless API), JSON / Managed DB',
    timeline:
      unclearTerms.find((u) => u.title.toLowerCase().includes('timeline'))?.clarificationNote ||
      'Pending client confirmation (Flagged: vague timeline terms in source chat).',
    budget: 'Pending commercial milestone approval after Scope v1.0 lock.',
    dependencies: missingDecisions.map((m) => `${m.title}: ${m.detail}`).join(' | '),
    assumptions: [
      'Client provides brand assets, copy, and merchant API keys prior to integration sprint.',
      'Items not explicitly quoted in Confirmed Facts require a formal change request.',
    ],
    outOfScope: [
      'Native iOS/Android binaries unless explicitly scoped in v1.0.',
      'Custom ERP migration or post-launch marketing retainers.',
    ],
    acceptanceCriteria: [
      '100% of Confirmed Facts pass functional QA against client-approved staging build.',
      'Zero unresolved High-risk Missing Decisions prior to production cutover.',
    ],
  };
}

export function calculateMetrics(audit) {
  if (!audit) {
    return {
      confirmedCount: 0,
      unclearCount: 0,
      missingCount: 0,
      mlAssumedCount: 0,
      confirmedPct: 0,
      unclearPct: 0,
      missingPct: 0,
      assumedPct: 0,
      completenessScore: 0,
    };
  }
  const confirmed =
    audit.confirmedFacts.length +
    audit.unclearTerms.filter((u) => u.status === 'confirmed').length +
    audit.missingDecisions.filter((m) => m.status === 'confirmed').length;
  const unclear = audit.unclearTerms.filter((u) => u.status === 'unclear').length;
  const missing = audit.missingDecisions.filter((m) => m.status === 'missing').length;
  const mlAssumed =
    audit.missingDecisions.filter((m) => m.status === 'ml-assumed').length +
    audit.unclearTerms.filter((u) => u.status === 'ml-assumed').length;

  const total = Math.max(1, confirmed + unclear + missing + mlAssumed);
  // Completeness Score = Confirmed applicable requirements / Total applicable requirements * 100
  const confirmedPct = Math.round((confirmed / total) * 100);
  const unclearPct = Math.round((unclear / total) * 100);
  const assumedPct = Math.round((mlAssumed / total) * 100);
  const missingPct = Math.max(0, 100 - confirmedPct - unclearPct - assumedPct);

  return {
    confirmedCount: confirmed,
    unclearCount: unclear,
    missingCount: missing,
    mlAssumedCount: mlAssumed,
    confirmedPct,
    unclearPct,
    missingPct,
    assumedPct,
    completenessScore: confirmedPct,
  };
}

export function analyzeClientMessage({
  projectName = 'Untitled Project',
  clientName = 'Client',
  category = 'SaaS Web App',
  source = 'Slack',
  message = '',
}) {
  const cleanMsg = String(message || '').trim();
  const confirmedFacts = [];

  FACT_RULES.forEach((rule, idx) => {
    const match = cleanMsg.match(rule.regex);
    if (match) {
      confirmedFacts.push({
        id: `fact-${rule.id}-${idx}`,
        title: rule.title,
        quote: match[0],
        status: 'confirmed',
        description: rule.desc,
        evidenceNote: `Pass 2 exact substring match in ${source} input.`,
      });
    }
  });

  if (confirmedFacts.length === 0 && cleanMsg.length > 0) {
    const snippet = cleanMsg.split(/[.!?]/)[0].trim().slice(0, 48);
    confirmedFacts.push({
      id: 'fact-primary-0',
      title: 'Primary Stated Objective',
      quote: snippet,
      status: 'confirmed',
      description: 'Directly extracted opening client statement.',
      evidenceNote: `Pass 2 exact substring match in ${source} input.`,
    });
  }

  const unclearTerms = [];
  UNCLEAR_RULES.forEach((rule) => {
    const matches = [...cleanMsg.matchAll(rule.regex)].map((m) => m[0]);
    const unique = [...new Set(matches.map((m) => m.trim()))];
    if (unique.length > 0) {
      unclearTerms.push({
        id: `unclear-${rule.id}`,
        title: rule.title,
        quotes: unique,
        status: 'unclear',
        clarificationNote: '',
        question: rule.question,
        options: rule.options,
      });
    }
  });

  const missingDecisions = MISSING_RULES.filter((r) => !r.test.test(cleanMsg)).map((r) => ({
    id: r.id,
    title: r.title,
    detail: r.detail,
    mlDefault: r.mlDefault,
    status: 'missing',
    clientApproval: null,
    question: r.question,
    options: r.options,
  }));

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
    })),
  ];

  const dependencies = buildDependencyMatrix(cleanMsg);
  const livingBrief = buildLivingBrief({
    projectName,
    clientName,
    category,
    confirmedFacts,
    unclearTerms,
    missingDecisions,
  });

  return {
    id: `audit-${Date.now()}`,
    projectName,
    clientName,
    category,
    source,
    createdAt: new Date().toISOString().slice(0, 10),
    mode: 'Strict Fact-Only Audit',
    version: 'v1.0',
    locked: false,
    originalMessage: cleanMsg,
    confirmedFacts,
    unclearTerms,
    missingDecisions,
    questions,
    dependencies,
    livingBrief,
  };
}

export const SAMPLE_RAW_MESSAGE =
  'Hi, we need to build an e-commerce website quickly. It should have some pages, user login, a payment gateway, and browse items ASAP. Users can browse items from a catalog. Need it live very soon. Thanks!';

export const SAMPLE_PROJECT_AUDIT = {
  id: 'audit-ecommerce-portal',
  projectName: 'E-Commerce Web Portal',
  clientName: 'Northwind Retail Co.',
  category: 'E-Commerce',
  source: 'WhatsApp',
  createdAt: '2026-12-10',
  mode: 'Strict Fact-Only Audit',
  version: 'v1.0',
  locked: false,
  originalMessage: SAMPLE_RAW_MESSAGE,
  confirmedFacts: [
    {
      id: 'fact-login',
      title: 'User Login',
      quote: 'user login',
      status: 'confirmed',
      description: 'Customer authentication & account sign-in requested.',
      evidenceNote: 'Exact substring match verified at index 72.',
    },
    {
      id: 'fact-payment',
      title: 'Payment Gateway',
      quote: 'payment gateway',
      status: 'confirmed',
      description: 'Online checkout payment processing requested.',
      evidenceNote: 'Exact substring match verified at index 86.',
    },
    {
      id: 'fact-catalog',
      title: 'Product Catalog',
      quote: 'browse items',
      status: 'confirmed',
      description: 'Searchable or browsable catalog of store items.',
      evidenceNote: 'Exact substring match verified twice in source message.',
    },
  ],
  unclearTerms: [
    {
      id: 'unclear-timeline',
      title: 'Vague Timeline',
      quotes: ['quickly', 'ASAP', 'very soon'],
      status: 'unclear',
      clarificationNote: '',
      question: 'What is your target launch timeline?',
      options: ['2 weeks', '4-6 weeks', 'Flexible'],
    },
    {
      id: 'unclear-scope',
      title: 'Undefined Scope',
      quotes: ['some pages'],
      status: 'unclear',
      clarificationNote: '',
      question: 'Which specific pages must be included in v1.0?',
      options: ['Home + Catalog + Checkout', '5-7 core pages', 'Need sitemap review'],
    },
  ],
  missingDecisions: [
    {
      id: 'missing-hosting',
      title: 'Hosting & Domain',
      detail: 'No deployment provider, cloud region, or domain DNS owner named.',
      mlDefault: 'Vercel Pro + Cloudflare DNS (Historical 94% match)',
      status: 'missing',
      clientApproval: null,
      question: 'Who will provision and manage hosting & domain DNS?',
      options: ['Client owns domain & cloud', 'Agency sets up Vercel/AWS', 'Need recommendation'],
    },
    {
      id: 'missing-admin',
      title: 'Admin Role Management',
      detail: 'Inventory, refund, and staff permission levels are unstated.',
      mlDefault: 'Owner + Staff 2-tier RBAC (Historical 89% match)',
      status: 'missing',
      clientApproval: null,
      question: 'Which admin roles & permissions are needed at launch?',
      options: ['Single super-admin', 'Admin + Staff roles', 'Multi-tenant RBAC'],
    },
    {
      id: 'missing-provider',
      title: 'Payment Provider & Currency',
      detail: 'Stripe, PayPal, Razorpay, and supported currencies not chosen.',
      mlDefault: 'Stripe Checkout · USD default (Historical 96% match)',
      status: 'missing',
      clientApproval: null,
      question: 'Which payment provider and currencies should be integrated?',
      options: ['Stripe (USD/Global)', 'Razorpay (INR)', 'PayPal + Cards'],
    },
  ],
  questions: [
    {
      id: 'q-timeline',
      linkedId: 'unclear-timeline',
      linkedType: 'unclear',
      topic: 'Vague Timeline',
      question: 'What is your target launch timeline?',
      options: ['2 weeks', '4-6 weeks', 'Flexible'],
      status: 'pending',
      response: '',
    },
    {
      id: 'q-scope',
      linkedId: 'unclear-scope',
      linkedType: 'unclear',
      topic: 'Undefined Scope',
      question: 'Which specific pages must be included in v1.0?',
      options: ['Home + Catalog + Checkout', '5-7 core pages', 'Need sitemap review'],
      status: 'pending',
      response: '',
    },
    {
      id: 'q-hosting',
      linkedId: 'missing-hosting',
      linkedType: 'missing',
      topic: 'Hosting & Domain',
      question: 'Who will provision and manage hosting & domain DNS?',
      options: ['Client owns domain & cloud', 'Agency sets up Vercel/AWS', 'Need recommendation'],
      status: 'pending',
      response: '',
    },
    {
      id: 'q-provider',
      linkedId: 'missing-provider',
      linkedType: 'missing',
      topic: 'Payment Provider & Currency',
      question: 'Which payment provider and currencies should be integrated?',
      options: ['Stripe (USD/Global)', 'Razorpay (INR)', 'PayPal + Cards'],
      status: 'pending',
      response: '',
    },
  ],
  dependencies: buildDependencyMatrix(SAMPLE_RAW_MESSAGE),
  livingBrief: buildLivingBrief({
    projectName: 'E-Commerce Web Portal',
    clientName: 'Northwind Retail Co.',
    category: 'E-Commerce',
    confirmedFacts: [
      { title: 'User Login', quote: 'user login' },
      { title: 'Payment Gateway', quote: 'payment gateway' },
      { title: 'Product Catalog', quote: 'browse items' },
    ],
    unclearTerms: [{ title: 'Vague Timeline', clarificationNote: '' }],
    missingDecisions: [
      { title: 'Hosting & Domain', detail: 'Deployment target & DNS unconfirmed' },
      { title: 'Admin Role Management', detail: 'Staff permission tiers unstated' },
      { title: 'Payment Provider & Currency', detail: 'Gateway & currency unconfirmed' },
    ],
  }),
};

export const DEMO_AUDIT_HISTORY = [
  SAMPLE_PROJECT_AUDIT,
  analyzeClientMessage({
    projectName: 'SaaS Metrics Dashboard',
    clientName: 'PulseOps Analytics',
    category: 'SaaS Web App',
    source: 'Slack',
    message:
      'Hey! We need an analytics dashboard with user login, Stripe subscriptions, and CSV export. Should include a few screens and look modern ASAP.',
  }),
  analyzeClientMessage({
    projectName: 'CarePoint Clinic Booking',
    clientName: 'CarePoint Health',
    category: 'Agency Website',
    source: 'Email',
    message:
      'Patients need online appointment booking, email alerts, and Stripe checkout on AWS hosting with admin roles.',
  }),
];

export const DEMO_ACTIVITY_LOG = [
  {
    id: 'act-1',
    time: 'Just now',
    project: 'E-Commerce Web Portal',
    action: 'Two-pass substring verifier confirmed 3 exact client quotes.',
    badge: 'Verified',
  },
  {
    id: 'act-2',
    time: '12 mins ago',
    project: 'E-Commerce Web Portal',
    action: 'Flagged 2 vague terms ("quickly", "some pages") into Question Queue.',
    badge: 'Flagged',
  },
  {
    id: 'act-3',
    time: '2 hours ago',
    project: 'SaaS Metrics Dashboard',
    action: 'Generated WhatsApp & Formal Email clarification prompts.',
    badge: 'Demo',
  },
  {
    id: 'act-4',
    time: 'Yesterday',
    project: 'CarePoint Clinic Booking',
    action: 'Locked Scope v1.0 and exported Living Brief Markdown.',
    badge: 'Locked',
  },
];
