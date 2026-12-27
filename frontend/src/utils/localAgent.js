import { STATIC_PORTFOLIO } from '../data/staticPortfolio.js';

function matchProject(qLower, projects) {
  const aliases = [
    { re: /\boverlord\b|task queue|brpoplpush|dead letter|\bdlq\b/i, slug: 'overlord' },
    { re: /\bauth\.?api\b|unit test.*coverage|96%/i, slug: 'auth-api' },
    { re: /\bethara\b|vanguard|kanban|prisma/i, slug: 'ethara' },
    { re: /\bnovacare\b|hospital|triage|voice.?to.?text|telemedicine/i, slug: 'novacare' },
    { re: /\brestaurant\b|order management/i, slug: 'restaurant' },
    { re: /\biot\b|anomaly|streamlit|sensor telemetry/i, slug: 'iot-anomaly' },
    { re: /\blive\s?polling\b|polling\s?api|signalr/i, slug: 'live-polling' },
    { re: /\binventory\b|restocking/i, slug: 'inventory' },
  ];

  return projects.filter((p) => {
    const words = p.title.toLowerCase().split(/\W+/).filter((w) => w.length >= 4);
    const wordHit = words.some((w) => qLower.includes(w));
    const aliasHit = aliases.some((a) => p.slug.includes(a.slug) && a.re.test(qLower));
    return wordHit || aliasHit;
  });
}

function formatProjectReply(p, qLower) {
  const stack = p.tech_stack.map((t) => `\`${t}\``).join(', ');
  if (/(link|url|repo|github|demo|live)/i.test(qLower) && !/(architect|how|stack|test)/i.test(qLower)) {
    return p.live_url
      ? `You can try **${p.title}** live here: ${p.live_url}\nSource code: ${p.repo_url}`
      : `Here's the GitHub repository for **${p.title}**: ${p.repo_url}`;
  }
  if (/(tech stack|what tech|built with|did it use|\bstack\b)/i.test(qLower)) {
    return `I built **${p.title}** using ${stack}. ${p.summary}\n\nRepo: ${p.repo_url}`;
  }
  const bullets = p.highlights.map((h) => `• ${h}`).join('\n');
  return `I built **${p.title}** — ${p.summary.charAt(0).toLowerCase() + p.summary.slice(1)}\n\n${p.description}\n\n${bullets}\n\nStack: ${stack}\nGitHub: ${p.repo_url}${p.live_url ? `\nLive Demo: ${p.live_url}` : ''}`;
}

export function answerLocallyInBrowser({ question, focusProjectId, history = [] }) {
  const { profile, projects, experiences, skills } = STATIC_PORTFOLIO;
  const qLower = question.toLowerCase().trim();

  if (/^(hi|hello|hey|yo|hola|namaste)\b[!.? ]*$/i.test(qLower)) {
    return {
      answer: `Hey! I'm **Divy** — Core .NET Full Stack Developer at **HCLTech**. Ask me anything about my \`ASP.NET Core\`, \`TypeScript\`, distributed systems, or AI work!`,
      citations: [],
      sourceMode: 'local',
      suggestDirectMessage: false,
    };
  }

  if (/^(thanks|thank you|thx|cool|awesome|great|nice)[!.? ]*$/i.test(qLower)) {
    return {
      answer: `Anytime! Let me know if you want to explore another project or grab my GitHub/LinkedIn links.`,
      citations: [],
      sourceMode: 'local',
      suggestDirectMessage: false,
    };
  }

  if (focusProjectId) {
    const focused = projects.find((p) => p.id === Number(focusProjectId));
    if (focused) {
      return {
        answer: formatProjectReply(focused, qLower),
        citations: [{ type: 'project', id: focused.id, label: `Project: ${focused.title}` }],
        sourceMode: 'local',
        suggestDirectMessage: false,
      };
    }
  }

  if (/(notice period|salary|ctc|compensation|cgpa|gpa|relocat)/i.test(qLower)) {
    return {
      answer: `I haven't listed details like notice period, compensation, or exact CGPA publicly here. Right now I'm a **Core .NET Full Stack Developer @ HCLTech** based in **${profile.location}**. Feel free to email me at \`${profile.email}\` or use **Leave Direct Note** to reach me directly.`,
      citations: [{ type: 'profile', id: 1, label: 'Profile: Availability' }],
      sourceMode: 'local',
      suggestDirectMessage: true,
    };
  }

  const hits = matchProject(qLower, projects);
  if (hits.length === 1 && !/all projects|compare|\.net projects/.test(qLower)) {
    return {
      answer: formatProjectReply(hits[0], qLower),
      citations: [{ type: 'project', id: hits[0].id, label: `Project: ${hits[0].title}` }],
      sourceMode: 'local',
      suggestDirectMessage: false,
    };
  }

  if (/\b(it|its|that|this)\b/i.test(qLower) && /(stack|tech|built|use|link|repo|work|how)/i.test(qLower)) {
    for (let i = history.length - 1; i >= 0; i -= 1) {
      const cit = history[i]?.citations?.find((c) => c.type === 'project');
      if (cit) {
        const proj = projects.find((p) => p.id === Number(cit.id));
        if (proj) {
          return {
            answer: formatProjectReply(proj, qLower),
            citations: [{ type: 'project', id: proj.id, label: `Project: ${proj.title}` }],
            sourceMode: 'local',
            suggestDirectMessage: false,
          };
        }
      }
    }
  }

  if (/(\.net|dotnet|asp\.?net|c#|ef core|entity framework|unit test|coverage)/.test(qLower) && !/tech stack|primary stack/.test(qLower)) {
    const dotnet = projects.filter((p) =>
      p.tech_stack.some((t) => /asp\.net|c#|\.net|signalr|angular|entity framework/i.test(t))
    );
    return {
      answer: `I work as a **Core .NET Full Stack Developer at HCLTech** (hired specifically for that skill-based .NET role) and I've shipped multiple ASP.NET Core & Angular projects:\n\n${dotnet
        .map((p) => `• **${p.title}** (\`${p.tech_stack.slice(0, 4).join('`, `')}\`): ${p.summary}\n  ${p.repo_url}`)
        .join('\n\n')}`,
      citations: dotnet.map((p) => ({ type: 'project', id: p.id, label: `Project: ${p.title}` })),
      sourceMode: 'local',
      suggestDirectMessage: false,
    };
  }

  if (/(about|yourself|who is|who are you|why hire|strengths|fit)/.test(qLower)) {
    return {
      answer: `Hey! I'm **${profile.full_name}** — currently working as a **Core .NET Full Stack Developer at HCLTech** (hired for a skill-based .NET role), and completing my B.Tech in CSE from Prayagraj (2022–2026).\n\nBefore HCLTech, I interned as a **Data Analyst at Veridia.io** (5,000+ resumes analyzed, -30% preprocessing effort). My top projects include **Overlord** (distributed Redis task queue), **Auth.API** (ASP.NET Core 10 with 36/36 tests & 96%+ coverage), and **Ethara.AI** (Next.js 16 + Prisma).`,
      citations: [
        { type: 'profile', id: 1, label: 'Profile: Overview' },
        { type: 'experience', id: 1, label: 'Role: HCLTech' },
      ],
      sourceMode: 'local',
      suggestDirectMessage: false,
    };
  }

  if (/(tech stack|skills|languages|frameworks)/.test(qLower)) {
    const grouped = skills.reduce((acc, s) => {
      acc[s.category] = acc[s.category] || [];
      acc[s.category].push(s.name);
      return acc;
    }, {});
    return {
      answer: `My core stack spans **.NET (C# / ASP.NET Core)**, **TypeScript / Node.js**, **Angular / React / Next.js**, and **Python / AI**:\n\n${Object.entries(grouped)
        .map(([c, l]) => `• **${c}:** ${l.join(' · ')}`)
        .join('\n')}`,
      citations: [{ type: 'profile', id: 1, label: 'Profile: Skills & Stack' }],
      sourceMode: 'local',
      suggestDirectMessage: false,
    };
  }

  if (/(experience|hcl|veridia|intern|work)/.test(qLower)) {
    return {
      answer: experiences
        .map(
          (e) =>
            `At **${e.company}** as a **${e.role}** (${e.period}), ${e.description.charAt(0).toLowerCase() + e.description.slice(1)}\n${e.achievements.map((a) => `• ${a}`).join('\n')}`
        )
        .join('\n\n'),
      citations: experiences.map((e) => ({ type: 'experience', id: e.id, label: `Role: ${e.company}` })),
      sourceMode: 'local',
      suggestDirectMessage: false,
    };
  }

  if (/(projects|featured|built)/.test(qLower)) {
    return {
      answer: `I have **20 public GitHub repositories**—here are my **${projects.length} featured projects**:\n\n${projects
        .map((p) => `• **${p.title}** (\`${p.tech_stack.slice(0, 3).join('`, `')}\`): ${p.summary}`)
        .join('\n')}`,
      citations: projects.slice(0, 4).map((p) => ({ type: 'project', id: p.id, label: `Project: ${p.title}` })),
      sourceMode: 'local',
      suggestDirectMessage: false,
    };
  }

  if (/(contact|email|linkedin|github|resume|links|reach)/.test(qLower)) {
    return {
      answer: `You can reach me or check my profiles here:\n\n• **Email:** ${profile.email}\n• **Phone:** +91 6394673761\n${profile.social_links.map((s) => `• **${s.label}:** ${s.url}`).join('\n')}`,
      citations: [{ type: 'profile', id: 1, label: 'Profile: Contact & Links' }],
      sourceMode: 'local',
      suggestDirectMessage: false,
    };
  }

  return {
    answer: `I work primarily as a **Core .NET Full Stack Developer at HCLTech** across \`C# / ASP.NET Core\`, \`TypeScript / Node.js\`, \`Angular\`, \`React\`, and \`Python\`. Ask me about **Overlord**, **Auth.API**, **Ethara.AI**, my experience at **HCLTech / Veridia.io**, or type \`links\` to connect!`,
    citations: [{ type: 'profile', id: 1, label: 'Profile: Overview' }],
    sourceMode: 'local',
    suggestDirectMessage: true,
  };
}
