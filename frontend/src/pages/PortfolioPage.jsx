import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileText,
  GitBranch,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  MessageCircleQuestion,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Tilt3D from '../components/Tilt3D.jsx';
import { resolveAssetUrl } from '../data/staticPortfolio.js';

const PROJECT_FILTERS = [
  { id: 'all', label: 'All Projects' },
  { id: 'dotnet', label: '.NET & Angular' },
  { id: 'fullstack', label: 'TypeScript & Full-Stack' },
  { id: 'ai', label: 'AI & Data' },
];

function matchesFilter(project, filterId) {
  if (filterId === 'all') return true;
  const stackText = `${project.title} ${project.summary} ${(project.tech_stack || []).join(' ')}`.toLowerCase();
  if (filterId === 'dotnet') {
    return /asp\.net|c#|\.net|signalr|angular|entity framework/.test(stackText);
  }
  if (filterId === 'fullstack') {
    return /typescript|next\.js|node\.js|react|redis|prisma|express/.test(stackText);
  }
  if (filterId === 'ai') {
    return /python|scikit-learn|anomaly|ai|speech|streamlit|pandas/.test(stackText);
  }
  return true;
}

function socialIcon(label = '') {
  const lower = label.toLowerCase();
  if (lower.includes('github')) return <Github size={14} />;
  if (lower.includes('linkedin')) return <Linkedin size={14} />;
  return null;
}

export default function PortfolioPage({ portfolio, githubStats, onOpenPopup, onAskProject }) {
  const { profile, projects = [], experiences = [], skills = [], publicQuestions = [] } = portfolio;
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredProjects = useMemo(
    () => projects.filter((p) => matchesFilter(p, activeFilter)),
    [projects, activeFilter]
  );

  if (!profile) return null;

  const groupedSkills = skills.reduce((acc, sk) => {
    acc[sk.category] = acc[sk.category] || [];
    acc[sk.category].push(sk);
    return acc;
  }, {});

  const linkedInUrl =
    profile.social_links?.find((s) => /linkedin/i.test(s.label))?.url ||
    'https://www.linkedin.com/in/divy-rakshit-37111b289/';
  const githubUrl =
    profile.social_links?.find((s) => /github/i.test(s.label))?.url ||
    'https://github.com/divyrakshit';
  const publicRepoCount = githubStats?.publicRepos ?? profile.shipped_projects;

  return (
    <main className="portfolio-main">
      {/* Hero */}
      <section className="hero-section">
        <div className="hero-3d-orbs" aria-hidden="true">
          <div className="orb-ring orb-ring-1" />
          <div className="orb-ring orb-ring-2" />
          <div className="orb-sphere" />
        </div>
        <div className="container hero-grid">
          <div className="hero-copy">
            {profile.is_available && (
              <div className="hero-pill">
                <span className="pulse-dot" /> {profile.availability_text}
              </div>
            )}
            <h1>
              {profile.full_name}
              <span className="gradient-sub">{profile.headline}</span>
            </h1>
            <p className="hero-tagline">{profile.tagline}</p>
            <p className="hero-bio">{profile.bio}</p>

            <div className="hero-actions">
              <button type="button" className="btn-primary btn-lg" onClick={() => onOpenPopup()}>
                <MessageCircleQuestion size={18} /> Open Profile &amp; Ask a Question
              </button>
              {profile.resume_url && (
                <a
                  href={resolveAssetUrl(profile.resume_url)}
                  download="Divy_Rakshit_Chaudhary_Resume.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary btn-lg"
                >
                  <FileText size={17} /> Download Resume
                </a>
              )}
            </div>

            <div className="hero-meta">
              {profile.location && (
                <span>
                  <MapPin size={14} /> {profile.location}
                </span>
              )}
              {profile.email && (
                <a href={`mailto:${profile.email}`}>
                  <Mail size={14} /> {profile.email}
                </a>
              )}
              {profile.social_links?.map((s, idx) => (
                <a key={idx} href={s.url} target="_blank" rel="noreferrer" className="hero-social-pill">
                  {socialIcon(s.label)}
                  {s.label} <ArrowUpRight size={13} />
                </a>
              ))}
            </div>
          </div>

          <Tilt3D className="hero-spotlight-card" maxTilt={8} scale={1.02} onClick={() => onOpenPopup()}>
            {profile.avatar_url && (
              <div className="hero-portrait-row depth-2">
                <img
                  src={resolveAssetUrl(profile.avatar_url)}
                  alt={profile.full_name}
                  className="hero-portrait-img"
                />
                <div className="hero-portrait-meta">
                  <strong>{profile.full_name}</strong>
                  <span>{profile.headline}</span>
                </div>
              </div>
            )}
            <div className="spotlight-header depth-1">
              <Sparkles size={16} className="accent-icon" />
              <span>Interactive Profile &amp; Q&amp;A Popup</span>
            </div>
            <p className="spotlight-desc">
              Launch the split-screen studio to browse my profile on the left while asking
              questions in real time on the right.
            </p>
            <div className="spotlight-preview depth-2">
              <div className="preview-half">
                <span className="preview-label">Half 1 · Profile</span>
                <strong>{profile.full_name}</strong>
                <small>
                  {profile.years_experience.toLowerCase().includes('yr')
                    ? `${profile.years_experience} exp`
                    : `${profile.years_experience} yrs exp`}{' '}
                  · {publicRepoCount} GitHub repos
                </small>
              </div>
              <div className="preview-half">
                <span className="preview-label">Half 2 · Q&amp;A</span>
                <strong>&ldquo;{profile.starter_prompts?.[0] || 'What is your stack?'}&rdquo;</strong>
                <small>Instant grounded answers</small>
              </div>
            </div>
            <div className="spotlight-cta depth-1">
              Try Interactive Popup <kbd>Ctrl+K</kbd>
            </div>
          </Tilt3D>
        </div>
      </section>

      {/* Verified Proof Strip */}
      <section className="proof-strip-section">
        <div className="container">
          <div className="proof-strip">
            <a href={githubUrl} target="_blank" rel="noreferrer" className="proof-metric-card">
              <div className="proof-metric-top">
                <Github size={16} className="accent-icon" />
                <span>GitHub</span>
              </div>
              <strong>{publicRepoCount} Public Repos</strong>
              <small>C#, TypeScript, Angular, Python, Java</small>
            </a>
            <div className="proof-metric-card">
              <div className="proof-metric-top">
                <ShieldCheck size={16} className="accent-icon" />
                <span>Code Quality</span>
              </div>
              <strong>36/36 Tests · 96%+</strong>
              <small>Auth.API ASP.NET Core 10 coverage</small>
            </div>
            <div className="proof-metric-card">
              <div className="proof-metric-top">
                <Code2 size={16} className="accent-icon" />
                <span>Problem Solving</span>
              </div>
              <strong>300+ Day Streak</strong>
              <small>LeetCode · 5-Star Java (HackerRank)</small>
            </div>
            <a href={linkedInUrl} target="_blank" rel="noreferrer" className="proof-metric-card">
              <div className="proof-metric-top">
                <Award size={16} className="accent-icon" />
                <span>Open Source &amp; Impact</span>
              </div>
              <strong>GSSoC &apos;24 · HCLTech</strong>
              <small>5,000+ resumes analyzed @ Veridia.io</small>
            </a>
          </div>
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="section-block">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Selected Work</span>
              <h2>Projects &amp; Case Studies</h2>
            </div>
            <p>Filter by stack or click &ldquo;Ask about project&rdquo; to inspect architecture in the Q&amp;A studio.</p>
          </div>

          <div className="project-filters" role="tablist" aria-label="Filter projects by technology">
            {PROJECT_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === f.id}
                className={`filter-pill ${activeFilter === f.id ? 'active' : ''}`}
                onClick={() => setActiveFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="projects-grid">
            {filteredProjects.map((proj) => {
              const hasLiveDemo = Boolean(proj.live_url && proj.live_url !== proj.repo_url);
              return (
                <Tilt3D
                  key={proj.id}
                  className="project-card"
                  maxTilt={6}
                  scale={1.015}
                  style={{ '--card-accent': proj.accent_color || '#6366f1' }}
                >
                  <div className="project-card-top">
                    <span className="project-dot" />
                    <div className="project-badges">
                      {hasLiveDemo && (
                        <a
                          href={proj.live_url}
                          target="_blank"
                          rel="noreferrer"
                          className="badge-live"
                        >
                          <span className="pulse-dot" /> Live App
                        </a>
                      )}
                      {proj.featured && <span className="badge-soft">Featured</span>}
                    </div>
                  </div>
                  <h3 className="depth-1">{proj.title}</h3>
                  <p className="project-summary">{proj.summary}</p>
                  {proj.highlights?.length > 0 && (
                    <ul className="mini-list">
                      {proj.highlights.slice(0, 2).map((h, idx) => (
                        <li key={idx}>{h}</li>
                      ))}
                    </ul>
                  )}
                  <div className="chip-wrap">
                    {proj.tech_stack.map((tech, idx) => (
                      <span key={idx} className="tech-chip">
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="project-card-footer depth-1">
                    <button
                      type="button"
                      className="btn-ask-context"
                      onClick={() => onAskProject(proj)}
                    >
                      <MessageCircleQuestion size={14} /> Ask about project
                    </button>
                    <div className="external-icons">
                      {proj.repo_url && (
                        <a
                          href={proj.repo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="repo-link-btn"
                          title="View Source on GitHub"
                        >
                          <Github size={15} /> Code
                        </a>
                      )}
                      {hasLiveDemo && (
                        <a
                          href={proj.live_url}
                          target="_blank"
                          rel="noreferrer"
                          className="repo-link-btn"
                          title="Open Live App"
                        >
                          <ExternalLink size={15} /> Demo
                        </a>
                      )}
                    </div>
                  </div>
                </Tilt3D>
              );
            })}
          </div>
        </div>
      </section>

      {/* Verified GitHub & LinkedIn Showcase */}
      <section id="proof" className="section-block section-alt">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Live Code &amp; Credentials</span>
              <h2>GitHub Repositories &amp; LinkedIn Profile</h2>
            </div>
            <p>Verified engineering footprint across .NET, TypeScript, Angular, and AI/ML.</p>
          </div>

          <div className="proof-grid">
            <div className="proof-panel">
              <div className="proof-panel-head">
                <div className="proof-panel-title">
                  <Github size={18} className="accent-icon" />
                  <div>
                    <h3>@{githubStats?.username || 'divyrakshit'}</h3>
                    <span>{publicRepoCount} public repositories on GitHub</span>
                  </div>
                </div>
                <a href={githubUrl} target="_blank" rel="noreferrer" className="btn-secondary btn-sm">
                  View GitHub <ArrowUpRight size={14} />
                </a>
              </div>

              {githubStats?.languages?.length > 0 && (
                <div className="lang-bar">
                  {githubStats.languages.map((lang) => (
                    <span key={lang.name} className="lang-pill">
                      <GitBranch size={12} /> {lang.name} <strong>{lang.count}</strong>
                    </span>
                  ))}
                </div>
              )}

              <div className="gh-repo-list">
                {(githubStats?.recentRepos || []).slice(0, 5).map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="gh-repo-item"
                  >
                    <div className="gh-repo-head">
                      <strong>{repo.name}</strong>
                      <span className="tech-chip">{repo.language || 'Code'}</span>
                    </div>
                    <p>{repo.description}</p>
                  </a>
                ))}
              </div>
            </div>

            <div className="proof-panel credentials-panel">
              <div className="proof-panel-head">
                <div className="proof-panel-title">
                  <Linkedin size={18} className="accent-icon" />
                  <div>
                    <h3>LinkedIn &amp; Training</h3>
                    <span>{profile.headline}</span>
                  </div>
                </div>
                <a href={linkedInUrl} target="_blank" rel="noreferrer" className="btn-primary btn-sm">
                  Connect <ArrowUpRight size={14} />
                </a>
              </div>

              <div className="credential-block">
                <h4>
                  <CheckCircle2 size={15} className="accent-icon" /> HCL TalentStudio Completed Journeys
                </h4>
                <div className="chip-wrap">
                  {[
                    'DevOps Fundamentals',
                    'Docker Containers',
                    'Azure App Service Hosting',
                    'RAG (Embeddings & Vector Search)',
                    'Agentic AI Basics',
                    'AI Integration & Prompt Engineering',
                  ].map((cert) => (
                    <span key={cert} className="tech-chip">
                      {cert}
                    </span>
                  ))}
                </div>
              </div>

              <div className="credential-block">
                <h4>
                  <GraduationCap size={15} className="accent-icon" /> Education
                </h4>
                <p className="credential-title">B.Tech, Computer Science &amp; Engineering (2022–2026)</p>
                <p className="credential-sub">United College of Engineering &amp; Research, Prayagraj</p>
              </div>

              <div className="credential-block">
                <h4>
                  <Award size={15} className="accent-icon" /> Competitive &amp; Open-Source
                </h4>
                <ul className="mini-list">
                  <li>LeetCode 300+ day problem-solving streak</li>
                  <li>HackerRank 5-Star Java badge</li>
                  <li>GirlScript Summer of Code (GSSoC) 2024 Contributor</li>
                </ul>
              </div>

              <div className="credential-cta-row">
                <a href={linkedInUrl} target="_blank" rel="noreferrer" className="btn-secondary">
                  <Linkedin size={15} /> LinkedIn Profile
                </a>
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className="btn-secondary">
                    <Mail size={15} /> Email Divy
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Experience & Skills */}
      <section id="experience" className="section-block">
        <div className="container two-col-section">
          <div>
            <div className="section-head compact">
              <span className="eyebrow">Career</span>
              <h2>Experience</h2>
            </div>
            <div className="timeline">
              {experiences.map((exp) => (
                <article key={exp.id} className="timeline-item">
                  <div className="timeline-icon">
                    <Briefcase size={15} />
                  </div>
                  <div className="timeline-body">
                    <div className="timeline-head">
                      <h3>{exp.role}</h3>
                      <span className="badge-soft">{exp.period}</span>
                    </div>
                    <p className="timeline-company">
                      {exp.company} {exp.location ? `· ${exp.location}` : ''}
                    </p>
                    <p>{exp.description}</p>
                    {exp.achievements?.length > 0 && (
                      <ul className="mini-list">
                        {exp.achievements.map((ach, idx) => (
                          <li key={idx}>{ach}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div id="skills">
            <div className="section-head compact">
              <span className="eyebrow">Capabilities</span>
              <h2>Skills &amp; Stack</h2>
            </div>
            <div className="skills-groups">
              {Object.entries(groupedSkills).map(([category, items]) => (
                <Tilt3D key={category} className="skill-group-card" maxTilt={4} scale={1.01}>
                  <h4>
                    <Code2 size={15} /> {category}
                  </h4>
                  <div className="skill-list">
                    {items.map((item) => (
                      <div key={item.id} className="skill-row">
                        <span>{item.name}</span>
                        <span className="skill-level">{item.level}</span>
                      </div>
                    ))}
                  </div>
                </Tilt3D>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Public Q&A Highlights */}
      {publicQuestions.length > 0 && (
        <section id="qa" className="section-block section-alt">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Featured Conversations</span>
                <h2>Visitor Q&amp;A Highlights</h2>
              </div>
              <button type="button" className="btn-secondary" onClick={() => onOpenPopup()}>
                Ask Your Own Question →
              </button>
            </div>
            <div className="public-qa-grid">
              {publicQuestions.map((q) => (
                <article key={q.id} className="public-qa-card">
                  <span className="qa-asker">Asked by {q.visitor_name}</span>
                  <h4>&ldquo;{q.question}&rdquo;</h4>
                  <p>{q.owner_reply || q.ai_answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Floating CTA */}
      <button
        type="button"
        className="floating-qa-btn"
        onClick={() => onOpenPopup()}
        title="Open Profile & Q&A Popup (Ctrl+K)"
      >
        <MessageCircleQuestion size={19} />
        <span>Profile &amp; Ask Question</span>
      </button>
    </main>
  );
}
