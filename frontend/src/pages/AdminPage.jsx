import { useEffect, useState } from 'react';
import {
  Check,
  Download,
  Inbox,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { api, getAdminToken, setAdminToken } from '../api/client.js';

export default function AdminPage({ onPortfolioChanged }) {
  const [token, setToken] = useState(getAdminToken);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState('profile');
  const [data, setData] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});

  const [newProject, setNewProject] = useState({
    title: '',
    summary: '',
    description: '',
    tech_stack: '',
    highlights: '',
    live_url: '',
    repo_url: '',
    featured: true,
  });
  const [newExp, setNewExp] = useState({
    company: '',
    role: '',
    period: '',
    location: '',
    description: '',
    achievements: '',
  });
  const [newSkill, setNewSkill] = useState({ name: '', category: 'Frontend', level: 'Advanced' });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', tags: '' });

  async function loadAdminData() {
    try {
      const [bundle, qRes] = await Promise.all([api.adminGetPortfolio(), api.adminGetQuestions()]);
      setData(bundle);
      setQuestions(qRes.questions || []);
      const drafts = {};
      for (const q of qRes.questions || []) {
        drafts[q.id] = q.owner_reply || '';
      }
      setReplyDrafts(drafts);
    } catch (err) {
      if (err.message.toLowerCase().includes('unauthorized')) {
        setAdminToken('');
        setToken('');
      }
    }
  }

  useEffect(() => {
    if (token) loadAdminData();
  }, [token]);

  function notify(msg) {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 2500);
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await api.adminLogin(password);
      setAdminToken(res.token);
      setToken(res.token);
      setPassword('');
    } catch (err) {
      setAuthError(err.message);
    }
  }

  function handleLogout() {
    setAdminToken('');
    setToken('');
    setData(null);
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    await api.adminUpdateProfile(data.profile);
    await onPortfolioChanged();
    notify('Profile updated!');
  }

  async function handleAddProject(e) {
    e.preventDefault();
    await api.adminCreateProject({
      ...newProject,
      tech_stack: newProject.tech_stack.split(',').map((s) => s.trim()).filter(Boolean),
      highlights: newProject.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
    });
    setNewProject({
      title: '',
      summary: '',
      description: '',
      tech_stack: '',
      highlights: '',
      live_url: '',
      repo_url: '',
      featured: true,
    });
    await loadAdminData();
    await onPortfolioChanged();
    notify('Project added!');
  }

  async function handleAddExperience(e) {
    e.preventDefault();
    await api.adminCreateExperience({
      ...newExp,
      achievements: newExp.achievements.split('\n').map((s) => s.trim()).filter(Boolean),
    });
    setNewExp({ company: '', role: '', period: '', location: '', description: '', achievements: '' });
    await loadAdminData();
    await onPortfolioChanged();
    notify('Experience added!');
  }

  async function handleAddSkill(e) {
    e.preventDefault();
    await api.adminCreateSkill(newSkill);
    setNewSkill({ name: '', category: 'Frontend', level: 'Advanced' });
    await loadAdminData();
    await onPortfolioChanged();
    notify('Skill added!');
  }

  async function handleAddFaq(e) {
    e.preventDefault();
    await api.adminCreateFaq({
      ...newFaq,
      tags: newFaq.tags.split(',').map((s) => s.trim()).filter(Boolean),
    });
    setNewFaq({ question: '', answer: '', tags: '' });
    await loadAdminData();
    notify('FAQ added!');
  }

  async function handleSaveReply(q) {
    await api.adminUpdateQuestion(q.id, {
      owner_reply: replyDrafts[q.id] ?? '',
    });
    await loadAdminData();
    await onPortfolioChanged();
    notify('Reply saved!');
  }

  async function handleTogglePublic(q) {
    await api.adminUpdateQuestion(q.id, { is_public: !q.is_public });
    await loadAdminData();
    await onPortfolioChanged();
  }

  async function handleExportJson() {
    const exported = await api.adminExport();
    const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!token) {
    return (
      <main className="admin-login-wrap">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <div className="login-icon">
            <Lock size={22} />
          </div>
          <h2>Portfolio Admin Console</h2>
          <p>Sign in to customize your profile, projects, FAQs, and visitor Q&amp;A inbox.</p>
          <input
            type="password"
            placeholder="Admin password (default: admin123)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {authError && <div className="form-banner error">{authError}</div>}
          <button type="submit" className="btn-primary">
            Sign In
          </button>
        </form>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="container admin-loading">
        <p>Loading admin workspace...</p>
      </main>
    );
  }

  return (
    <main className="container admin-shell">
      <div className="admin-header">
        <div>
          <span className="eyebrow">Content &amp; Inbox Manager</span>
          <h1>Admin Studio</h1>
        </div>
        <div className="admin-header-actions">
          {statusMsg && (
            <span className="save-toast">
              <Check size={14} /> {statusMsg}
            </span>
          )}
          <button type="button" className="btn-secondary" onClick={handleExportJson}>
            <Download size={14} /> Export JSON
          </button>
          <button type="button" className="btn-secondary" onClick={loadAdminData}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button type="button" className="btn-secondary" onClick={handleLogout}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <div className="admin-tabs">
        {['profile', 'projects', 'experience', 'skills', 'faqs', 'inbox'].map((t) => (
          <button
            key={t}
            type="button"
            className={`pane-tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t === 'inbox' ? (
              <>
                <Inbox size={14} /> Visitor Inbox ({questions.length})
              </>
            ) : (
              t.charAt(0).toUpperCase() + t.slice(1)
            )}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form className="admin-panel" onSubmit={handleSaveProfile}>
          <div className="admin-form-grid">
            <label>
              Full Name
              <input
                value={data.profile.full_name}
                onChange={(e) =>
                  setData({ ...data, profile: { ...data.profile, full_name: e.target.value } })
                }
              />
            </label>
            <label>
              Headline / Role
              <input
                value={data.profile.headline}
                onChange={(e) =>
                  setData({ ...data, profile: { ...data.profile, headline: e.target.value } })
                }
              />
            </label>
            <label className="full-span">
              Tagline
              <input
                value={data.profile.tagline}
                onChange={(e) =>
                  setData({ ...data, profile: { ...data.profile, tagline: e.target.value } })
                }
              />
            </label>
            <label className="full-span">
              Bio
              <textarea
                rows={4}
                value={data.profile.bio}
                onChange={(e) =>
                  setData({ ...data, profile: { ...data.profile, bio: e.target.value } })
                }
              />
            </label>
            <label>
              Location
              <input
                value={data.profile.location}
                onChange={(e) =>
                  setData({ ...data, profile: { ...data.profile, location: e.target.value } })
                }
              />
            </label>
            <label>
              Availability Text
              <input
                value={data.profile.availability_text}
                onChange={(e) =>
                  setData({
                    ...data,
                    profile: { ...data.profile, availability_text: e.target.value },
                  })
                }
              />
            </label>
            <label>
              Email
              <input
                value={data.profile.email}
                onChange={(e) =>
                  setData({ ...data, profile: { ...data.profile, email: e.target.value } })
                }
              />
            </label>
            <label>
              Resume URL
              <input
                value={data.profile.resume_url}
                onChange={(e) =>
                  setData({ ...data, profile: { ...data.profile, resume_url: e.target.value } })
                }
              />
            </label>
            <label>
              Years Experience Stat
              <input
                value={data.profile.years_experience}
                onChange={(e) =>
                  setData({
                    ...data,
                    profile: { ...data.profile, years_experience: e.target.value },
                  })
                }
              />
            </label>
            <label>
              Shipped Projects Stat
              <input
                value={data.profile.shipped_projects}
                onChange={(e) =>
                  setData({
                    ...data,
                    profile: { ...data.profile, shipped_projects: e.target.value },
                  })
                }
              />
            </label>
            <label className="full-span">
              Starter Prompt Chips (one per line)
              <textarea
                rows={3}
                value={(data.profile.starter_prompts || []).join('\n')}
                onChange={(e) =>
                  setData({
                    ...data,
                    profile: {
                      ...data.profile,
                      starter_prompts: e.target.value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  })
                }
              />
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={data.profile.is_available}
                onChange={(e) =>
                  setData({
                    ...data,
                    profile: { ...data.profile, is_available: e.target.checked },
                  })
                }
              />
              Show &ldquo;Available&rdquo; badge
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={data.profile.popup_auto_open}
                onChange={(e) =>
                  setData({
                    ...data,
                    profile: { ...data.profile, popup_auto_open: e.target.checked },
                  })
                }
              />
              Auto-open split popup on first visit
            </label>
          </div>
          <div className="admin-footer-actions">
            <button type="submit" className="btn-primary">
              <Save size={15} /> Save Profile
            </button>
          </div>
        </form>
      )}

      {tab === 'projects' && (
        <div className="admin-split">
          <form className="admin-panel" onSubmit={handleAddProject}>
            <h3>Add Project</h3>
            <label>
              Title
              <input
                required
                value={newProject.title}
                onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              />
            </label>
            <label>
              One-line Summary
              <input
                required
                value={newProject.summary}
                onChange={(e) => setNewProject({ ...newProject, summary: e.target.value })}
              />
            </label>
            <label>
              Detailed Description
              <textarea
                rows={3}
                required
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              />
            </label>
            <label>
              Tech Stack (comma separated)
              <input
                placeholder="React, Node.js, SQLite"
                value={newProject.tech_stack}
                onChange={(e) => setNewProject({ ...newProject, tech_stack: e.target.value })}
              />
            </label>
            <label>
              Highlights (one per line)
              <textarea
                rows={2}
                value={newProject.highlights}
                onChange={(e) => setNewProject({ ...newProject, highlights: e.target.value })}
              />
            </label>
            <button type="submit" className="btn-primary">
              <Plus size={15} /> Add Project
            </button>
          </form>

          <div className="admin-list">
            {data.projects.map((p) => (
              <div key={p.id} className="admin-item-card">
                <div>
                  <strong>{p.title}</strong>
                  <p>{p.summary}</p>
                </div>
                <button
                  type="button"
                  className="btn-icon-danger"
                  onClick={async () => {
                    await api.adminDeleteProject(p.id);
                    await loadAdminData();
                    await onPortfolioChanged();
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'experience' && (
        <div className="admin-split">
          <form className="admin-panel" onSubmit={handleAddExperience}>
            <h3>Add Experience</h3>
            <label>
              Role
              <input
                required
                value={newExp.role}
                onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
              />
            </label>
            <label>
              Company
              <input
                required
                value={newExp.company}
                onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
              />
            </label>
            <label>
              Period
              <input
                required
                placeholder="2024 — Present"
                value={newExp.period}
                onChange={(e) => setNewExp({ ...newExp, period: e.target.value })}
              />
            </label>
            <label>
              Description
              <textarea
                rows={3}
                required
                value={newExp.description}
                onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
              />
            </label>
            <label>
              Achievements (one per line)
              <textarea
                rows={2}
                value={newExp.achievements}
                onChange={(e) => setNewExp({ ...newExp, achievements: e.target.value })}
              />
            </label>
            <button type="submit" className="btn-primary">
              <Plus size={15} /> Add Experience
            </button>
          </form>

          <div className="admin-list">
            {data.experiences.map((exp) => (
              <div key={exp.id} className="admin-item-card">
                <div>
                  <strong>
                    {exp.role} @ {exp.company}
                  </strong>
                  <p>{exp.period}</p>
                </div>
                <button
                  type="button"
                  className="btn-icon-danger"
                  onClick={async () => {
                    await api.adminDeleteExperience(exp.id);
                    await loadAdminData();
                    await onPortfolioChanged();
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'skills' && (
        <div className="admin-split">
          <form className="admin-panel" onSubmit={handleAddSkill}>
            <h3>Add Skill</h3>
            <label>
              Skill Name
              <input
                required
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
              />
            </label>
            <label>
              Category
              <input
                required
                value={newSkill.category}
                onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
              />
            </label>
            <label>
              Proficiency
              <select
                value={newSkill.level}
                onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
              >
                <option>Expert</option>
                <option>Advanced</option>
                <option>Intermediate</option>
              </select>
            </label>
            <button type="submit" className="btn-primary">
              <Plus size={15} /> Add Skill
            </button>
          </form>

          <div className="admin-list">
            {data.skills.map((s) => (
              <div key={s.id} className="admin-item-card">
                <div>
                  <strong>{s.name}</strong>
                  <p>
                    {s.category} · {s.level}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-icon-danger"
                  onClick={async () => {
                    await api.adminDeleteSkill(s.id);
                    await loadAdminData();
                    await onPortfolioChanged();
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'faqs' && (
        <div className="admin-split">
          <form className="admin-panel" onSubmit={handleAddFaq}>
            <h3>Add Curated FAQ (Improves Q&amp;A)</h3>
            <label>
              Question
              <input
                required
                value={newFaq.question}
                onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
              />
            </label>
            <label>
              Answer
              <textarea
                rows={3}
                required
                value={newFaq.answer}
                onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
              />
            </label>
            <label>
              Keywords / Tags (comma separated)
              <input
                placeholder="salary, remote, timezone"
                value={newFaq.tags}
                onChange={(e) => setNewFaq({ ...newFaq, tags: e.target.value })}
              />
            </label>
            <button type="submit" className="btn-primary">
              <Plus size={15} /> Add FAQ
            </button>
          </form>

          <div className="admin-list">
            {(data.faqs || []).map((f) => (
              <div key={f.id} className="admin-item-card">
                <div>
                  <strong>{f.question}</strong>
                  <p>{f.answer}</p>
                </div>
                <button
                  type="button"
                  className="btn-icon-danger"
                  onClick={async () => {
                    await api.adminDeleteFaq(f.id);
                    await loadAdminData();
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'inbox' && (
        <div className="inbox-list">
          {questions.length === 0 ? (
            <p className="empty-copy">No visitor questions logged yet.</p>
          ) : (
            questions.map((q) => (
              <article key={q.id} className="inbox-card">
                <div className="inbox-card-head">
                  <div>
                    <strong>{q.visitor_name}</strong>
                    {q.visitor_email && <span className="inbox-email"> · {q.visitor_email}</span>}
                    <span className={`status-tag status-${q.status}`}>{q.status}</span>
                  </div>
                  <div className="inbox-actions">
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={q.is_public}
                        onChange={() => handleTogglePublic(q)}
                      />
                      Show on Portfolio
                    </label>
                    <button
                      type="button"
                      className="btn-icon-danger"
                      onClick={async () => {
                        await api.adminDeleteQuestion(q.id);
                        await loadAdminData();
                        await onPortfolioChanged();
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <p className="inbox-question">&ldquo;{q.question}&rdquo;</p>
                {q.ai_answer && (
                  <p className="inbox-ai-answer">
                    <strong>Assistant reply:</strong> {q.ai_answer}
                  </p>
                )}
                <div className="inbox-reply-row">
                  <input
                    type="text"
                    placeholder="Write your personal reply..."
                    value={replyDrafts[q.id] ?? ''}
                    onChange={(e) =>
                      setReplyDrafts({ ...replyDrafts, [q.id]: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => handleSaveReply(q)}
                  >
                    Save Reply
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </main>
  );
}
