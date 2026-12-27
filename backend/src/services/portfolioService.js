import { db, parseJson } from '../db/connection.js';

export function getPortfolioBundle({ includeAllFaqs = false } = {}) {
  const rawProfile = db.prepare('SELECT * FROM profile WHERE id = 1').get();
  const profile = rawProfile
    ? {
        id: rawProfile.id,
        full_name: rawProfile.full_name,
        headline: rawProfile.headline,
        tagline: rawProfile.tagline,
        bio: rawProfile.bio,
        location: rawProfile.location,
        availability_text: rawProfile.availability_text,
        is_available: Boolean(rawProfile.is_available),
        years_experience: rawProfile.years_experience,
        shipped_projects: rawProfile.shipped_projects,
        avatar_url: rawProfile.avatar_url,
        resume_url: rawProfile.resume_url,
        email: rawProfile.email,
        social_links: parseJson(rawProfile.social_links_json, []),
        starter_prompts: parseJson(rawProfile.starter_prompts_json, []),
        popup_auto_open: Boolean(rawProfile.popup_auto_open),
        updated_at: rawProfile.updated_at
      }
    : null;

  const projects = db
    .prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC')
    .all()
    .map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      summary: row.summary,
      description: row.description,
      tech_stack: parseJson(row.tech_stack_json, []),
      highlights: parseJson(row.highlights_json, []),
      live_url: row.live_url,
      repo_url: row.repo_url,
      accent_color: row.accent_color,
      featured: Boolean(row.featured),
      sort_order: row.sort_order
    }));

  const experiences = db
    .prepare('SELECT * FROM experiences ORDER BY sort_order ASC, id ASC')
    .all()
    .map((row) => ({
      id: row.id,
      company: row.company,
      role: row.role,
      period: row.period,
      location: row.location,
      description: row.description,
      achievements: parseJson(row.achievements_json, []),
      sort_order: row.sort_order
    }));

  const skills = db
    .prepare('SELECT * FROM skills ORDER BY sort_order ASC, id ASC')
    .all();

  const faqs = db
    .prepare('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC')
    .all()
    .map((row) => ({
      id: row.id,
      question: row.question,
      answer: row.answer,
      tags: parseJson(row.tags_json, []),
      sort_order: row.sort_order
    }));

  const publicQuestions = db
    .prepare(
      `SELECT id, visitor_name, question, ai_answer, owner_reply, status, created_at
       FROM visitor_questions
       WHERE is_public = 1
       ORDER BY id DESC
       LIMIT 12`
    )
    .all();

  return {
    profile,
    projects,
    experiences,
    skills,
    ...(includeAllFaqs ? { faqs } : {}),
    publicQuestions
  };
}

export function replacePortfolioBundle(payload) {
  const { profile, projects = [], experiences = [], skills = [], faqs = [] } = payload;

  db.exec('BEGIN');
  try {
    db.prepare(`
      UPDATE profile SET
        full_name = ?, headline = ?, tagline = ?, bio = ?, location = ?,
        availability_text = ?, is_available = ?, years_experience = ?,
        shipped_projects = ?, avatar_url = ?, resume_url = ?, email = ?,
        social_links_json = ?, starter_prompts_json = ?, popup_auto_open = ?,
        updated_at = datetime('now')
      WHERE id = 1
    `).run(
      profile.full_name,
      profile.headline,
      profile.tagline,
      profile.bio,
      profile.location,
      profile.availability_text,
      profile.is_available ? 1 : 0,
      profile.years_experience || '5+',
      profile.shipped_projects || '10+',
      profile.avatar_url || '',
      profile.resume_url || '',
      profile.email || '',
      JSON.stringify(profile.social_links || []),
      JSON.stringify(profile.starter_prompts || []),
      profile.popup_auto_open ? 1 : 0
    );

    db.exec('DELETE FROM projects; DELETE FROM experiences; DELETE FROM skills; DELETE FROM faqs;');

    const insProj = db.prepare(`
      INSERT INTO projects (title, slug, summary, description, tech_stack_json, highlights_json, live_url, repo_url, accent_color, featured, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    projects.forEach((p, idx) => {
      const slug = p.slug || p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `project-${idx + 1}`;
      insProj.run(
        p.title,
        slug,
        p.summary,
        p.description,
        JSON.stringify(p.tech_stack || []),
        JSON.stringify(p.highlights || []),
        p.live_url || '',
        p.repo_url || '',
        p.accent_color || '#6366f1',
        p.featured ? 1 : 0,
        p.sort_order ?? idx + 1
      );
    });

    const insExp = db.prepare(`
      INSERT INTO experiences (company, role, period, location, description, achievements_json, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    experiences.forEach((e, idx) => {
      insExp.run(
        e.company,
        e.role,
        e.period,
        e.location || '',
        e.description,
        JSON.stringify(e.achievements || []),
        e.sort_order ?? idx + 1
      );
    });

    const insSkill = db.prepare(`
      INSERT INTO skills (name, category, level, sort_order)
      VALUES (?, ?, ?, ?)
    `);
    skills.forEach((s, idx) => {
      insSkill.run(s.name, s.category, s.level || 'Advanced', s.sort_order ?? idx + 1);
    });

    const insFaq = db.prepare(`
      INSERT INTO faqs (question, answer, tags_json, sort_order)
      VALUES (?, ?, ?, ?)
    `);
    faqs.forEach((f, idx) => {
      insFaq.run(f.question, f.answer, JSON.stringify(f.tags || []), f.sort_order ?? idx + 1);
    });

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
