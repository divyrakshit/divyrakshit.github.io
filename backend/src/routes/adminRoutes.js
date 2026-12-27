import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { getAdminPassword, requireAdmin, signAdminToken, timingSafeEqualStr } from '../middleware/auth.js';
import { getPortfolioBundle, replacePortfolioBundle } from '../services/portfolioService.js';

export const adminRoutes = Router();

adminRoutes.post('/login', (req, res) => {
  const password = String(req.body?.password || '');
  if (!timingSafeEqualStr(password, getAdminPassword())) {
    return res.status(401).json({ error: 'Invalid admin password' });
  }
  return res.json({ token: signAdminToken() });
});

adminRoutes.use(requireAdmin);

adminRoutes.get('/portfolio', (_req, res) => {
  res.json(getPortfolioBundle({ includeAllFaqs: true }));
});

const profileSchema = z.object({
  full_name: z.string().trim().min(1).max(120),
  headline: z.string().trim().min(1).max(160),
  tagline: z.string().trim().max(260).default(''),
  bio: z.string().trim().min(1).max(4000),
  location: z.string().trim().max(120).default(''),
  availability_text: z.string().trim().max(160).default(''),
  is_available: z.boolean().default(true),
  years_experience: z.string().trim().max(20).default('5+'),
  shipped_projects: z.string().trim().max(20).default('10+'),
  avatar_url: z.string().trim().max(500).default(''),
  resume_url: z.string().trim().max(500).default(''),
  email: z.string().trim().max(160).default(''),
  social_links: z
    .array(z.object({ label: z.string().trim().min(1), url: z.string().trim().min(1) }))
    .default([]),
  starter_prompts: z.array(z.string().trim().min(1)).default([]),
  popup_auto_open: z.boolean().default(false)
});

adminRoutes.put('/profile', (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid profile data', details: parsed.error.flatten() });
  }
  const p = parsed.data;
  db.prepare(`
    UPDATE profile SET
      full_name = ?, headline = ?, tagline = ?, bio = ?, location = ?,
      availability_text = ?, is_available = ?, years_experience = ?,
      shipped_projects = ?, avatar_url = ?, resume_url = ?, email = ?,
      social_links_json = ?, starter_prompts_json = ?, popup_auto_open = ?,
      updated_at = datetime('now')
    WHERE id = 1
  `).run(
    p.full_name,
    p.headline,
    p.tagline,
    p.bio,
    p.location,
    p.availability_text,
    p.is_available ? 1 : 0,
    p.years_experience,
    p.shipped_projects,
    p.avatar_url,
    p.resume_url,
    p.email,
    JSON.stringify(p.social_links),
    JSON.stringify(p.starter_prompts),
    p.popup_auto_open ? 1 : 0
  );
  return res.json(getPortfolioBundle({ includeAllFaqs: true }).profile);
});

const projectSchema = z.object({
  title: z.string().trim().min(1).max(140),
  slug: z.string().trim().max(160).optional(),
  summary: z.string().trim().min(1).max(400),
  description: z.string().trim().min(1).max(3000),
  tech_stack: z.array(z.string().trim().min(1)).default([]),
  highlights: z.array(z.string().trim().min(1)).default([]),
  live_url: z.string().trim().max(500).default(''),
  repo_url: z.string().trim().max(500).default(''),
  accent_color: z.string().trim().max(20).default('#6366f1'),
  featured: z.boolean().default(true),
  sort_order: z.number().int().default(0)
});

adminRoutes.post('/projects', (req, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid project payload', details: parsed.error.flatten() });
  }
  const d = parsed.data;
  const baseSlug = (d.slug || d.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'project';
  const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

  const info = db
    .prepare(
      `INSERT INTO projects (title, slug, summary, description, tech_stack_json, highlights_json, live_url, repo_url, accent_color, featured, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.title,
      slug,
      d.summary,
      d.description,
      JSON.stringify(d.tech_stack),
      JSON.stringify(d.highlights),
      d.live_url,
      d.repo_url,
      d.accent_color,
      d.featured ? 1 : 0,
      d.sort_order
    );

  return res.status(201).json({ id: Number(info.lastInsertRowid) });
});

adminRoutes.put('/projects/:id', (req, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid project payload', details: parsed.error.flatten() });
  }
  const d = parsed.data;
  const result = db
    .prepare(
      `UPDATE projects SET title = ?, summary = ?, description = ?, tech_stack_json = ?, highlights_json = ?, live_url = ?, repo_url = ?, accent_color = ?, featured = ?, sort_order = ?
       WHERE id = ?`
    )
    .run(
      d.title,
      d.summary,
      d.description,
      JSON.stringify(d.tech_stack),
      JSON.stringify(d.highlights),
      d.live_url,
      d.repo_url,
      d.accent_color,
      d.featured ? 1 : 0,
      d.sort_order,
      Number(req.params.id)
    );
  if (!result.changes) return res.status(404).json({ error: 'Project not found' });
  return res.json({ updated: true });
});

adminRoutes.delete('/projects/:id', (req, res) => {
  db.prepare('DELETE FROM projects WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

const experienceSchema = z.object({
  company: z.string().trim().min(1).max(120),
  role: z.string().trim().min(1).max(120),
  period: z.string().trim().min(1).max(80),
  location: z.string().trim().max(120).default(''),
  description: z.string().trim().min(1).max(2000),
  achievements: z.array(z.string().trim().min(1)).default([]),
  sort_order: z.number().int().default(0)
});

adminRoutes.post('/experiences', (req, res) => {
  const parsed = experienceSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid experience payload' });
  const d = parsed.data;
  const info = db
    .prepare(
      `INSERT INTO experiences (company, role, period, location, description, achievements_json, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(d.company, d.role, d.period, d.location, d.description, JSON.stringify(d.achievements), d.sort_order);
  return res.status(201).json({ id: Number(info.lastInsertRowid) });
});

adminRoutes.delete('/experiences/:id', (req, res) => {
  db.prepare('DELETE FROM experiences WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

const skillSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.string().trim().min(1).max(60),
  level: z.string().trim().max(40).default('Advanced'),
  sort_order: z.number().int().default(0)
});

adminRoutes.post('/skills', (req, res) => {
  const parsed = skillSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid skill payload' });
  const d = parsed.data;
  const info = db
    .prepare('INSERT INTO skills (name, category, level, sort_order) VALUES (?, ?, ?, ?)')
    .run(d.name, d.category, d.level, d.sort_order);
  return res.status(201).json({ id: Number(info.lastInsertRowid) });
});

adminRoutes.delete('/skills/:id', (req, res) => {
  db.prepare('DELETE FROM skills WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

const faqSchema = z.object({
  question: z.string().trim().min(3).max(300),
  answer: z.string().trim().min(3).max(2000),
  tags: z.array(z.string().trim().min(1)).default([]),
  sort_order: z.number().int().default(0)
});

adminRoutes.post('/faqs', (req, res) => {
  const parsed = faqSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid FAQ payload' });
  const d = parsed.data;
  const info = db
    .prepare('INSERT INTO faqs (question, answer, tags_json, sort_order) VALUES (?, ?, ?, ?)')
    .run(d.question, d.answer, JSON.stringify(d.tags), d.sort_order);
  return res.status(201).json({ id: Number(info.lastInsertRowid) });
});

adminRoutes.delete('/faqs/:id', (req, res) => {
  db.prepare('DELETE FROM faqs WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

adminRoutes.get('/questions', (_req, res) => {
  const questions = db
    .prepare('SELECT * FROM visitor_questions ORDER BY id DESC LIMIT 100')
    .all();
  res.json({
    questions: questions.map((q) => ({ ...q, is_public: Boolean(q.is_public) }))
  });
});

adminRoutes.patch('/questions/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM visitor_questions WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Question not found' });

  const ownerReply = req.body.owner_reply !== undefined ? String(req.body.owner_reply) : existing.owner_reply;
  const isPublic = req.body.is_public !== undefined ? (req.body.is_public ? 1 : 0) : existing.is_public;
  const status = req.body.status || (ownerReply.trim() ? 'replied_owner' : existing.status);

  db.prepare('UPDATE visitor_questions SET owner_reply = ?, is_public = ?, status = ? WHERE id = ?').run(
    ownerReply,
    isPublic,
    status,
    id
  );
  return res.json({ updated: true });
});

adminRoutes.delete('/questions/:id', (req, res) => {
  db.prepare('DELETE FROM visitor_questions WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

adminRoutes.get('/export', (_req, res) => {
  res.json(getPortfolioBundle({ includeAllFaqs: true }));
});

adminRoutes.post('/import', (req, res) => {
  if (!req.body?.profile?.full_name) {
    return res.status(400).json({ error: 'Invalid portfolio export JSON' });
  }
  replacePortfolioBundle(req.body);
  return res.json({ imported: true });
});
