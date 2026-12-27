import { Router } from 'express';
import { z } from 'zod';
import { db, parseJson } from '../db/connection.js';
import { getPortfolioBundle } from '../services/portfolioService.js';
import { answerPortfolioQuestion, isLiveLlmConfigured } from '../services/qaEngine.js';
import { getGithubStats } from '../services/githubService.js';

export const publicRoutes = Router();

// Simple sliding-window rate limiter per IP for Q&A & message endpoints
const rateBuckets = new Map();
function rateLimit(maxRequests, windowMs) {
  return (req, res, next) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const history = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
    if (history.length >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
    }
    history.push(now);
    rateBuckets.set(key, history);
    return next();
  };
}

const askSchema = z.object({
  sessionId: z.string().min(4).max(100),
  question: z.string().trim().min(2).max(1000),
  focusProjectId: z.number().int().positive().optional().nullable()
});

const directQuestionSchema = z.object({
  sessionId: z.string().max(100).optional().nullable(),
  visitorName: z.string().trim().min(1).max(80).default('Visitor'),
  visitorEmail: z.string().trim().email().or(z.literal('')).default(''),
  question: z.string().trim().min(3).max(2000)
});

publicRoutes.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    aiMode: isLiveLlmConfigured() ? 'llm' : 'local'
  });
});

publicRoutes.get('/portfolio', (_req, res) => {
  const bundle = getPortfolioBundle({ includeAllFaqs: false });
  res.json(bundle);
});

publicRoutes.get('/github', async (_req, res) => {
  const stats = await getGithubStats();
  res.json(stats);
});

publicRoutes.get('/qa/history/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const rows = db
    .prepare(
      `SELECT id, role, content, citations_json, source_mode, created_at
       FROM chat_messages
       WHERE session_id = ?
       ORDER BY id ASC
       LIMIT 60`
    )
    .all(sessionId);

  res.json({
    messages: rows.map((r) => ({
      id: r.id,
      role: r.role,
      content: r.content,
      citations: parseJson(r.citations_json, []),
      sourceMode: r.source_mode,
      createdAt: r.created_at
    }))
  });
});

publicRoutes.post('/qa/ask', rateLimit(25, 60_000), async (req, res, next) => {
  try {
    const parsed = askSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid question payload', details: parsed.error.flatten() });
    }

    const { sessionId, question, focusProjectId } = parsed.data;

    db.prepare('INSERT OR IGNORE INTO chat_sessions (id) VALUES (?)').run(sessionId);

    const history = db
      .prepare(
        `SELECT role, content, citations_json
         FROM chat_messages
         WHERE session_id = ?
         ORDER BY id DESC
         LIMIT 8`
      )
      .all(sessionId)
      .reverse()
      .map((r) => ({
        role: r.role,
        content: r.content,
        citations: parseJson(r.citations_json, [])
      }));

    const result = await answerPortfolioQuestion({ question, focusProjectId, history });

    db.prepare(
      `INSERT INTO chat_messages (session_id, role, content, citations_json, source_mode)
       VALUES (?, 'user', ?, '[]', 'user')`
    ).run(sessionId, question);

    db.prepare(
      `INSERT INTO chat_messages (session_id, role, content, citations_json, source_mode)
       VALUES (?, 'assistant', ?, ?, ?)`
    ).run(sessionId, result.answer, JSON.stringify(result.citations || []), result.sourceMode);

    const status = result.suggestDirectMessage ? 'needs_review' : 'answered_ai';
    db.prepare(
      `INSERT INTO visitor_questions (session_id, visitor_name, question, ai_answer, source_mode, status)
       VALUES (?, 'Portfolio Visitor', ?, ?, ?, ?)`
    ).run(sessionId, question, result.answer, result.sourceMode, status);

    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

publicRoutes.post('/questions', rateLimit(10, 60_000), (req, res) => {
  const parsed = directQuestionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please provide a valid name and question.', details: parsed.error.flatten() });
  }

  const { sessionId, visitorName, visitorEmail, question } = parsed.data;

  if (sessionId) {
    db.prepare('INSERT OR IGNORE INTO chat_sessions (id) VALUES (?)').run(sessionId);
  }

  const info = db
    .prepare(
      `INSERT INTO visitor_questions (session_id, visitor_name, visitor_email, question, source_mode, status)
       VALUES (?, ?, ?, ?, 'direct', 'needs_review')`
    )
    .run(sessionId || null, visitorName, visitorEmail, question);

  return res.status(201).json({
    id: Number(info.lastInsertRowid),
    message: 'Your question has been saved to the owner inbox.'
  });
});
