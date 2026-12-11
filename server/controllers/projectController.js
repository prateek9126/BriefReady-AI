import { calculateMetrics } from '../../src/dashboard/utils/auditEngine.js';
import {
  computeScopeDiff,
  runTwoPassAudit,
  verifyRecordedClientResponse,
} from '../services/aiAuditService.js';
import { mutateCollection, readCollection } from '../storage/jsonStore.js';
import { sanitizeText } from '../utils/sanitize.js';

async function appendAuditLog(user, projectId, projectName, action, badge, reason = 'Workspace update') {
  const userId = typeof user === 'string' ? user : user.id;
  const userName = typeof user === 'string' ? 'Alex Carter' : user.name || user.email;
  await mutateCollection('auditLogs', (logs) => [
    {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      projectId,
      project: projectName,
      user: userName,
      reason: sanitizeText(reason, 240),
      action,
      badge,
      time: 'Just now',
      createdAt: new Date().toISOString(),
    },
    ...logs.slice(0, 199),
  ]);
}

function assertOwnership(project, userId) {
  if (!project) {
    const err = new Error('Project not found.');
    err.statusCode = 404;
    throw err;
  }
  if (project.userId !== userId) {
    const err = new Error('Forbidden: you do not have access to this project.');
    err.statusCode = 403;
    throw err;
  }
}

export async function listProjects(req, res, next) {
  try {
    const all = await readCollection('projects');
    const mine = all.filter((p) => p.userId === req.user.id);
    res.json({ projects: mine });
  } catch (err) {
    next(err);
  }
}

export async function getProject(req, res, next) {
  try {
    const all = await readCollection('projects');
    const project = all.find((p) => p.id === req.params.id);
    assertOwnership(project, req.user.id);
    res.json({ project });
  } catch (err) {
    next(err);
  }
}

export async function createAuditProject(req, res, next) {
  try {
    const audit = await runTwoPassAudit(req.validated);
    const projectRecord = {
      ...audit,
      userId: req.user.id,
      updatedAt: new Date().toISOString(),
    };

    await mutateCollection('projects', (projects) => [projectRecord, ...projects]);
    await appendAuditLog(
      req.user.id,
      projectRecord.id,
      projectRecord.projectName,
      'Submitted raw client message and ran two-pass grounded audit.',
      'New Audit'
    );

    res.status(201).json({ project: projectRecord });
  } catch (err) {
    next(err);
  }
}

export async function updateProject(req, res, next) {
  try {
    const updated = await mutateCollection('projects', (projects) => {
      const idx = projects.findIndex((p) => p.id === req.params.id);
      if (idx === -1) return { data: projects, value: null };
      assertOwnership(projects[idx], req.user.id);

      const nextProject = {
        ...projects[idx],
        projectName: req.validated.projectName
          ? sanitizeText(req.validated.projectName, 140)
          : projects[idx].projectName,
        clientName: req.validated.clientName
          ? sanitizeText(req.validated.clientName, 140)
          : projects[idx].clientName,
        livingBrief: req.validated.livingBrief
          ? { ...projects[idx].livingBrief, ...req.validated.livingBrief }
          : projects[idx].livingBrief,
        updatedAt: new Date().toISOString(),
      };
      const copy = [...projects];
      copy[idx] = nextProject;
      return { data: copy, value: nextProject };
    });

    if (!updated) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    return res.json({ project: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const deleted = await mutateCollection('projects', (projects) => {
      const target = projects.find((p) => p.id === req.params.id);
      assertOwnership(target, req.user.id);
      return {
        data: projects.filter((p) => p.id !== req.params.id),
        value: target,
      };
    });

    await appendAuditLog(
      req.user.id,
      deleted.id,
      deleted.projectName,
      'Deleted project from workspace.',
      'Deleted'
    );

    res.json({ ok: true, deletedId: deleted.id });
  } catch (err) {
    next(err);
  }
}

export async function manageRequirement(req, res, next) {
  try {
    const { group, mode, evidenceQuote, approvalNote, title } = req.validated;
    const { id: projectId, reqId } = req.params;

    if (group === 'missing' && mode === 'confirmed') {
      if (!evidenceQuote?.trim() || !approvalNote?.trim()) {
        return res.status(400).json({
          error:
            'Missing item cannot become client-confirmed without supporting client evidence and recorded approval.',
        });
      }
    }

    if (group === 'unclear' && mode === 'confirmed' && !approvalNote?.trim()) {
      return res.status(400).json({
        error: 'Clarification note / client approval is required to confirm an unclear term.',
      });
    }

    const updated = await mutateCollection('projects', (projects) => {
      const idx = projects.findIndex((p) => p.id === projectId);
      if (idx === -1) return { data: projects, value: null };
      const project = projects[idx];
      assertOwnership(project, req.user.id);

      let nextProject = { ...project, updatedAt: new Date().toISOString() };

      if (group === 'confirmed') {
        nextProject.confirmedFacts = project.confirmedFacts.map((f) =>
          f.id === reqId && title ? { ...f, title: sanitizeText(title, 180) } : f
        );
      } else if (group === 'unclear') {
        nextProject.unclearTerms = project.unclearTerms.map((u) => {
          if (u.id !== reqId) return u;
          if (mode === 'edit' && title) return { ...u, title: sanitizeText(title, 180) };
          return {
            ...u,
            status: 'confirmed',
            clarificationNote: sanitizeText(approvalNote, 500),
            clientQuote: sanitizeText(evidenceQuote || u.quotes?.[0] || '', 400),
          };
        });
      } else if (group === 'missing') {
        nextProject.missingDecisions = project.missingDecisions.map((m) => {
          if (m.id !== reqId) return m;
          if (mode === 'edit' && title) return { ...m, title: sanitizeText(title, 180) };
          if (mode === 'ml-assumed') {
            return { ...m, status: 'ml-assumed', clientApproval: null };
          }
          return {
            ...m,
            status: 'confirmed',
            clientApproval: {
              evidenceQuote: sanitizeText(evidenceQuote, 500),
              approvalNote: sanitizeText(approvalNote, 500),
              recordedAt: new Date().toISOString().slice(0, 10),
            },
          };
        });
      }

      nextProject.metrics = calculateMetrics(nextProject);
      const copy = [...projects];
      copy[idx] = nextProject;
      return { data: copy, value: nextProject };
    });

    if (!updated) return res.status(404).json({ error: 'Project not found.' });

    await appendAuditLog(
      req.user.id,
      updated.id,
      updated.projectName,
      `Updated ${group} requirement (${mode}).`,
      mode === 'ml-assumed' ? 'ML Default' : 'Updated'
    );

    return res.json({ project: updated });
  } catch (err) {
    return next(err);
  }
}

export async function resolveQuestion(req, res, next) {
  try {
    const { responseText } = req.validated;
    const cleanResponse = sanitizeText(responseText, 1000);
    const { id: projectId, questionId } = req.params;

    const updated = await mutateCollection('projects', (projects) => {
      const idx = projects.findIndex((p) => p.id === projectId);
      if (idx === -1) return { data: projects, value: null };
      const project = projects[idx];
      assertOwnership(project, req.user.id);

      const qObj = project.questions.find((q) => q.id === questionId);
      if (!qObj) {
        const err = new Error('Clarification question not found.');
        err.statusCode = 404;
        throw err;
      }

      const verification = verifyRecordedClientResponse(cleanResponse, qObj.topic);
      if (!verification.verified) {
        const err = new Error(verification.reason);
        err.statusCode = 400;
        throw err;
      }

      const nextProject = {
        ...project,
        questions: project.questions.map((q) =>
          q.id === questionId
            ? {
                ...q,
                status: 'resolved',
                response: cleanResponse,
                verificationNote: verification.reason,
              }
            : q
        ),
        unclearTerms:
          qObj.linkedType === 'unclear'
            ? project.unclearTerms.map((u) =>
                u.id === qObj.linkedId
                  ? { ...u, status: 'confirmed', clarificationNote: cleanResponse }
                  : u
              )
            : project.unclearTerms,
        missingDecisions:
          qObj.linkedType === 'missing'
            ? project.missingDecisions.map((m) =>
                m.id === qObj.linkedId
                  ? {
                      ...m,
                      status: 'confirmed',
                      clientApproval: {
                        evidenceQuote: cleanResponse,
                        approvalNote: 'Recorded via Question Queue response',
                        recordedAt: new Date().toISOString().slice(0, 10),
                      },
                    }
                  : m
              )
            : project.missingDecisions,
        updatedAt: new Date().toISOString(),
      };

      nextProject.metrics = calculateMetrics(nextProject);
      const copy = [...projects];
      copy[idx] = nextProject;
      return { data: copy, value: nextProject };
    });

    if (!updated) return res.status(404).json({ error: 'Project not found.' });

    await appendAuditLog(
      req.user.id,
      updated.id,
      updated.projectName,
      'Recorded client clarification response in Question Queue.',
      'Resolved'
    );

    return res.json({ project: updated });
  } catch (err) {
    return next(err);
  }
}

function nextSemanticVersion(existingBaselines = [], major = false) {
  if (existingBaselines.length === 0) return 'v1.0';
  const latest = existingBaselines[0]?.version || 'v1.0';
  const m = latest.match(/v(\d+)\.(\d+)/);
  if (!m) return `v1.${existingBaselines.length}`;
  const maj = Number(m[1]);
  const min = Number(m[2]);
  return major ? `v${maj + 1}.0` : `v${maj}.${min + 1}`;
}

export async function listProjectBaselines(req, res, next) {
  try {
    const projects = await readCollection('projects');
    const project = projects.find((p) => p.id === req.params.id);
    assertOwnership(project, req.user.id);

    const allBaselines = await readCollection('baselines');
    const projectBaselines = allBaselines.filter(
      (b) => b.projectId === project.id && b.userId === req.user.id
    );
    const allChanges = await readCollection('scopeChanges');
    const projectChanges = allChanges.filter(
      (c) => c.projectId === project.id && c.userId === req.user.id
    );
    const allLogs = await readCollection('auditLogs');
    const projectLogs = allLogs.filter(
      (l) => l.projectId === project.id && l.userId === req.user.id
    );

    res.json({
      baselines: projectBaselines,
      scopeChanges: projectChanges,
      auditLogs: projectLogs,
    });
  } catch (err) {
    next(err);
  }
}

export async function toggleScopeBaseline(req, res, next) {
  try {
    const {
      approvalStatus = 'Freelancer-Locked Draft',
      approvalEvidence = '',
      reason = 'Baseline snapshot locked',
      major = false,
    } = req.body || {};

    if (approvalStatus === 'Client-Approved Scope' && !String(approvalEvidence).trim()) {
      return res.status(400).json({
        error: 'Client-Approved Scope requires recorded client approval evidence.',
      });
    }

    const existingBaselines = (await readCollection('baselines')).filter(
      (b) => b.projectId === req.params.id && b.userId === req.user.id
    );
    const version = nextSemanticVersion(existingBaselines, Boolean(major));

    const updated = await mutateCollection('projects', (projects) => {
      const idx = projects.findIndex((p) => p.id === req.params.id);
      if (idx === -1) return { data: projects, value: null };
      const project = projects[idx];
      assertOwnership(project, req.user.id);

      const nextProject = {
        ...project,
        locked: true,
        version,
        approvalStatus,
        livingBrief: {
          ...project.livingBrief,
          draftStatus: `${approvalStatus} · ${version}`,
          lastSaved: `Locked ${new Date().toISOString().slice(11, 16)} UTC`,
        },
        updatedAt: new Date().toISOString(),
      };

      const copy = [...projects];
      copy[idx] = nextProject;
      return { data: copy, value: nextProject };
    });

    if (!updated) return res.status(404).json({ error: 'Project not found.' });

    const unresolvedCount =
      updated.unclearTerms.filter((u) => u.status === 'unclear').length +
      updated.missingDecisions.filter((m) => m.status === 'missing').length;

    const newBaseline = {
      id: `base-${Date.now()}`,
      userId: req.user.id,
      projectId: updated.id,
      version,
      approvalStatus,
      approvalEvidence: approvalEvidence ? sanitizeText(approvalEvidence, 400) : null,
      requirements: JSON.parse(JSON.stringify(updated.confirmedFacts)),
      deliverables: JSON.parse(JSON.stringify(updated.livingBrief?.deliverables || [])),
      timeline: updated.livingBrief?.timeline || 'Pending confirmation',
      budget: updated.livingBrief?.budget || 'Initial Quote',
      assumptions: [
        ...(updated.livingBrief?.assumptions || []),
        ...updated.missingDecisions
          .filter((m) => m.status === 'ml-assumed')
          .map((m) => `${m.title}: ${m.mlDefault} [ML-Assumed Default]`),
      ],
      unresolvedCount,
      lockedBy: req.user.name,
      immutable: true,
      createdAt: new Date().toISOString(),
    };

    // Baselines are append-only immutable snapshots
    await mutateCollection('baselines', (baselines) => [newBaseline, ...baselines]);

    await appendAuditLog(
      req.user,
      updated.id,
      updated.projectName,
      `Locked immutable baseline ${version} (${approvalStatus}).`,
      version,
      reason
    );

    return res.status(201).json({ project: updated, baseline: newBaseline });
  } catch (err) {
    return next(err);
  }
}

export async function trackScopeChange(req, res, next) {
  try {
    const projects = await readCollection('projects');
    const project = projects.find((p) => p.id === req.params.id);
    assertOwnership(project, req.user.id);

    const allBaselines = (await readCollection('baselines')).filter(
      (b) => b.projectId === project.id && b.userId === req.user.id
    );
    const targetBaseline =
      (req.validated.baselineVersion
        ? allBaselines.find((b) => b.version === req.validated.baselineVersion)
        : allBaselines[0]) || null;

    const diff = computeScopeDiff(project, targetBaseline, req.validated.followUpMessage);
    const savedChange = {
      id: `chg-${Date.now()}`,
      userId: req.user.id,
      ...diff,
    };

    await mutateCollection('scopeChanges', (changes) => [savedChange, ...changes]);
    await appendAuditLog(
      req.user,
      project.id,
      project.projectName,
      `Scope-Shield Diff checked against ${diff.baselineVersion} (${diff.changes.length} change${diff.changes.length === 1 ? '' : 's'} detected).`,
      'Diff',
      'New client message comparison'
    );

    res.status(201).json({ scopeChange: savedChange });
  } catch (err) {
    next(err);
  }
}

export async function decideScopeChangeItem(req, res, next) {
  try {
    const { id: projectId, changeId } = req.params;
    const { action, reason } = req.validated;

    const projects = await readCollection('projects');
    const project = projects.find((p) => p.id === projectId);
    assertOwnership(project, req.user.id);

    let matchedItem = null;
    const updatedRun = await mutateCollection('scopeChanges', (runs) => {
      let targetRun = null;
      const nextRuns = runs.map((run) => {
        if (run.projectId !== projectId || run.userId !== req.user.id) return run;
        const hasItem = (run.changes || []).some((c) => c.id === changeId);
        if (!hasItem) return run;

        const nextChanges = run.changes.map((c) => {
          if (c.id !== changeId) return c;
          matchedItem = {
            ...c,
            approvalStatus:
              action === 'accept'
                ? 'accepted'
                : action === 'reject'
                ? 'rejected'
                : 'clarification_requested',
          };
          return matchedItem;
        });

        targetRun = { ...run, changes: nextChanges };
        return targetRun;
      });
      return { data: nextRuns, value: targetRun };
    });

    if (!updatedRun || !matchedItem) {
      return res.status(404).json({ error: 'Scope change item not found.' });
    }

    // If freelancer requests clarification, queue a question in Question Queue
    if (action === 'request_clarification') {
      await mutateCollection('projects', (all) =>
        all.map((p) => {
          if (p.id !== projectId) return p;
          const q = {
            id: `q-chg-${Date.now()}`,
            linkedId: changeId,
            linkedType: 'scope-change',
            topic: `Scope Change: ${matchedItem.category}`,
            question: `Regarding "${matchedItem.supportingEvidence}", would you like to approve a Change Order (${matchedItem.estimatedEffort}) or keep ${updatedRun.baselineVersion} unchanged?`,
            options: ['Approve Change Order', 'Keep Original Scope', 'Discuss on call'],
            status: 'pending',
            response: '',
            conversationalMessage: `Hi ${p.clientName}! Quick check on "${matchedItem.supportingEvidence}" — this adds ${matchedItem.estimatedEffort} beyond ${updatedRun.baselineVersion}. Should we add it as a Change Order or keep original scope?`,
            formalEmail: `Subject: Scope Change Clarification — ${p.projectName}\n\nHello ${p.clientName},\nYour message referenced "${matchedItem.supportingEvidence}", which is outside ${updatedRun.baselineVersion}. Estimated impact: ${matchedItem.estimatedEffort}, ${matchedItem.costImpact}.\nPlease confirm if you'd like to proceed with a Change Order.`,
          };
          return { ...p, questions: [q, ...(p.questions || [])], updatedAt: new Date().toISOString() };
        })
      );
    }

    await appendAuditLog(
      req.user,
      project.id,
      project.projectName,
      `Scope change "${matchedItem.category}" marked ${matchedItem.approvalStatus}.`,
      action === 'accept' ? 'Accepted' : action === 'reject' ? 'Rejected' : 'Clarify',
      reason || 'Scope change triage'
    );

    return res.json({ scopeChange: updatedRun, item: matchedItem });
  } catch (err) {
    return next(err);
  }
}
