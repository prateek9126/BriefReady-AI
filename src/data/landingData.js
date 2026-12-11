export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Reviews', href: '#reviews' },
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Client Messages',
    description: 'Paste raw chats from WhatsApp, Slack, or email.',
    icon: 'MessagesSquare',
  },
  {
    step: '02',
    title: 'AI Extraction',
    description: 'Identify deliverables, timelines, and constraints.',
    icon: 'Cpu',
  },
  {
    step: '03',
    title: 'Evidence Verification',
    description: 'Link each requirement to exact client quote spans.',
    icon: 'CheckCheck',
  },
  {
    step: '04',
    title: 'Gap Detection',
    description: 'Flag vague terms and missing technical decisions.',
    icon: 'AlertTriangle',
  },
  {
    step: '05',
    title: 'Client Clarification',
    description: 'Send multiple-choice follow-ups in one click.',
    icon: 'Send',
  },
  {
    step: '06',
    title: 'Final Project Brief',
    description: 'Lock Scope v1.0 and export audit-ready specs.',
    icon: 'FileCheck2',
  },
];

export const SAMPLE_REVIEWS = [
  {
    id: 'sample-1',
    name: 'Demo Freelancer — Full-Stack Developer',
    rating: 5,
    comment:
      'Turning scattered WhatsApp client threads into quote-anchored briefs cut my pre-build discovery time and stopped "just one more page" surprises.',
    isSample: true,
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
    label: 'Sample Review (Demo)',
    createdAt: 'Sample Demonstration',
  },
];
