import { useEffect, useRef } from 'react';
import { resolveAssetUrl } from '../../data/staticPortfolio.js';
import {
  Briefcase,
  ExternalLink,
  FileText,
  FolderGit2,
  Github,
  MapPin,
  MessageSquarePlus,
  Sparkles,
  User,
} from 'lucide-react';

function initialsOf(name = 'AR') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export default function ProfileHalf({
  portfolio,
  activeTab,
  onChangeTab,
  highlightTarget,
  onAskAboutProject,
}) {
  const { profile, projects = [], experiences = [], skills = [] } = portfolio;
  const itemRefs = useRef({});

  useEffect(() => {
    if (!highlightTarget) return;
    const key = `${highlightTarget.type}-${highlightTarget.id}`;
    const el = itemRefs.current[key];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightTarget, activeTab]);

  if (!profile) return null;

  return (
    <div className="split-pane split-left">
      <div className="profile-banner">
        <div className="avatar-ring">
          {profile.avatar_url ? (
            <img src={resolveAssetUrl(profile.avatar_url)} alt={profile.full_name} className="avatar-img" />
          ) : (
            <span className="avatar-initials">{initialsOf(profile.full_name)}</span>
          )}
        </div>
        <div className="profile-identity">
          <div className="profile-name-row">
            <h3>{profile.full_name}</h3>
            {profile.is_available && (
              <span className="status-pill status-available">
                <span className="pulse-dot" /> Available
              </span>
            )}
          </div>
          <p className="profile-role">{profile.headline}</p>
          {profile.location && (
            <p className="profile-loc">
              <MapPin size={13} /> {profile.location}
            </p>
          )}
        </div>
      </div>

      <div className="pane-tabs" role="tablist" aria-label="Profile sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'overview'}
          className={`pane-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => onChangeTab('overview')}
        >
          <User size={14} /> Overview
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'projects'}
          className={`pane-tab ${activeTab === 'projects' ? 'active' : ''}`}
          onClick={() => onChangeTab('projects')}
        >
          <FolderGit2 size={14} /> Projects ({projects.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'experience'}
          className={`pane-tab ${activeTab === 'experience' ? 'active' : ''}`}
          onClick={() => onChangeTab('experience')}
        >
          <Briefcase size={14} /> Experience ({experiences.length})
        </button>
      </div>

      <div className="pane-scroll">
        {activeTab === 'overview' && (
          <div
            ref={(el) => {
              itemRefs.current['profile-1'] = el;
            }}
            className={`overview-stack ${
              highlightTarget?.type === 'profile' ? 'is-highlighted' : ''
            }`}
          >
            <div className="mini-stats">
              <div className="mini-stat">
                <strong>{profile.years_experience}</strong>
                <span>Experience</span>
              </div>
              <div className="mini-stat">
                <strong>{profile.shipped_projects}</strong>
                <span>Projects</span>
              </div>
              <div className="mini-stat">
                <strong>{skills.length}</strong>
                <span>Core Skills</span>
              </div>
            </div>

            <div className="info-card">
              <h4>About</h4>
              <p className="bio-copy">{profile.bio}</p>
              <p className="availability-note">
                <Sparkles size={14} /> {profile.availability_text}
              </p>
            </div>

            <div className="info-card">
              <h4>Top Skills</h4>
              <div className="chip-wrap">
                {skills.slice(0, 12).map((sk) => (
                  <span key={sk.id} className="tech-chip">
                    {sk.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="info-card">
              <h4>Links &amp; Resume</h4>
              <div className="links-row">
                {profile.social_links?.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="link-pill"
                  >
                    <ExternalLink size={13} /> {link.label}
                  </a>
                ))}
                {profile.resume_url && (
                  <a
                    href={resolveAssetUrl(profile.resume_url)}
                    download="Divy_Rakshit_Chaudhary_Resume.pdf"
                    target="_blank"
                    rel="noreferrer"
                    className="link-pill link-pill-accent"
                  >
                    <FileText size={13} /> Download Resume
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="cards-stack">
            {projects.map((proj) => {
              const isHighlighted =
                highlightTarget?.type === 'project' &&
                Number(highlightTarget.id) === proj.id;
              return (
                <article
                  key={proj.id}
                  ref={(el) => {
                    itemRefs.current[`project-${proj.id}`] = el;
                  }}
                  className={`modal-card ${isHighlighted ? 'is-highlighted' : ''}`}
                  style={{ '--card-accent': proj.accent_color || '#6366f1' }}
                >
                  <div className="modal-card-head">
                    <h5>{proj.title}</h5>
                    {proj.featured && <span className="badge-soft">Featured</span>}
                  </div>
                  <p className="modal-card-summary">{proj.summary}</p>
                  <div className="chip-wrap">
                    {proj.tech_stack.map((tech, idx) => (
                      <span key={idx} className="tech-chip">
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="modal-card-actions">
                    <button
                      type="button"
                      className="btn-ask-context"
                      onClick={() => onAskAboutProject(proj)}
                    >
                      <MessageSquarePlus size={14} /> Ask about this
                    </button>
                    <div className="external-icons">
                      {proj.repo_url && (
                        <a href={proj.repo_url} target="_blank" rel="noreferrer" title="Source Code">
                          <Github size={15} />
                        </a>
                      )}
                      {proj.live_url && proj.live_url !== proj.repo_url && (
                        <a href={proj.live_url} target="_blank" rel="noreferrer" title="Live Demo">
                          <ExternalLink size={15} />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {activeTab === 'experience' && (
          <div className="cards-stack">
            {experiences.map((exp) => {
              const isHighlighted =
                highlightTarget?.type === 'experience' &&
                Number(highlightTarget.id) === exp.id;
              return (
                <article
                  key={exp.id}
                  ref={(el) => {
                    itemRefs.current[`experience-${exp.id}`] = el;
                  }}
                  className={`modal-card ${isHighlighted ? 'is-highlighted' : ''}`}
                >
                  <div className="modal-card-head">
                    <div>
                      <h5>{exp.role}</h5>
                      <span className="exp-company">{exp.company}</span>
                    </div>
                    <span className="badge-soft">{exp.period}</span>
                  </div>
                  <p className="modal-card-summary">{exp.description}</p>
                  {exp.achievements?.length > 0 && (
                    <ul className="mini-list">
                      {exp.achievements.map((ach, idx) => (
                        <li key={idx}>{ach}</li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
