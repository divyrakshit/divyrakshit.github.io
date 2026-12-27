export function resolveAssetUrl(url) {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  return url.startsWith('/') ? `.${url}` : url;
}

export const STATIC_PORTFOLIO = {
  profile: {
    id: 1,
    full_name: 'Divy Rakshit Chaudhary',
    headline: 'Core .NET Full Stack Developer @ HCLTech',
    tagline:
      'Full-stack software engineer crafting ASP.NET Core APIs, distributed systems, Angular/React apps, and AI/RAG integrations.',
    bio: "I am a Core .NET Full Stack Developer at HCLTech (hired for a skill-based .NET engineering role) and B.Tech CSE graduate from United College of Engineering & Research, Prayagraj (2022–2026). Previously a Data Analyst Intern at Veridia.io, I engineer scalable backends in C# / ASP.NET Core, TypeScript / Node.js, and Java, build Angular & React frontends, optimize SQL Server, MongoDB, and Redis, and work with Docker, Azure App Service, CI/CD, RAG, and agentic AI. Achievements: 300+ day LeetCode streak, 5-Star Java on HackerRank, GSSoC 2024 Contributor, and 20 public GitHub repositories.",
    location: 'Prayagraj, India',
    availability_text: 'Core .NET Full Stack Developer @ HCLTech',
    is_available: true,
    years_experience: '0-1 yr',
    shipped_projects: '20',
    avatar_url: './divy-profile.jpg',
    resume_url: './Divy_Rakshit_Chaudhary_Resume.pdf',
    email: 'divyrakshit07@gmail.com',
    social_links: [
      { label: 'GitHub', url: 'https://github.com/divyrakshit' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/divy-rakshit-37111b289/' },
      { label: 'LeetCode', url: 'https://leetcode.com/DivyRakshit/' },
      { label: 'HackerRank', url: 'https://www.hackerrank.com/divyrakshit07' },
    ],
    starter_prompts: [
      'What is your primary tech stack?',
      'Tell me about Overlord Distributed Task Queue',
      'Tell me about Auth.API and your .NET projects',
      'What do you do at HCLTech and Veridia.io?',
    ],
    popup_auto_open: false,
  },
  projects: [
    {
      id: 1,
      title: 'Overlord – Distributed Task Queue',
      slug: 'overlord-distributed-task-queue',
      summary:
        'Production-grade distributed task queue with atomic BRPOPLPUSH dequeuing, priority queues, exponential backoff retries, Dead Letter Queue, and Socket.io dashboard.',
      description:
        'Built a distributed task queue system from scratch in TypeScript using Node.js, Express, Redis, and MongoDB. Supports reliable atomic BRPOPLPUSH dequeuing, high/normal/low priority task draining, exponential backoff retries, Dead Letter Queue recovery, configurable worker concurrency, and a real-time React + Socket.io monitoring dashboard containerized with Docker Compose.',
      tech_stack: ['TypeScript', 'Node.js', 'Express', 'Redis', 'MongoDB', 'React', 'Socket.io', 'Docker'],
      highlights: [
        'Atomic BRPOPLPUSH dequeuing with high/normal/low priority queues, exponential backoff, and Dead Letter Queue',
        'Configurable worker concurrency and live React + Socket.io monitoring dashboard',
        'Containerized multi-service architecture with Docker Compose',
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit/Overlord-Distributed-Task-Queue',
      accent_color: '#6366f1',
      featured: true,
    },
    {
      id: 2,
      title: 'Auth.API – ASP.NET Core JWT & RBAC Service',
      slug: 'auth-api-aspnet-jwt-rbac',
      summary:
        'Production-ready ASP.NET Core 10.0 JWT authentication & RBAC service with 36 passing unit tests, 96%+ code coverage, and Clean Architecture.',
      description:
        'Enterprise-grade ASP.NET Core 10.0 Web API featuring JWT authentication, Role-Based Access Control (RBAC), Dependency Injection, and Clean Architecture. Verified by 36 comprehensive unit tests (100% passing, 96%+ code coverage) alongside an interactive visual API tester dashboard and complete documentation.',
      tech_stack: ['C#', 'ASP.NET Core 10', 'JWT', 'RBAC', 'Clean Architecture', 'Unit Testing'],
      highlights: [
        '36/36 unit tests passing with 96%+ code coverage across auth & authorization flows',
        'Clean Architecture with Dependency Injection, JWT token lifecycle, and RBAC policies',
        'Includes interactive web API tester dashboard and full API documentation',
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit/Auth.API',
      accent_color: '#8b5cf6',
      featured: true,
    },
    {
      id: 3,
      title: 'Ethara.AI – Vanguard Task Manager',
      slug: 'ethara-ai-vanguard-task-manager',
      summary:
        'Full-stack Next.js 16 & Prisma ORM project workspace app with HttpOnly JWT RBAC, team collaboration, Kanban board, and real-time analytics.',
      description:
        'Feature-rich Project & Task Management web application built with Next.js 16 (App Router), TypeScript, Prisma ORM, and SQLite/PostgreSQL. Implements custom bcryptjs + HttpOnly cookie JWT authentication, Admin/Member role-based project workspaces, an interactive Kanban workflow board (Todo, In Progress, Under Review, Done), and real-time dashboard analytics.',
      tech_stack: ['Next.js 16', 'TypeScript', 'Prisma ORM', 'JWT', 'SQLite/PostgreSQL'],
      highlights: [
        'Secure bcryptjs + HttpOnly cookie JWT auth with Admin/Member workspace RBAC',
        'Interactive Kanban workflow board and real-time project dashboard analytics',
        'Type-safe Next.js 16 App Router + Prisma ORM data layer',
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit/Ethara.AI',
      accent_color: '#ec4899',
      featured: true,
    },
    {
      id: 4,
      title: 'NovaCare Medical – AI Hospital Platform',
      slug: 'novacare-healthcare-platform',
      summary:
        'AI-assisted hospital management portal with symptom triage concierge, multilingual voice-to-text dictation, PDF prescriptions, and blood bank monitoring.',
      description:
        'Modern full-stack Hospital Management System bridging doctors and patients. Includes Nova AI Concierge for symptom triage and appointment booking, multilingual Web Speech API clinical dictation, automated prescription drafting with PDF export, telemedicine video consultation UI, JWT/RBAC security, and real-time ICU, pharmacy, and blood bank inventory tracking.',
      tech_stack: ['TypeScript', 'Node.js', 'React', 'Express.js', 'MongoDB', 'Web Speech API', 'JWT'],
      highlights: [
        'Nova AI Concierge symptom triage & multilingual Web Speech API voice dictation',
        'Patient registration, appointments, automated PDF prescriptions, and JWT + RBAC security',
        'Real-time monitoring of ICU beds, pharmacy stock, and blood bank inventory',
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit/NovaCare-Medical-',
      accent_color: '#06b6d4',
      featured: true,
    },
    {
      id: 5,
      title: 'Restaurant Order Management System',
      slug: 'restaurant-order-management-system',
      summary:
        'Full-stack Angular 17 & ASP.NET Core Web API application with RxJS reactive cart, checkout validation, Entity Framework Core SQL backend, and CI/CD.',
      description:
        'Comprehensive Full-Stack Restaurant Management System powered by Angular 17 and ASP.NET Core Web API with Entity Framework Core and SQL. Features dynamic SQL-backed menu rendering, RxJS Observable cart state management, strict checkout validation, a dedicated /admin live CRUD dashboard, and a configured CI/CD pipeline.',
      tech_stack: ['Angular 17', 'C#', 'ASP.NET Core', 'Entity Framework Core', 'SQL', 'CI/CD'],
      highlights: [
        'RxJS Observable reactive cart state and checkout form validation',
        'Dedicated /admin CRUD dashboard backed by Entity Framework Core & SQL database',
        'Configured CI/CD pipeline for automated build and deployment',
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit/Restaurant-Order-Management-System',
      accent_color: '#f97316',
      featured: true,
    },
    {
      id: 6,
      title: 'IoT Anomaly Detection System',
      slug: 'iot-anomaly-detection-system',
      summary:
        'Live Streamlit ML pipeline detecting anomalous IoT sensor telemetry with 90% evaluation accuracy and RESTful API integration.',
      description:
        'Built an evaluated time-series machine learning model to detect anomalous system behaviour in IoT sensor telemetry as a foundation for automated monitoring and observability. Validated with precision, recall, and confusion matrix metrics (90% accuracy), exposed via RESTful APIs, and deployed as a live interactive Streamlit application.',
      tech_stack: ['Python', 'scikit-learn', 'pandas', 'Streamlit', 'REST APIs'],
      highlights: [
        'Achieved 90% evaluation accuracy validated with precision, recall, and confusion matrix',
        'Live interactive deployment on Streamlit Cloud + RESTful API endpoints',
      ],
      live_url: 'https://anomaly-detection-project-in-iot-devices-ffuu4b855pwyqmmch4app.streamlit.app/',
      repo_url: 'https://github.com/divyrakshit/Anomaly-detection-project-in-IOT-Devices',
      accent_color: '#10b981',
      featured: true,
    },
    {
      id: 7,
      title: 'LivePollingAPI – Real-Time SignalR Voting',
      slug: 'live-polling-api-signalr',
      summary:
        'Real-time polling & voting system built with ASP.NET Core 8 and SignalR hubs broadcasting live vote updates to all connected clients.',
      description:
        'Real-time voting and polling web API built with ASP.NET Core 8 and SignalR. Supports creating polls, casting votes, thread-safe in-memory state management, Swagger documentation, and instant SignalR hub broadcasting to a live vote-bar & event-log frontend.',
      tech_stack: ['C#', 'ASP.NET Core 8', 'SignalR', 'Swagger', 'JavaScript'],
      highlights: [
        'Instant multi-client vote broadcasting via ASP.NET Core 8 SignalR hubs',
        'Thread-safe PollService store, REST endpoints, Swagger docs, and live event log UI',
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit/LivePollingAPI',
      accent_color: '#3b82f6',
      featured: true,
    },
    {
      id: 8,
      title: 'Inventory Management Dashboard',
      slug: 'inventory-management-dashboard',
      summary:
        'Inventory analytics and restocking alert system with optimized MongoDB aggregation improving API response time by 25%.',
      description:
        'Optimized MongoDB aggregation pipelines and indexing, improving average API response time by 25%, and implemented interactive inventory visualization with Chart.js and automated restocking alerts.',
      tech_stack: ['Node.js', 'Express.js', 'MongoDB', 'Chart.js'],
      highlights: [
        'Improved average API response time by 25% via MongoDB aggregation & indexing',
        'Implemented interactive Chart.js inventory visualization and restocking alerts',
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit',
      accent_color: '#f59e0b',
      featured: false,
    },
  ],
  experiences: [
    {
      id: 1,
      company: 'HCLTech',
      role: 'Core .NET Full Stack Developer',
      period: '2026 — Present',
      location: 'India',
      description:
        'Working as a Core .NET Full Stack Developer hired for a skill-based .NET engineering role—building enterprise ASP.NET Core APIs, Angular full-stack modules, and resilient backend services.',
      achievements: [
        'Engineer core backend services and full-stack features using C#, ASP.NET Core, Entity Framework Core, SQL Server, and Angular',
        'Completed HCL TalentStudio journeys in DevOps, Docker, Azure App Service, RAG (Embeddings & Vector Search), and Agentic AI',
      ],
    },
    {
      id: 2,
      company: 'Veridia.io',
      role: 'Data Analyst Intern',
      period: 'Dec 2025 — Feb 2026',
      location: 'Remote',
      description:
        'Analyzed large-scale resume datasets and automated Python preprocessing pipelines to accelerate recruitment analytics.',
      achievements: [
        'Analyzed 5,000+ resume records to identify hiring patterns and support data-driven recruitment insights',
        'Built Python data-cleaning pipelines using pandas and NumPy, reducing manual preprocessing effort by 30%',
        'Developed dashboards that reduced weekly reporting effort by approximately 4 hours',
      ],
    },
  ],
  skills: [
    { id: 1, name: 'Java, C#, TypeScript, JavaScript, Python, C', category: 'Languages', level: 'Proficient' },
    { id: 2, name: 'ASP.NET Core, SignalR, Node.js, Express.js', category: 'Backend', level: 'Advanced' },
    { id: 3, name: 'REST APIs, JWT/RBAC, Socket.io, Prisma ORM', category: 'Backend', level: 'Advanced' },
    { id: 4, name: 'React.js, Next.js 16, Angular 17/18, TailwindCSS', category: 'Frontend', level: 'Advanced' },
    { id: 5, name: 'MongoDB, SQL Server, MySQL, Redis', category: 'Databases', level: 'Advanced' },
    { id: 6, name: 'Entity Framework Core, Prisma', category: 'Databases', level: 'Advanced' },
    { id: 7, name: 'Docker, Docker Compose, Azure App Service, CI/CD', category: 'DevOps & Tools', level: 'Advanced' },
    { id: 8, name: 'Git, Postman, xUnit/Testing, GitHub Copilot', category: 'DevOps & Tools', level: 'Advanced' },
    { id: 9, name: 'OOP, DSA, SOLID, System Design, Distributed Systems', category: 'Engineering', level: 'Expert' },
    { id: 10, name: 'Clean Architecture, SDLC, Agile, Security', category: 'Engineering', level: 'Advanced' },
    { id: 11, name: 'RAG, Embeddings, Vector Search, Agentic AI', category: 'AI & Data', level: 'Advanced' },
    { id: 12, name: 'pandas, NumPy, scikit-learn, Prompt Engineering', category: 'AI & Data', level: 'Advanced' },
  ],
  publicQuestions: [
    {
      id: 1,
      visitor_name: 'Engineering Lead',
      question: 'What distributed systems and .NET/AI experience does Divy have?',
      owner_reply:
        'I enjoy building resilient backend systems—from priority queues and dead-letter recovery in TypeScript to clean-architecture ASP.NET Core APIs and grounded RAG workflows.',
    },
  ],
};

export const STATIC_GITHUB = {
  username: 'divyrakshit',
  profileUrl: 'https://github.com/divyrakshit',
  avatarUrl: 'https://avatars.githubusercontent.com/u/168916247?v=4',
  publicRepos: 20,
  languages: [
    { name: 'HTML', count: 6 },
    { name: 'TypeScript', count: 3 },
    { name: 'C#', count: 3 },
    { name: 'CSS', count: 2 },
    { name: 'JavaScript', count: 2 },
    { name: 'Jupyter Notebook', count: 1 },
  ],
  recentRepos: STATIC_PORTFOLIO.projects.slice(0, 5).map((p) => ({
    name: p.repo_url.split('/').pop() || p.title,
    description: p.summary,
    url: p.repo_url,
    language: p.tech_stack[0] || 'Code',
  })),
  source: 'fallback',
};

export async function fetchLiveGithubDirect() {
  try {
    const [uRes, rRes] = await Promise.all([
      fetch('https://api.github.com/users/divyrakshit'),
      fetch('https://api.github.com/users/divyrakshit/repos?sort=updated&per_page=100'),
    ]);
    if (!uRes.ok || !rRes.ok) return STATIC_GITHUB;
    const user = await uRes.json();
    const repos = await rRes.json();
    if (!Array.isArray(repos)) return STATIC_GITHUB;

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
        language: r.language || 'Code',
      }));

    return {
      username: user.login || 'divyrakshit',
      profileUrl: user.html_url || 'https://github.com/divyrakshit',
      avatarUrl: user.avatar_url || STATIC_GITHUB.avatarUrl,
      publicRepos: Number(user.public_repos ?? repos.length),
      languages: languages.length ? languages : STATIC_GITHUB.languages,
      recentRepos: recentRepos.length ? recentRepos : STATIC_GITHUB.recentRepos,
      source: 'live',
    };
  } catch {
    return STATIC_GITHUB;
  }
}
