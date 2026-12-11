import crypto from 'crypto';
import { calculateMetrics } from '../../src/dashboard/utils/auditEngine.js';
import { mutateCollection, readCollection } from '../storage/jsonStore.js';
import { sanitizeText } from '../utils/sanitize.js';

export async function listShareLinks(req, res, next) {
  try {
    const projects = await readCollection('projects');
    const project = projects.find((p) => p.id === req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    if (project.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden.' });

    const tokens = (await readCollection('shareTokens')).filter(
      (t) => t.projectId === project.id && t.userId === req.user.id
    );
    return res.json({ shareLinks: tokens });
  } catch (err) {
    return next(err);
  }
}

export async function createShareLink(req, res, next) {
  try {
    const projects = await readCollection('projects');
    const project = projects.find((p) => p.id === req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    if (project.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden.' });

    const expiresInHours = Math.min(720, Math.max(1, Number(req.body?.expiresInHours) || 72));
    const tokenString = crypto.randomBytes(24).toString('hex');
    const now = new Date();
    const expiresAt = new Date(now.getTime() + expiresInHours * 3600 * 1000).toISOString();

    const record = {
      id: `shr-${Date.now()}`,
      token: tokenString,
      projectId: project.id,
      userId: req.user.id,
      projectName: project.projectName,
      clientName: project.clientName,
      revoked: false,
      expiresAt,
      createdAt: now.toISOString(),
    };

    await mutateCollection('shareTokens', (list) => [record, ...list]);
    return res.status(201).json({ shareLink: record });
  } catch (err) {
    return next(err);
  }
}

export async function revokeShareLink(req, res, next) {
  try {
    const { id: projectId, tokenId } = req.params;
    const updated = await mutateCollection('shareTokens', (list) => {
      let target = null;
      const next = list.map((t) => {
        if (t.id !== tokenId || t.projectId !== projectId) return t;
        if (t.userId !== req.user.id) {
          const err = new Error('Forbidden.');
          err.statusCode = 403;
          throw err;
        }
        target = { ...t, revoked: true, revokedAt: new Date().toISOString() };
        return target;
      });
      return { data: next, value: target };
    });

    if (!updated) return res.status(404).json({ error: 'Share link not found.' });
    return res.json({ shareLink: updated });
  } catch (err) {
    return next(err);
  }
}

async function resolveValidShareToken(tokenStr) {
  const tokens = await readCollection('shareTokens');
  const tokenRec = tokens.find((t) => t.token === tokenStr);
  if (!tokenRec) {
    const err = new Error('Invalid client review link.');
    err.statusCode = 404;
    throw err;
  }
  if (tokenRec.revoked) {
    const err = new Error('This client review link has been revoked by the freelancer.');
    err.statusCode = 403;
    throw err;
  }
  if (new Date(tokenRec.expiresAt).getTime() <= Date.now()) {
    const err = new Error('This client review link has expired.');
    err.statusCode = 410;
    throw err;
  }
  const projects = await readCollection('projects');
  const project = projects.find((p) => p.id === tokenRec.projectId);
  if (!project) {
    const err = new Error('Associated project brief no longer exists.');
    err.statusCode = 404;
    throw err;
  }
  return { tokenRec, project };
}

export async function getPublicClientReview(req, res, next) {
  try {
    const { tokenRec, project } = await resolveValidShareToken(req.params.token);
    res.json({
      shareInfo: {
        projectName: project.projectName,
        clientName: project.clientName,
        expiresAt: tokenRec.expiresAt,
      },
      brief: {
        id: project.id,
        projectName: project.projectName,
        clientName: project.clientName,
        category: project.category,
        version: project.version || 'v1.0',
        approvalStatus: project.approvalStatus || project.livingBrief?.draftStatus || 'Draft',
        clientApprovedBy: project.clientApprovedBy || null,
        clientApprovedAt: project.clientApprovedAt || null,
        originalMessage: project.originalMessage,
        confirmedFacts: project.confirmedFacts,
        unclearTerms: project.unclearTerms,
        missingDecisions: project.missingDecisions,
        questions: project.questions,
        livingBrief: project.livingBrief,
        metrics: calculateMetrics(project),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function submitPublicClientResponse(req, res, next) {
  try {
    const { tokenRec, project } = await resolveValidShareToken(req.params.token);
    const {
      clientSignerName,
      questionAnswers = {},
      assumptionDecisions = {},
      requestedChanges = '',
      approveFinalScope = false,
    } = req.body || {};

    const signer = sanitizeText(clientSignerName || project.clientName || 'Client', 120);
    const nowIso = new Date().toISOString();
    const changeText = sanitizeText(requestedChanges, 2000);

    const updatedProject = await mutateCollection('projects', (all) => {
      const idx = all.findIndex((p) => p.id === project.id);
      if (idx === -1) return { data: all, value: null };
      const curr = all[idx];

      // 1. Apply question answers
      const nextQuestions = (curr.questions || []).map((q) => {
        const ans = sanitizeText(questionAnswers[q.id] || '', 500);
        if (!ans) return q;
        return { ...q, status: 'resolved', response: ans, answeredByClientAt: nowIso };
      });

      // 2. Apply assumption approvals/rejections & answered unclear/missing items
      const nextUnclear = (curr.unclearTerms || []).map((u) => {
        const matchingQ = nextQuestions.find((q) => q.linkedId === u.id && q.status === 'resolved');
        if (matchingQ && matchingQ.response) {
          return { ...u, status: 'confirmed', clarificationNote: matchingQ.response };
        }
        return u;
      });

      const nextMissing = (curr.missingDecisions || []).map((m) => {
        const decision = assumptionDecisions[m.id]; // 'approve' | 'reject'
        if (decision === 'approve') {
          return {
            ...m,
            status: 'confirmed',
            clientApproval: {
              evidenceQuote: m.mlDefault || m.title,
              approvalNote: `Explicitly approved by ${signer} via Client Review Link`,
              recordedAt: nowIso.slice(0, 10),
              approvedAt: nowIso,
            },
          };
        }
        if (decision === 'reject') {
          return { ...m, status: 'missing', clientApproval: null };
        }
        const matchingQ = nextQuestions.find((q) => q.linkedId === m.id && q.status === 'resolved');
        if (matchingQ && matchingQ.response) {
          return {
            ...m,
            status: 'confirmed',
            clientApproval: {
              evidenceQuote: matchingQ.response,
              approvalNote: `Answered by ${signer} via Client Review Link`,
              recordedAt: nowIso.slice(0, 10),
              approvedAt: nowIso,
            },
          };
        }
        return m;
      });

      const nextProject = {
        ...curr,
        questions: nextQuestions,
        unclearTerms: nextUnclear,
        missingDecisions: nextMissing,
        clientRequestedChanges: changeText
          ? [...(curr.clientRequestedChanges || []), { text: changeText, by: signer, at: nowIso }]
          : curr.clientRequestedChanges || [],
        approvalStatus: approveFinalScope ? 'Client-Approved Scope' : curr.approvalStatus,
        clientApprovedBy: approveFinalScope ? signer : curr.clientApprovedBy,
        clientApprovedAt: approveFinalScope ? nowIso : curr.clientApprovedAt,
        locked: approveFinalScope ? true : curr.locked,
        livingBrief: {
          ...curr.livingBrief,
          draftStatus: approveFinalScope
            ? `Client-Approved Scope · ${curr.version || 'v1.0'}`
            : curr.livingBrief?.draftStatus,
        },
        updatedAt: nowIso,
      };
      nextProject.metrics = calculateMetrics(nextProject);
      const copy = [...all];
      copy[idx] = nextProject;
      return { data: copy, value: nextProject };
    });

    if (approveFinalScope) {
      await mutateCollection('baselines', (baselines) => [
        {
          id: `base-client-${Date.now()}`,
          userId: tokenRec.userId,
          projectId: updatedProject.id,
          version: updatedProject.version || 'v1.0',
          approvalStatus: 'Client-Approved Scope',
          approvalEvidence: `Signed digitally by ${signer} at ${nowIso}`,
          requirements: updatedProject.confirmedFacts,
          deliverables: updatedProject.livingBrief?.deliverables || [],
          timeline: updatedProject.livingBrief?.timeline,
          budget: updatedProject.livingBrief?.budget,
          assumptions: updatedProject.livingBrief?.assumptions || [],
          lockedBy: signer,
          immutable: true,
          createdAt: nowIso,
        },
        ...baselines,
      ]);
    }

    await mutateCollection('auditLogs', (logs) => [
      {
        id: `log-client-${Date.now()}`,
        userId: tokenRec.userId,
        projectId: updatedProject.id,
        project: updatedProject.projectName,
        user: `${signer} (Client)`,
        reason: approveFinalScope ? 'Final scope sign-off' : 'Client review feedback',
        action: approveFinalScope
          ? `Client approved final scope (${updatedProject.version || 'v1.0'}).`
          : 'Client submitted review responses via shareable token.',
        badge: approveFinalScope ? 'Client Approved' : 'Client Reply',
        time: 'Just now',
        createdAt: nowIso,
      },
      ...logs.slice(0, 199),
    ]);

    res.json({ ok: true, project: updatedProject });
  } catch (err) {
    next(err);
  }
}
