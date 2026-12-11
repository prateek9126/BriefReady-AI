import { calculateMetrics } from '../../src/dashboard/utils/auditEngine.js';
import { getRecommendationsForProject } from '../services/mlRecommendationService.js';
import { mutateCollection, readCollection } from '../storage/jsonStore.js';
import { sanitizeText } from '../utils/sanitize.js';

export async function listHistoricalBriefs(req, res, next) {
  try {
    const briefs = await readCollection('historicalBriefs');
    const { category, q } = req.query;
    const filtered = briefs.filter((b) => {
      const catOk = !category || category === 'All' || b.category === category;
      const qOk =
        !q ||
        b.title.toLowerCase().includes(String(q).toLowerCase()) ||
        (b.commonFeatures || []).some((f) => f.toLowerCase().includes(String(q).toLowerCase()));
      return catOk && qOk;
    });
    res.json({ historicalBriefs: filtered });
  } catch (err) {
    next(err);
  }
}

export async function addHistoricalBrief(req, res, next) {
  try {
    const v = req.validated;
    const newBrief = {
      id: `hist-${Date.now()}`,
      category: sanitizeText(v.category, 80),
      title: sanitizeText(v.title, 140),
      techStack: {
        frontend: sanitizeText(v.frontend || 'React + Tailwind CSS', 120),
        backend: sanitizeText(v.backend || 'Node.js + Express', 120),
        database: sanitizeText(v.database || 'Persistent JSON Store', 120),
      },
      hosting: sanitizeText(v.hosting, 140),
      paymentGateway: sanitizeText(v.paymentGateway || 'Stripe Checkout', 120),
      pricingRange: sanitizeText(v.pricingRange, 80),
      timeline: sanitizeText(v.timeline, 80),
      authentication: sanitizeText(v.authentication || 'JWT + Email/Password', 120),
      commonFeatures: (v.commonFeatures || []).map((f) => sanitizeText(f, 80)).filter(Boolean),
      deliveryTerms: sanitizeText(v.deliveryTerms || 'Milestone review + 14-day warranty', 250),
      approved: true,
      approvedAt: new Date().toISOString().slice(0, 10),
      source: 'User Imported Historical Brief',
      addedByUserId: req.user.id,
    };

    await mutateCollection('historicalBriefs', (briefs) => [newBrief, ...briefs]);
    res.status(201).json({ historicalBrief: newBrief });
  } catch (err) {
    next(err);
  }
}

export async function getProjectRecommendations(req, res, next) {
  try {
    const projects = await readCollection('projects');
    const project = projects.find((p) => p.id === req.params.projectId);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    if (project.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden.' });

    const result = await getRecommendationsForProject(project);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

export async function handleRecommendationAction(req, res, next) {
  try {
    const { projectId, recId } = req.params;
    const { action, editedValue, title, reason } = req.validated;

    const updatedProject = await mutateCollection('projects', (projects) => {
      const idx = projects.findIndex((p) => p.id === projectId);
      if (idx === -1) return { data: projects, value: null };
      const project = projects[idx];
      if (project.userId !== req.user.id) {
        const err = new Error('Forbidden.');
        err.statusCode = 403;
        throw err;
      }

      const existingRecs = project.recommendations || [];
      const recIndex = existingRecs.findIndex((r) => r.id === recId);
      const nextRecEntry = {
        id: recId,
        decisionState: action === 'accept' || action === 'edit' ? 'accepted' : action,
        editedValue: editedValue ? sanitizeText(editedValue, 300) : null,
        updatedAt: new Date().toISOString(),
      };

      const nextRecommendations =
        recIndex >= 0
          ? existingRecs.map((r, i) => (i === recIndex ? { ...r, ...nextRecEntry } : r))
          : [...existingRecs, nextRecEntry];

      let nextQuestions = project.questions || [];
      let nextMissing = project.missingDecisions || [];

      if (action === 'accept' || action === 'edit') {
        // Store as ML-Assumed Default in project assumptions/missingDecisions — NEVER client-confirmed!
        const assumptionText = `${sanitizeText(title || recId, 120)}: ${sanitizeText(editedValue || 'ML-Assumed Default', 240)} [ML-Assumed Default]`;
        const existingAssumptions = project.livingBrief?.assumptions || [];
        const hasEntry = existingAssumptions.some((a) =>
          a.toLowerCase().startsWith(sanitizeText(title || recId, 120).toLowerCase())
        );
        const nextAssumptions = hasEntry
          ? existingAssumptions.map((a) =>
              a.toLowerCase().startsWith(sanitizeText(title || recId, 120).toLowerCase())
                ? assumptionText
                : a
            )
          : [assumptionText, ...existingAssumptions];

        // Also mark matching missingDecision as ml-assumed (purple) if applicable
        nextMissing = nextMissing.map((m) => {
          const matchKey = recId.replace('rec-', '');
          if (
            m.id.includes(matchKey) ||
            m.title.toLowerCase().includes(matchKey) ||
            (matchKey === 'authentication' && m.id.includes('auth'))
          ) {
            return {
              ...m,
              status: 'ml-assumed',
              mlDefault: sanitizeText(editedValue || m.mlDefault, 260),
              clientApproval: null,
            };
          }
          return m;
        });

        const nextProject = {
          ...project,
          recommendations: nextRecommendations,
          missingDecisions: nextMissing,
          livingBrief: {
            ...project.livingBrief,
            assumptions: nextAssumptions,
          },
          updatedAt: new Date().toISOString(),
        };
        nextProject.metrics = calculateMetrics(nextProject);
        const copy = [...projects];
        copy[idx] = nextProject;
        return { data: copy, value: nextProject };
      }

      if (action === 'request_approval') {
        const cleanTitle = sanitizeText(title || recId, 120);
        const cleanVal = sanitizeText(editedValue || 'Recommended default', 200);
        const newQ = {
          id: `q-ml-${Date.now()}`,
          linkedId: recId,
          linkedType: 'ml-approval',
          topic: `Approve Assumption: ${cleanTitle}`,
          question: `To save time, we suggest "${cleanVal}" for ${cleanTitle}. Do you approve this?`,
          options: [`Approve: ${cleanVal}`, 'Prefer another option', 'Discuss on call'],
          status: 'pending',
          response: '',
          conversationalMessage: `Hi ${project.clientName}! For *${cleanTitle}*, can we proceed with "${cleanVal}"? Reply Yes or share your preference.`,
          formalEmail: `Subject: Approval Request (${cleanTitle}) — ${project.projectName}\n\nHello ${project.clientName},\nWe recommend "${cleanVal}" for ${cleanTitle}. Please reply to confirm or provide an alternative.`,
        };
        nextQuestions = [newQ, ...nextQuestions];
      }

      const nextProject = {
        ...project,
        recommendations: nextRecommendations,
        questions: nextQuestions,
        updatedAt: new Date().toISOString(),
      };
      nextProject.metrics = calculateMetrics(nextProject);
      const copy = [...projects];
      copy[idx] = nextProject;
      return { data: copy, value: nextProject };
    });

    if (!updatedProject) return res.status(404).json({ error: 'Project not found.' });

    await mutateCollection('auditLogs', (logs) => [
      {
        id: `log-${Date.now()}`,
        userId: req.user.id,
        projectId: updatedProject.id,
        project: updatedProject.projectName,
        user: req.user.name,
        reason: sanitizeText(reason || 'ML Fallback Recommendation review', 240),
        action: `ML recommendation "${recId}" marked as ${action}.`,
        badge: action === 'accept' || action === 'edit' ? 'ML-Assumed' : 'ML Review',
        time: 'Just now',
        createdAt: new Date().toISOString(),
      },
      ...logs.slice(0, 199),
    ]);

    const refreshed = await getRecommendationsForProject(updatedProject);
    return res.json({ project: updatedProject, ...refreshed });
  } catch (err) {
    return next(err);
  }
}

export async function updateClientDeadline(req, res, next) {
  try {
    const { projectId } = req.params;
    const { clientResponseDeadline } = req.validated;

    const updated = await mutateCollection('projects', (projects) => {
      const idx = projects.findIndex((p) => p.id === projectId);
      if (idx === -1) return { data: projects, value: null };
      if (projects[idx].userId !== req.user.id) {
        const err = new Error('Forbidden.');
        err.statusCode = 403;
        throw err;
      }
      const next = {
        ...projects[idx],
        clientResponseDeadline: sanitizeText(clientResponseDeadline, 40),
        updatedAt: new Date().toISOString(),
      };
      const copy = [...projects];
      copy[idx] = next;
      return { data: copy, value: next };
    });

    if (!updated) return res.status(404).json({ error: 'Project not found.' });
    return res.json({ project: updated });
  } catch (err) {
    return next(err);
  }
}
