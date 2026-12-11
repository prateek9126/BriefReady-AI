import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
  email: z.string().trim().email('Valid email address is required.').max(160),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
  role: z.string().trim().max(80).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email address is required.'),
  password: z.string().min(1, 'Password is required.'),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: z.string().trim().min(2).max(80).optional(),
});

export const createAuditSchema = z.object({
  projectName: z.string().trim().min(2, 'Project name is required.').max(140),
  clientName: z.string().trim().max(140).optional(),
  category: z.string().trim().max(80).optional(),
  source: z.string().trim().max(40).optional(),
  message: z.string().min(10, 'Client message must be at least 10 characters.').max(20000),
});

export const updateProjectSchema = z.object({
  projectName: z.string().trim().min(2).max(140).optional(),
  clientName: z.string().trim().max(140).optional(),
  livingBrief: z.record(z.string(), z.any()).optional(),
});

export const resolveRequirementSchema = z.object({
  group: z.enum(['confirmed', 'unclear', 'missing']),
  mode: z.enum(['confirmed', 'ml-assumed', 'edit']).default('confirmed'),
  evidenceQuote: z.string().trim().max(1000).optional(),
  approvalNote: z.string().trim().max(1000).optional(),
  title: z.string().trim().min(1).max(200).optional(),
});

export const resolveQuestionSchema = z.object({
  responseText: z.string().trim().min(2, 'Client response text is required.').max(1000),
});

export const lockBaselineSchema = z.object({
  approvalStatus: z
    .enum(['Freelancer-Locked Draft', 'Client-Approved Scope'])
    .default('Freelancer-Locked Draft'),
  approvalEvidence: z.string().trim().max(500).optional(),
  reason: z.string().trim().max(300).optional(),
});

export const scopeDiffSchema = z.object({
  followUpMessage: z.string().min(5, 'Follow-up message is required.').max(10000),
  baselineVersion: z.string().trim().max(20).optional(),
});

export const scopeChangeActionSchema = z.object({
  action: z.enum(['accept', 'reject', 'request_clarification']),
  reason: z.string().trim().max(400).optional(),
});

export const createHistoricalBriefSchema = z.object({
  title: z.string().trim().min(2).max(140),
  category: z.string().trim().min(2).max(80),
  frontend: z.string().trim().max(120).optional(),
  backend: z.string().trim().max(120).optional(),
  database: z.string().trim().max(120).optional(),
  hosting: z.string().trim().min(2).max(140),
  paymentGateway: z.string().trim().max(120).optional(),
  pricingRange: z.string().trim().min(2).max(80),
  timeline: z.string().trim().min(2).max(80),
  authentication: z.string().trim().max(120).optional(),
  commonFeatures: z.array(z.string().trim().max(80)).default([]),
  deliveryTerms: z.string().trim().max(250).optional(),
});

export const recommendationActionSchema = z.object({
  action: z.enum(['accept', 'reject', 'edit', 'request_approval']),
  editedValue: z.string().trim().max(300).optional(),
  title: z.string().trim().max(160).optional(),
  reason: z.string().trim().max(300).optional(),
});

export const deadlineSchema = z.object({
  clientResponseDeadline: z.string().trim().min(4).max(40),
});

export const createReviewSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
  email: z.string().trim().email('Valid email is required.').max(160),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(8, 'Feedback must be at least 8 characters.').max(1500),
});
