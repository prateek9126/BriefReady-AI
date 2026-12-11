const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const authApi = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
};

export const projectsApi = {
  list: () => request('/projects'),
  get: (id) => request(`/projects/${id}`),
  createAudit: (payload) =>
    request('/projects/audit', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
  manageRequirement: (projectId, reqId, payload) =>
    request(`/projects/${projectId}/requirements/${reqId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  resolveQuestion: (projectId, questionId, responseText) =>
    request(`/projects/${projectId}/questions/${questionId}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ responseText }),
    }),
  listBaselines: (projectId) => request(`/projects/${projectId}/baselines`),
  lockBaseline: (projectId, payload = {}) =>
    request(`/projects/${projectId}/baseline/lock`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  scopeDiff: (projectId, followUpMessage, baselineVersion) =>
    request(`/projects/${projectId}/scope-diff`, {
      method: 'POST',
      body: JSON.stringify({ followUpMessage, baselineVersion }),
    }),
  decideScopeChange: (projectId, changeId, payload) =>
    request(`/projects/${projectId}/scope-changes/${changeId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  listShareLinks: (projectId) => request(`/projects/${projectId}/share-links`),
  createShareLink: (projectId, expiresInHours = 72) =>
    request(`/projects/${projectId}/share-links`, {
      method: 'POST',
      body: JSON.stringify({ expiresInHours }),
    }),
  revokeShareLink: (projectId, tokenId) =>
    request(`/projects/${projectId}/share-links/${tokenId}`, { method: 'DELETE' }),
};

export const clientReviewApi = {
  get: (token) => request(`/client-review/${token}`),
  respond: (token, payload) =>
    request(`/client-review/${token}/respond`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const mlApi = {
  historicalBriefs: (params = '') => request(`/ml/historical-briefs${params}`),
  addHistoricalBrief: (payload) =>
    request('/ml/historical-briefs', { method: 'POST', body: JSON.stringify(payload) }),
  recommendations: (projectId) => request(`/ml/recommendations/${projectId}`),
  recommendationAction: (projectId, recId, payload) =>
    request(`/ml/recommendations/${projectId}/${recId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  setDeadline: (projectId, clientResponseDeadline) =>
    request(`/ml/deadline/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify({ clientResponseDeadline }),
    }),
};

export const reviewsApi = {
  list: () => request('/reviews'),
  submit: (payload) => request('/reviews', { method: 'POST', body: JSON.stringify(payload) }),
};

export const analyticsApi = {
  summary: () => request('/analytics/summary'),
};
