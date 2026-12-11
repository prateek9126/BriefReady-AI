import bcrypt from 'bcryptjs';
import { analyzeClientMessage, SAMPLE_PROJECT_AUDIT } from '../../src/dashboard/utils/auditEngine.js';

export function buildInitialSeedData() {
  const demoUserId = 'usr_demo_alex';
  const passwordHash = bcrypt.hashSync('BriefReady#2026', 10);

  const users = [
    {
      id: demoUserId,
      name: 'Alex Carter',
      email: 'alex@briefready.dev',
      role: 'Freelance Builder',
      passwordHash,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
  ];

  const primaryProject = {
    ...SAMPLE_PROJECT_AUDIT,
    userId: demoUserId,
    clientResponseDeadline: '2026-12-15',
    recommendations: [],
    updatedAt: '2026-12-10T12:00:00.000Z',
  };

  const secondaryProject = {
    ...analyzeClientMessage({
      projectName: 'SaaS Metrics Dashboard',
      clientName: 'PulseOps Analytics',
      category: 'SaaS Web App',
      source: 'Slack',
      message:
        'Hey! We need an analytics dashboard with user login, Stripe subscriptions, and CSV export. Should include a few screens and look modern ASAP.',
    }),
    id: 'audit-saas-metrics',
    userId: demoUserId,
    clientResponseDeadline: '2026-12-18',
    recommendations: [],
    createdAt: '2026-12-08',
    updatedAt: '2026-12-08T15:30:00.000Z',
  };

  const tertiaryProject = {
    ...analyzeClientMessage({
      projectName: 'CarePoint Clinic Booking',
      clientName: 'CarePoint Health',
      category: 'Management System',
      source: 'Email',
      message:
        'Patients need online appointment booking, email alerts, and Stripe checkout on AWS hosting with admin roles.',
    }),
    id: 'audit-carepoint-clinic',
    userId: demoUserId,
    clientResponseDeadline: '2026-12-20',
    recommendations: [],
    createdAt: '2026-12-05',
    updatedAt: '2026-12-05T11:20:00.000Z',
  };

  const projects = [primaryProject, secondaryProject, tertiaryProject];

  const historicalBriefs = [
    {
      id: 'hist-ecom-1',
      category: 'E-Commerce',
      title: 'Northstar Boutique E-Commerce Portal',
      techStack: {
        frontend: 'React + Tailwind CSS',
        backend: 'Node.js + Express',
        database: 'Persistent JSON / PostgreSQL',
      },
      hosting: 'Vercel Frontend + Render Persistent Disk',
      paymentGateway: 'Stripe Checkout (USD / Multi-currency)',
      pricingRange: '$4,200 – $6,500',
      timeline: '4–6 weeks',
      authentication: 'Email/Password + Google OAuth + JWT',
      commonFeatures: ['user login', 'product catalog', 'browse items', 'payment gateway', 'order history', 'admin panel'],
      deliveryTerms: 'Weekly staging demos + 14-day post-launch warranty',
      approved: true,
      approvedAt: '2026-10-14',
      source: 'Historical Approved Brief',
    },
    {
      id: 'hist-saas-1',
      category: 'SaaS Web App',
      title: 'MetricPulse B2B SaaS Analytics',
      techStack: {
        frontend: 'React + Vite + Recharts',
        backend: 'Node.js + Express REST API',
        database: 'Managed PostgreSQL / Atomic JSON',
      },
      hosting: 'Vercel + Railway Volume',
      paymentGateway: 'Stripe Subscriptions & Webhooks',
      pricingRange: '$6,000 – $9,500',
      timeline: '6–8 weeks',
      authentication: 'RBAC JWT + Team Invites + SSO',
      commonFeatures: ['analytics dashboard', 'user login', 'csv export', 'billing', 'audit logs'],
      deliveryTerms: '2-week sprints + CI/CD staging preview',
      approved: true,
      approvedAt: '2026-11-02',
      source: 'Historical Approved Brief',
    },
    {
      id: 'hist-mgmt-1',
      category: 'Management System',
      title: 'MedFlow Clinic Booking & Patient Portal',
      techStack: {
        frontend: 'React + Tailwind CSS',
        backend: 'Node.js + Express',
        database: 'PostgreSQL / Encrypted JSON Store',
      },
      hosting: 'AWS EC2 / Render Managed Disk',
      paymentGateway: 'Stripe Checkout / Razorpay',
      pricingRange: '$5,000 – $7,800',
      timeline: '5–7 weeks',
      authentication: 'Role-Based Access (Doctor, Staff, Patient)',
      commonFeatures: ['appointment booking', 'email alerts', 'admin roles', 'patient records'],
      deliveryTerms: 'UAT sign-off + HIPAA-ready checklist',
      approved: true,
      approvedAt: '2026-09-22',
      source: 'Historical Approved Brief',
    },
    {
      id: 'hist-port-1',
      category: 'Portfolio Website',
      title: 'Studio K Architecture Portfolio',
      techStack: {
        frontend: 'React + Framer Motion + Tailwind CSS',
        backend: 'Static + Serverless Contact Endpoint',
        database: 'JSON Content Manifest',
      },
      hosting: 'Vercel + Cloudflare DNS',
      paymentGateway: 'Not applicable',
      pricingRange: '$1,200 – $2,200',
      timeline: '1–2 weeks',
      authentication: 'Not required (Public showcase)',
      commonFeatures: ['project gallery', 'responsive design', 'contact form', 'SEO metadata'],
      deliveryTerms: 'Single milestone + DNS cutover',
      approved: true,
      approvedAt: '2026-11-18',
      source: 'Historical Approved Brief',
    },
  ];

  const reviews = [
    {
      id: 'sample-1',
      name: 'Demo Freelancer — Full-Stack Developer',
      rating: 5,
      comment:
        'Turning scattered WhatsApp client threads into quote-anchored briefs cut my pre-build discovery time and stopped "just one more page" surprises.',
      isSample: true,
      approved: true,
      label: 'Sample Review (Demo)',
      createdAt: 'Sample Demonstration',
    },
    {
      id: 'sample-2',
      name: 'Demo Agency Lead — Digital Product Studio',
      rating: 5,
      comment:
        'Having Confirmed Facts separated from Unclear Terms and Missing Decisions makes client alignment effortless before kicking off Sprint 1.',
      isSample: true,
      approved: true,
      label: 'Sample Review (Demo)',
      createdAt: 'Sample Demonstration',
    },
    {
      id: 'sample-3',
      name: 'Demo Independent Contractor — UI/UX & Web',
      rating: 4,
      comment:
        'The multiple-choice Client Question Generator helps non-technical clients answer hosting, payment provider, and timeline questions in under two minutes.',
      isSample: true,
      approved: true,
      label: 'Sample Review (Demo)',
      createdAt: 'Sample Demonstration',
    },
  ];

  const baselines = [
    {
      id: 'base-seed-v1',
      userId: demoUserId,
      projectId: primaryProject.id,
      version: 'v1.0',
      approvalStatus: 'Freelancer-Locked Draft',
      requirements: primaryProject.confirmedFacts,
      deliverables: primaryProject.livingBrief?.deliverables || [],
      timeline: primaryProject.livingBrief?.timeline || 'Pending confirmation',
      budget: primaryProject.livingBrief?.budget || 'Pending approval',
      assumptions: [],
      unresolvedCount: 5,
      lockedBy: 'Alex Carter',
      createdAt: '2026-12-10T12:05:00.000Z',
    },
  ];

  const auditLogs = [
    {
      id: 'log-1',
      userId: demoUserId,
      projectId: primaryProject.id,
      project: primaryProject.projectName,
      user: 'Alex Carter',
      reason: 'Initial source ingestion',
      action: 'Two-pass substring verifier confirmed 3 exact client quotes.',
      badge: 'Verified',
      time: 'Initial Seed',
      createdAt: '2026-12-10T12:00:00.000Z',
    },
    {
      id: 'log-2',
      userId: demoUserId,
      projectId: primaryProject.id,
      user: 'Alex Carter',
      reason: 'Ambiguity guardrail',
      action: 'Flagged 2 vague terms ("quickly", "some pages") into Question Queue.',
      badge: 'Flagged',
      time: 'Initial Seed',
      createdAt: '2026-12-10T12:01:00.000Z',
    },
  ];

  return {
    users,
    projects,
    baselines,
    scopeChanges: [],
    historicalBriefs,
    auditLogs,
    reviews,
  };
}
