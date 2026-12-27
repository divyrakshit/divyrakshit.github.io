import { getPortfolioBundle } from './portfolioService.js';

const CACHE_TTL_MS = 15 * 60 * 1000;
let cachedResult = null;
let cachedAt = 0;

const FALLBACK_SNAPSHOT = {
  username: 'divyrakshit',
  profileUrl: 'https://github.com/divyrakshit',
  avatarUrl: 'https://avatars.githubusercontent.com/u/168916247?v=4',
  publicRepos: 20,
  createdAt: '2024-05-04T14:14:00Z',
  languages: [
    { name: 'C#', count: 3 },
    { name: 'TypeScript', count: 3 },
    { name: 'JavaScript', count: 2 },
    { name: 'HTML / Angular', count: 6 },
    { name: 'Java', count: 1 },
    { name: 'Python / Jupyter', count: 1 }
  ],
  recentRepos: [
    {
      name: 'Overlord-Distributed-Task-Queue',
      description:
        'A production-grade distributed task queue system built from scratch in Node.js, Express, Redis, and MongoDB, featuring a real-time glassmorphic React dashboard, reliable BRPOPLPUSH dequeuing, priority-based task draining, and exponential backoff retries.',
      url: 'https://github.com/divyrakshit/Overlord-Distributed-Task-Queue',
      homepage: '',
      language: 'TypeScript',
      updatedAt: '2026-06-08T15:54:53Z'
    },
    {
      name: 'Ethara.AI',
      description:
        'Project & Task Management web app with secure JWT RBAC (Admin/Member), interactive Kanban board, and real-time dashboard analytics using Next.js 16, TypeScript, and Prisma ORM.',
      url: 'https://github.com/divyrakshit/Ethara.AI',
      homepage: '',
      language: 'TypeScript',
      updatedAt: '2026-05-22T16:57:50Z'
    },
    {
      name: 'Auth.API',
      description:
        'Enterprise-grade ASP.NET Core JWT Authentication & Authorization Service with RBAC, 36 passing unit tests (96%+ coverage), and interactive web dashboard.',
      url: 'https://github.com/divyrakshit/Auth.API',
      homepage: '',
      language: 'C#',
      updatedAt: '2026-02-22T04:00:40Z'
    },
    {
      name: 'NovaCare-Medical-',
      description:
        'AI-assisted hospital portal with symptom triage, multilingual voice-to-text dictation, live video consultations, and real-time blood bank inventory monitoring.',
      url: 'https://github.com/divyrakshit/NovaCare-Medical-',
      homepage: '',
      language: 'TypeScript',
      updatedAt: '2026-03-19T07:22:24Z'
    },
    {
      name: 'Restaurant-Order-Management-System',
      description:
        'Full-Stack Restaurant Management System built with Angular 17 and ASP.NET Core Web API, featuring live admin CRUD and CI/CD pipeline.',
      url: 'https://github.com/divyrakshit/Restaurant-Order-Management-System',
      homepage: '',
      language: 'C#',
      updatedAt: '2026-03-13T10:48:33Z'
    },
    {
      name: 'LivePollingAPI',
      description:
        'Real-time voting and polling web API built with ASP.NET Core 8 and SignalR hubs broadcasting live results to connected clients.',
      url: 'https://github.com/divyrakshit/LivePollingAPI',
      homepage: '',
      language: 'C#',
      updatedAt: '2026-02-22T05:19:07Z'
    }
  ],
  source: 'fallback'
};

function extractGithubUsername() {
  try {
    const { profile } = getPortfolioBundle();
    const ghLink = profile?.social_links?.find((l) => /github\.com\//i.test(l.url || ''));
    if (ghLink) {
      const match = ghLink.url.match(/github\.com\/([A-Za-z0-9-]+)/i);
      if (match?.[1]) return match[1];
    }
  } catch {
    // ignore DB errors and use default username
  }
  return 'divyrakshit';
}

export async function getGithubStats() {
  const now = Date.now();
  if (cachedResult && now - cachedAt < CACHE_TTL_MS) {
    return cachedResult;
  }

  const username = extractGithubUsername();
  const headers = {
    'User-Agent': 'DigitalPortfolioApp',
    Accept: 'application/vnd.github+json'
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        signal: controller.signal
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`, {
        headers,
        signal: controller.signal
      })
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return cachedResult || FALLBACK_SNAPSHOT;
    }

    const user = await userRes.json();
    const repos = await reposRes.json();
    if (!Array.isArray(repos)) {
      return cachedResult || FALLBACK_SNAPSHOT;
    }

    const langCounts = new Map();
    for (const r of repos) {
      if (r.fork || !r.language) continue;
      langCounts.set(r.language, (langCounts.get(r.language) || 0) + 1);
    }

    const languages = Array.from(langCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const recentRepos = repos
      .filter((r) => !r.fork && r.description)
      .slice(0, 6)
      .map((r) => ({
        name: r.name,
        description: r.description,
        url: r.html_url,
        homepage: r.homepage || '',
        language: r.language || 'Code',
        updatedAt: r.updated_at
      }));

    const payload = {
      username: user.login || username,
      profileUrl: user.html_url || `https://github.com/${username}`,
      avatarUrl: user.avatar_url || FALLBACK_SNAPSHOT.avatarUrl,
      publicRepos: Number(user.public_repos ?? repos.length),
      createdAt: user.created_at || FALLBACK_SNAPSHOT.createdAt,
      languages: languages.length ? languages : FALLBACK_SNAPSHOT.languages,
      recentRepos: recentRepos.length ? recentRepos : FALLBACK_SNAPSHOT.recentRepos,
      source: 'live'
    };

    cachedResult = payload;
    cachedAt = now;
    return payload;
  } catch {
    return cachedResult || FALLBACK_SNAPSHOT;
  } finally {
    clearTimeout(timeout);
  }
}
