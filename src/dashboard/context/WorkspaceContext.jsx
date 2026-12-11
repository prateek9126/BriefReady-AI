import { useCallback, useEffect, useRef, useState } from 'react';
import { analyticsApi, authApi, mlApi, projectsApi } from '../../services/api';
import {
  analyzeClientMessage,
  DEMO_ACTIVITY_LOG,
  DEMO_AUDIT_HISTORY,
  SAMPLE_PROJECT_AUDIT,
} from '../utils/auditEngine';
import { WorkspaceContext } from './useWorkspace';

const UI_PREFS_KEY = 'briefready_ui_prefs_v1';

export function WorkspaceProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [activeAudit, setActiveAudit] = useState(SAMPLE_PROJECT_AUDIT);
  const [history, setHistory] = useState(DEMO_AUDIT_HISTORY);
  const [activityLog, setActivityLog] = useState(DEMO_ACTIVITY_LOG);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [mlRecommendations, setMlRecommendations] = useState([]);
  const [mlPayload, setMlPayload] = useState(null);
  const [toast, setToast] = useState('');

  const [uiPrefs, setUiPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem(UI_PREFS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { strictMode: true, mlFallback: true };
  });

  const autosaveTimerRef = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3400);
  }, []);

  const updateUiPrefs = (patch) => {
    setUiPrefs((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(UI_PREFS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const syncFromBackend = useCallback(async () => {
    try {
      const meRes = await authApi.me();
      setCurrentUser(meRes.user);

      const [projRes, analyticsRes] = await Promise.all([
        projectsApi.list(),
        analyticsApi.summary(),
      ]);

      const userProjects = projRes.projects || [];
      if (userProjects.length > 0) {
        setHistory(userProjects);
        setActiveAudit((prev) => userProjects.find((p) => p.id === prev?.id) || userProjects[0]);
      } else {
        setHistory([]);
      }
      if (analyticsRes.activityLogs) {
        setActivityLog(analyticsRes.activityLogs);
      }
      if (analyticsRes.stats) {
        setDashboardStats(analyticsRes.stats);
      }
      return meRes.user;
    } catch {
      setCurrentUser(null);
      return null;
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) {
        await syncFromBackend();
      }
    })();
    return () => {
      active = false;
    };
  }, [syncFromBackend]);

  useEffect(() => {
    if (!currentUser || !activeAudit?.id) return;
    mlApi
      .recommendations(activeAudit.id)
      .then((res) => {
        setMlPayload(res);
        setMlRecommendations(res.recommendations || []);
      })
      .catch(() => {
        setMlPayload(null);
        setMlRecommendations([]);
      });
  }, [currentUser, activeAudit?.id]);

  const logoutUser = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    setCurrentUser(null);
    setActiveAudit(SAMPLE_PROJECT_AUDIT);
    setHistory(DEMO_AUDIT_HISTORY);
    setActivityLog(DEMO_ACTIVITY_LOG);
    setDashboardStats(null);
    notify('Signed out cleanly.');
  };

  const updateProfile = async (payload) => {
    if (!currentUser) {
      notify('Sign in to save profile changes permanently.');
      return false;
    }
    try {
      const res = await authApi.updateProfile(payload);
      setCurrentUser(res.user);
      notify('Profile updated in JSON storage.');
      return true;
    } catch (err) {
      notify(err.message);
      return false;
    }
  };

  const createNewAudit = async (formPayload) => {
    if (currentUser) {
      try {
        const res = await projectsApi.createAudit(formPayload);
        const created = res.project;
        setActiveAudit(created);
        setHistory((prev) => [created, ...prev]);
        syncFromBackend();
        notify(`Saved & audited "${created.projectName}" to JSON storage.`);
        return created;
      } catch (err) {
        notify(err.message);
        throw err;
      }
    }

    const nextAudit = analyzeClientMessage(formPayload);
    setActiveAudit(nextAudit);
    setHistory((prev) => [nextAudit, ...prev]);
    notify(`Demo Audit complete for "${nextAudit.projectName}" (Sign in to save permanently).`);
    return nextAudit;
  };

  const deleteProjectById = async (projectId) => {
    if (currentUser) {
      try {
        await projectsApi.remove(projectId);
        const remaining = history.filter((p) => p.id !== projectId);
        setHistory(remaining);
        if (activeAudit?.id === projectId && remaining.length > 0) {
          setActiveAudit(remaining[0]);
        }
        syncFromBackend();
        notify('Project deleted from JSON storage.');
        return true;
      } catch (err) {
        notify(err.message);
        return false;
      }
    }
    const remaining = history.filter((p) => p.id !== projectId);
    setHistory(remaining);
    if (activeAudit?.id === projectId && remaining.length > 0) {
      setActiveAudit(remaining[0]);
    }
    notify('Removed demo project.');
    return true;
  };

  const updateActiveAuditLocal = (updater) => {
    setActiveAudit((prev) => {
      const updated = typeof updater === 'function' ? updater(prev) : updater;
      setHistory((hist) => hist.map((item) => (item.id === updated.id ? updated : item)));
      return updated;
    });
  };

  const resolveUnclearTerm = async (termId, { clarificationNote, clientQuote }) => {
    if (!clarificationNote?.trim()) {
      notify('Please record the client clarification before marking this resolved.');
      return false;
    }

    if (currentUser) {
      try {
        const res = await projectsApi.manageRequirement(activeAudit.id, termId, {
          group: 'unclear',
          mode: 'confirmed',
          approvalNote: clarificationNote.trim(),
          evidenceQuote: clientQuote?.trim() || '',
        });
        setActiveAudit(res.project);
        setHistory((hist) => hist.map((h) => (h.id === res.project.id ? res.project : h)));
        notify('Clarification saved to JSON storage.');
        return true;
      } catch (err) {
        notify(err.message);
        return false;
      }
    }

    updateActiveAuditLocal((prev) => ({
      ...prev,
      unclearTerms: prev.unclearTerms.map((term) =>
        term.id === termId
          ? {
              ...term,
              status: 'confirmed',
              clarificationNote: clarificationNote.trim(),
              clientQuote: clientQuote?.trim() || term.quotes?.[0] || '',
            }
          : term
      ),
      questions: prev.questions.map((q) =>
        q.linkedId === termId ? { ...q, status: 'resolved', response: clarificationNote.trim() } : q
      ),
    }));
    notify('Unclear term clarified with recorded client response.');
    return true;
  };

  const resolveMissingDecision = async (decisionId, { mode, evidenceQuote, approvalNote }) => {
    if (mode !== 'ml-assumed' && (!evidenceQuote?.trim() || !approvalNote?.trim())) {
      notify(
        'Cannot mark client-confirmed: both supporting client quote/evidence and recorded approval note are required.'
      );
      return false;
    }

    if (currentUser) {
      try {
        const res = await projectsApi.manageRequirement(activeAudit.id, decisionId, {
          group: 'missing',
          mode: mode === 'ml-assumed' ? 'ml-assumed' : 'confirmed',
          evidenceQuote: evidenceQuote?.trim(),
          approvalNote: approvalNote?.trim(),
        });
        setActiveAudit(res.project);
        setHistory((hist) => hist.map((h) => (h.id === res.project.id ? res.project : h)));
        notify(
          mode === 'ml-assumed'
            ? 'Tagged as ML-Assumed Default (purple) in JSON storage.'
            : 'Decision verified with recorded client evidence in JSON storage.'
        );
        return true;
      } catch (err) {
        notify(err.message);
        return false;
      }
    }

    if (mode === 'ml-assumed') {
      updateActiveAuditLocal((prev) => ({
        ...prev,
        missingDecisions: prev.missingDecisions.map((m) =>
          m.id === decisionId ? { ...m, status: 'ml-assumed', clientApproval: null } : m
        ),
      }));
      notify('Tagged as ML-Assumed Default (purple) — not client-confirmed.');
      return true;
    }

    updateActiveAuditLocal((prev) => ({
      ...prev,
      missingDecisions: prev.missingDecisions.map((m) =>
        m.id === decisionId
          ? {
              ...m,
              status: 'confirmed',
              clientApproval: {
                evidenceQuote: evidenceQuote.trim(),
                approvalNote: approvalNote.trim(),
                recordedAt: new Date().toISOString().slice(0, 10),
              },
            }
          : m
      ),
    }));
    notify('Decision verified with recorded client evidence and marked Confirmed.');
    return true;
  };

  const editRequirementItem = async (group, itemId, newText) => {
    if (!newText?.trim()) return;
    if (currentUser) {
      try {
        const res = await projectsApi.manageRequirement(activeAudit.id, itemId, {
          group,
          mode: 'edit',
          title: newText.trim(),
        });
        setActiveAudit(res.project);
        setHistory((hist) => hist.map((h) => (h.id === res.project.id ? res.project : h)));
        notify('Requirement updated in JSON storage.');
        return;
      } catch (err) {
        notify(err.message);
        return;
      }
    }

    updateActiveAuditLocal((prev) => {
      if (group === 'confirmed') {
        return {
          ...prev,
          confirmedFacts: prev.confirmedFacts.map((f) =>
            f.id === itemId ? { ...f, title: newText.trim() } : f
          ),
        };
      }
      if (group === 'unclear') {
        return {
          ...prev,
          unclearTerms: prev.unclearTerms.map((u) =>
            u.id === itemId ? { ...u, title: newText.trim() } : u
          ),
        };
      }
      return {
        ...prev,
        missingDecisions: prev.missingDecisions.map((m) =>
          m.id === itemId ? { ...m, title: newText.trim() } : m
        ),
      };
    });
    notify('Requirement updated.');
  };

  const resolveQuestionItem = async (questionId, responseText) => {
    if (!responseText?.trim()) {
      notify('Enter the client response before marking a question resolved.');
      return false;
    }

    if (currentUser) {
      try {
        const res = await projectsApi.resolveQuestion(activeAudit.id, questionId, responseText.trim());
        setActiveAudit(res.project);
        setHistory((hist) => hist.map((h) => (h.id === res.project.id ? res.project : h)));
        notify('Clarification response saved to JSON storage.');
        return true;
      } catch (err) {
        notify(err.message);
        return false;
      }
    }

    const qObj = activeAudit.questions.find((q) => q.id === questionId);
    updateActiveAuditLocal((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === questionId ? { ...q, status: 'resolved', response: responseText.trim() } : q
      ),
      unclearTerms:
        qObj?.linkedType === 'unclear'
          ? prev.unclearTerms.map((u) =>
              u.id === qObj.linkedId
                ? { ...u, status: 'confirmed', clarificationNote: responseText.trim() }
                : u
            )
          : prev.unclearTerms,
      missingDecisions:
        qObj?.linkedType === 'missing'
          ? prev.missingDecisions.map((m) =>
              m.id === qObj.linkedId
                ? {
                    ...m,
                    status: 'confirmed',
                    clientApproval: {
                      evidenceQuote: responseText.trim(),
                      approvalNote: 'Recorded via Question Queue response',
                      recordedAt: new Date().toISOString().slice(0, 10),
                    },
                  }
                : m
            )
          : prev.missingDecisions,
    }));
    notify('Question resolved and synced with Active Audit.');
    return true;
  };

  const toggleLockScope = async (options = {}) => {
    if (currentUser) {
      try {
        const res = await projectsApi.lockBaseline(activeAudit.id, options);
        setActiveAudit(res.project);
        setHistory((hist) => hist.map((h) => (h.id === res.project.id ? res.project : h)));
        syncFromBackend();
        notify(
          `Locked immutable ${res.baseline.version} (${res.baseline.approvalStatus}) in baselines.json.`
        );
        return res.baseline;
      } catch (err) {
        notify(err.message);
        return null;
      }
    }

    updateActiveAuditLocal((prev) => ({
      ...prev,
      locked: !prev.locked,
      livingBrief: {
        ...prev.livingBrief,
        draftStatus: !prev.locked ? 'Freelancer-Locked Draft · v1.0' : 'Draft · In Review',
        lastSaved: `Updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      },
    }));
    notify(activeAudit.locked ? 'Scope v1.0 unlocked.' : 'Scope v1.0 locked!');
    return null;
  };

  const updateLivingBrief = (patch) => {
    const nextBrief = {
      ...activeAudit.livingBrief,
      ...patch,
      lastSaved: `Autosaved at ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
    };

    updateActiveAuditLocal((prev) => ({
      ...prev,
      livingBrief: nextBrief,
    }));

    if (currentUser) {
      clearTimeout(autosaveTimerRef.current);
      const targetId = activeAudit.id;
      autosaveTimerRef.current = setTimeout(() => {
        projectsApi.update(targetId, { livingBrief: nextBrief }).catch(() => {});
      }, 450);
    }
  };

  const runScopeDiff = async (followUpMessage, baselineVersion) => {
    if (currentUser) {
      try {
        const res = await projectsApi.scopeDiff(activeAudit.id, followUpMessage, baselineVersion);
        syncFromBackend();
        notify(
          `Scope-Shield Diff saved (${res.scopeChange.changes?.length || 0} changes detected).`
        );
        return res.scopeChange;
      } catch (err) {
        notify(err.message);
      }
    }
    return null;
  };

  const applyRecommendationAction = async (recId, payload) => {
    if (!currentUser) {
      notify('Sign in with Demo Account to save ML planning assumptions.');
      return null;
    }
    try {
      const res = await mlApi.recommendationAction(activeAudit.id, recId, payload);
      if (res.project) {
        setActiveAudit(res.project);
        setHistory((hist) => hist.map((h) => (h.id === res.project.id ? res.project : h)));
      }
      setMlPayload(res);
      setMlRecommendations(res.recommendations || []);
      notify(`ML Recommendation updated (${payload.action}).`);
      return res;
    } catch (err) {
      notify(err.message);
      return null;
    }
  };

  const saveClientDeadline = async (deadline) => {
    if (!currentUser) {
      notify('Sign in to persist client response deadline.');
      return;
    }
    try {
      const res = await mlApi.setDeadline(activeAudit.id, deadline);
      setActiveAudit(res.project);
      notify(`Client response deadline set to ${deadline}.`);
    } catch (err) {
      notify(err.message);
    }
  };

  const loadAuditFromHistory = (auditId) => {
    const found = history.find((h) => h.id === auditId);
    if (found) {
      setActiveAudit(found);
      notify(`Loaded "${found.projectName}" into Active Audit.`);
    }
  };

  const exportBriefMarkdown = () => {
    const b = activeAudit.livingBrief;
    const md = [
      `# ${activeAudit.projectName} — BriefReady Living Brief (${activeAudit.version})`,
      `Client: ${activeAudit.clientName} | Source: ${activeAudit.source} | Status: ${b.draftStatus}`,
      '',
      '## Project Overview',
      b.overview,
      '',
      '## Confirmed Facts (Exact Quotes)',
      ...activeAudit.confirmedFacts.map((f) => `- **${f.title}**: "${f.quote}"`),
      '',
      '## Unclear Terms',
      ...activeAudit.unclearTerms.map(
        (u) => `- **${u.title}** [${u.status}]: ${u.clarificationNote || (u.quotes || []).join(', ')}`
      ),
      '',
      '## Missing Decisions',
      ...activeAudit.missingDecisions.map(
        (m) =>
          `- **${m.title}** [${m.status}]: ${
            m.clientApproval?.evidenceQuote || (m.status === 'ml-assumed' ? m.mlDefault : m.detail)
          }`
      ),
      '',
      '## Technical Stack & Timeline',
      `- Stack: ${b.technicalStack}`,
      `- Timeline: ${b.timeline}`,
      `- Budget: ${b.budget}`,
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeAudit.projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-brief.md`;
    link.click();
    URL.revokeObjectURL(url);
    notify('Exported Living Brief as Markdown.');
  };

  return (
    <WorkspaceContext.Provider
      value={{
        currentUser,
        authChecked,
        syncFromBackend,
        logoutUser,
        updateProfile,
        activeAudit,
        history,
        activityLog,
        dashboardStats,
        mlRecommendations,
        mlPayload,
        applyRecommendationAction,
        saveClientDeadline,
        uiPrefs,
        updateUiPrefs,
        toast,
        notify,
        createNewAudit,
        deleteProjectById,
        resolveUnclearTerm,
        resolveMissingDecision,
        editRequirementItem,
        resolveQuestionItem,
        toggleLockScope,
        updateLivingBrief,
        runScopeDiff,
        loadAuditFromHistory,
        exportBriefMarkdown,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
