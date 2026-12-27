import {
  STATIC_PORTFOLIO,
  fetchLiveGithubDirect,
} from '../data/staticPortfolio.js';
import { answerLocallyInBrowser } from '../utils/localAgent.js';

const SESSION_KEY = 'portfolio_qa_session_id';
const ADMIN_TOKEN_KEY = 'portfolio_admin_token';
const LOCAL_HISTORY_PREFIX = 'portfolio_qa_history_';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

let staticModeDetected = false;

export function isStaticHostingMode() {
  return staticModeDetected;
}

export function getOrCreateSessionId() {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = `sess_${crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)}`;
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function getAdminToken() {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (token) {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

function loadLocalHistory(sessionId) {
  try {
    const raw = localStorage.getItem(`${LOCAL_HISTORY_PREFIX}${sessionId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalHistory(sessionId, messages) {
  try {
    localStorage.setItem(`${LOCAL_HISTORY_PREFIX}${sessionId}`, JSON.stringify(messages.slice(-40)));
  } catch {
    // ignore storage quota errors
  }
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`Non-JSON response (${res.status})`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function adminHeaders() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  getHealth: async () => {
    try {
      const res = await request('/health');
      staticModeDetected = false;
      return res;
    } catch {
      staticModeDetected = true;
      return { status: 'ok', aiMode: 'local', staticHosting: true };
    }
  },
  getPortfolio: async () => {
    try {
      const res = await request('/portfolio');
      staticModeDetected = false;
      return res;
    } catch {
      staticModeDetected = true;
      return STATIC_PORTFOLIO;
    }
  },
  getGithubStats: async () => {
    try {
      return await request('/github');
    } catch {
      return fetchLiveGithubDirect();
    }
  },
  getHistory: async (sessionId) => {
    if (staticModeDetected) {
      return { messages: loadLocalHistory(sessionId) };
    }
    try {
      return await request(`/qa/history/${encodeURIComponent(sessionId)}`);
    } catch {
      return { messages: loadLocalHistory(sessionId) };
    }
  },
  askQuestion: async (payload) => {
    if (!staticModeDetected) {
      try {
        return await request('/qa/ask', { method: 'POST', body: JSON.stringify(payload) });
      } catch {
        // Fall through to browser agent when hosted statically (e.g., GitHub Pages)
      }
    }
    const history = loadLocalHistory(payload.sessionId);
    const result = answerLocallyInBrowser({
      question: payload.question,
      focusProjectId: payload.focusProjectId,
      history,
    });
    const updated = [
      ...history,
      { role: 'user', content: payload.question },
      {
        role: 'assistant',
        content: result.answer,
        citations: result.citations || [],
        sourceMode: result.sourceMode,
        suggestDirectMessage: result.suggestDirectMessage,
      },
    ];
    saveLocalHistory(payload.sessionId, updated);
    return result;
  },
  submitDirectQuestion: async (payload) => {
    if (!staticModeDetected) {
      try {
        return await request('/questions', { method: 'POST', body: JSON.stringify(payload) });
      } catch {
        // Fall through to mailto-assisted static response
      }
    }
    const subject = encodeURIComponent(`Portfolio Inquiry from ${payload.visitorName || 'Visitor'}`);
    const body = encodeURIComponent(
      `${payload.question}\n\nFrom: ${payload.visitorName || 'Visitor'}${payload.visitorEmail ? ` (${payload.visitorEmail})` : ''}`
    );
    window.open(`mailto:divyrakshit07@gmail.com?subject=${subject}&body=${body}`, '_blank');
    return {
      id: Date.now(),
      message: 'Opened your email client to send directly to divyrakshit07@gmail.com.',
    };
  },

  adminLogin: (password) =>
    request('/admin/login', { method: 'POST', body: JSON.stringify({ password }) }),
  adminGetPortfolio: () => request('/admin/portfolio', { headers: adminHeaders() }),
  adminUpdateProfile: (profile) =>
    request('/admin/profile', {
      method: 'PUT',
      headers: adminHeaders(),
      body: JSON.stringify(profile),
    }),
  adminCreateProject: (project) =>
    request('/admin/projects', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify(project),
    }),
  adminDeleteProject: (id) =>
    request(`/admin/projects/${id}`, { method: 'DELETE', headers: adminHeaders() }),
  adminCreateExperience: (exp) =>
    request('/admin/experiences', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify(exp),
    }),
  adminDeleteExperience: (id) =>
    request(`/admin/experiences/${id}`, { method: 'DELETE', headers: adminHeaders() }),
  adminCreateSkill: (skill) =>
    request('/admin/skills', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify(skill),
    }),
  adminDeleteSkill: (id) =>
    request(`/admin/skills/${id}`, { method: 'DELETE', headers: adminHeaders() }),
  adminCreateFaq: (faq) =>
    request('/admin/faqs', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify(faq),
    }),
  adminDeleteFaq: (id) =>
    request(`/admin/faqs/${id}`, { method: 'DELETE', headers: adminHeaders() }),
  adminGetQuestions: () => request('/admin/questions', { headers: adminHeaders() }),
  adminUpdateQuestion: (id, patch) =>
    request(`/admin/questions/${id}`, {
      method: 'PATCH',
      headers: adminHeaders(),
      body: JSON.stringify(patch),
    }),
  adminDeleteQuestion: (id) =>
    request(`/admin/questions/${id}`, { method: 'DELETE', headers: adminHeaders() }),
  adminExport: () => request('/admin/export', { headers: adminHeaders() }),
  adminImport: (bundle) =>
    request('/admin/import', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify(bundle),
    }),
};
