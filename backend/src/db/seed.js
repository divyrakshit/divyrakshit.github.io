import { db } from './connection.js';

export const DEFAULT_SEED = {
  profile: {
    full_name: 'Divy Rakshit Chaudhary',
    headline: 'Core .NET Full Stack Developer @ HCLTech',
    tagline:
      'Full-stack software engineer crafting ASP.NET Core APIs, distributed systems, Angular/React apps, and AI/RAG integrations.',
    bio: "I am a Core .NET Full Stack Developer at HCLTech (hired for a skill-based .NET engineering role) and B.Tech CSE graduate from United College of Engineering & Research, Prayagraj (2022–2026). Previously a Data Analyst Intern at Veridia.io, I engineer scalable backends in C# / ASP.NET Core, TypeScript / Node.js, and Java, build Angular & React frontends, optimize SQL Server, MongoDB, and Redis, and work with Docker, Azure App Service, CI/CD, RAG, and agentic AI. Achievements: 300+ day LeetCode streak, 5-Star Java on HackerRank, GSSoC 2024 Contributor, and 20 public GitHub repositories.",
    location: 'Prayagraj, India',
    availability_text: 'Core .NET Full Stack Developer @ HCLTech',
    is_available: 1,
    years_experience: '0-1 yr',
    shipped_projects: '20',
    avatar_url: '/divy-profile.jpg',
    resume_url: '/Divy_Rakshit_Chaudhary_Resume.pdf',
    email: 'divyrakshit07@gmail.com',
    social_links: [
      { label: 'GitHub', url: 'https://github.com/divyrakshit' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/divy-rakshit-37111b289/' },
      { label: 'LeetCode', url: 'https://leetcode.com/DivyRakshit/' },
      { label: 'HackerRank', url: 'https://www.hackerrank.com/divyrakshit07' }
    ],
    starter_prompts: [
      'What is your primary tech stack?',
      'Tell me about Overlord Distributed Task Queue',
      'Tell me about Auth.API and your .NET projects',
      'What do you do at HCLTech and Veridia.io?'
    ],
    popup_auto_open: 0
  },
  projects: [
    {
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
        'Containerized multi-service architecture with Docker Compose'
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit/Overlord-Distributed-Task-Queue',
      accent_color: '#6366f1',
      featured: 1,
      sort_order: 1
    },
    {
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
        'Includes interactive web API tester dashboard and full API documentation'
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit/Auth.API',
      accent_color: '#8b5cf6',
      featured: 1,
      sort_order: 2
    },
    {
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
        'Type-safe Next.js 16 App Router + Prisma ORM data layer'
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit/Ethara.AI',
      accent_color: '#ec4899',
      featured: 1,
      sort_order: 3
    },
    {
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
        'Real-time monitoring of ICU beds, pharmacy stock, and blood bank inventory'
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit/NovaCare-Medical-',
      accent_color: '#06b6d4',
      featured: 1,
      sort_order: 4
    },
    {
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
        'Configured CI/CD pipeline for automated build and deployment'
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit/Restaurant-Order-Management-System',
      accent_color: '#f97316',
      featured: 1,
      sort_order: 5
    },
    {
      title: 'IoT Anomaly Detection System',
      slug: 'iot-anomaly-detection-system',
      summary:
        'Live Streamlit ML pipeline detecting anomalous IoT sensor telemetry with 90% evaluation accuracy and RESTful API integration.',
      description:
        'Built an evaluated time-series machine learning model to detect anomalous system behaviour in IoT sensor telemetry as a foundation for automated monitoring and observability. Validated with precision, recall, and confusion matrix metrics (90% accuracy), exposed via RESTful APIs, and deployed as a live interactive Streamlit application.',
      tech_stack: ['Python', 'scikit-learn', 'pandas', 'Streamlit', 'REST APIs'],
      highlights: [
        'Achieved 90% evaluation accuracy validated with precision, recall, and confusion matrix',
        'Live interactive deployment on Streamlit Cloud + RESTful API endpoints'
      ],
      live_url: 'https://anomaly-detection-project-in-iot-devices-ffuu4b855pwyqmmch4app.streamlit.app/',
      repo_url: 'https://github.com/divyrakshit/Anomaly-detection-project-in-IOT-Devices',
      accent_color: '#10b981',
      featured: 1,
      sort_order: 6
    },
    {
      title: 'LivePollingAPI – Real-Time SignalR Voting',
      slug: 'live-polling-api-signalr',
      summary:
        'Real-time polling & voting system built with ASP.NET Core 8 and SignalR hubs broadcasting live vote updates to all connected clients.',
      description:
        'Real-time voting and polling web API built with ASP.NET Core 8 and SignalR. Supports creating polls, casting votes, thread-safe in-memory state management, Swagger documentation, and instant SignalR hub broadcasting to a live vote-bar & event-log frontend.',
      tech_stack: ['C#', 'ASP.NET Core 8', 'SignalR', 'Swagger', 'JavaScript'],
      highlights: [
        'Instant multi-client vote broadcasting via ASP.NET Core 8 SignalR hubs',
        'Thread-safe PollService store, REST endpoints, Swagger docs, and live event log UI'
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit/LivePollingAPI',
      accent_color: '#3b82f6',
      featured: 1,
      sort_order: 7
    },
    {
      title: 'Inventory Management Dashboard',
      slug: 'inventory-management-dashboard',
      summary:
        'Inventory analytics and restocking alert system with optimized MongoDB aggregation improving API response time by 25%.',
      description:
        'Optimized MongoDB aggregation pipelines and indexing, improving average API response time by 25%, and implemented interactive inventory visualization with Chart.js and automated restocking alerts.',
      tech_stack: ['Node.js', 'Express.js', 'MongoDB', 'Chart.js'],
      highlights: [
        'Improved average API response time by 25% via MongoDB aggregation & indexing',
        'Implemented interactive Chart.js inventory visualization and restocking alerts'
      ],
      live_url: '',
      repo_url: 'https://github.com/divyrakshit',
      accent_color: '#f59e0b',
      featured: 0,
      sort_order: 8
    }
  ],
  experiences: [
    {
      company: 'HCLTech',
      role: 'Core .NET Full Stack Developer',
      period: '2026 — Present',
      location: 'India',
      description:
        'Working as a Core .NET Full Stack Developer hired for a skill-based .NET engineering role—building enterprise ASP.NET Core APIs, Angular full-stack modules, and resilient backend services.',
      achievements: [
        'Engineer core backend services and full-stack features using C#, ASP.NET Core, Entity Framework Core, SQL Server, and Angular',
        'Completed HCL TalentStudio journeys in DevOps, Docker, Azure App Service, RAG (Embeddings & Vector Search), and Agentic AI'
      ],
      sort_order: 1
    },
    {
      company: 'Veridia.io',
      role: 'Data Analyst Intern',
      period: 'Dec 2025 — Feb 2026',
      location: 'Remote',
      description:
        'Analyzed large-scale resume datasets and automated Python preprocessing pipelines to accelerate recruitment analytics.',
      achievements: [
        'Analyzed 5,000+ resume records to identify hiring patterns and support data-driven recruitment insights',
        'Built Python data-cleaning pipelines using pandas and NumPy, reducing manual preprocessing effort by 30%',
        'Developed dashboards that reduced weekly reporting effort by approximately 4 hours'
      ],
      sort_order: 2
    }
  ],
  skills: [
    { name: 'Java, C#, TypeScript, JavaScript, Python, C', category: 'Languages', level: 'Proficient', sort_order: 1 },
    { name: 'ASP.NET Core, SignalR, Node.js, Express.js', category: 'Backend', level: 'Advanced', sort_order: 2 },
    { name: 'REST APIs, JWT/RBAC, Socket.io, Prisma ORM', category: 'Backend', level: 'Advanced', sort_order: 3 },
    { name: 'React.js, Next.js 16, Angular 17/18, TailwindCSS', category: 'Frontend', level: 'Advanced', sort_order: 4 },
    { name: 'MongoDB, SQL Server, MySQL, Redis', category: 'Databases', level: 'Advanced', sort_order: 5 },
    { name: 'Entity Framework Core, Prisma', category: 'Databases', level: 'Advanced', sort_order: 6 },
    { name: 'Docker, Docker Compose, Azure App Service, CI/CD', category: 'DevOps & Tools', level: 'Advanced', sort_order: 7 },
    { name: 'Git, Postman, xUnit/Testing, GitHub Copilot', category: 'DevOps & Tools', level: 'Advanced', sort_order: 8 },
    { name: 'OOP, DSA, SOLID, System Design, Distributed Systems', category: 'Engineering', level: 'Expert', sort_order: 9 },
    { name: 'Clean Architecture, SDLC, Agile, Security', category: 'Engineering', level: 'Advanced', sort_order: 10 },
    { name: 'RAG, Embeddings, Vector Search, Agentic AI', category: 'AI & Data', level: 'Advanced', sort_order: 11 },
    { name: 'pandas, NumPy, scikit-learn, Prompt Engineering', category: 'AI & Data', level: 'Advanced', sort_order: 12 }
  ],
  faqs: [
    {
      question: 'What is your primary tech stack?',
      answer:
        'I work with C#, Java, TypeScript, JavaScript, Python, and C. On the backend I build with ASP.NET Core (including SignalR & Entity Framework Core), Node.js, Express.js, Prisma ORM, REST APIs, and Socket.io; on the frontend with Angular, React.js, Next.js 16, TailwindCSS, and Bootstrap; and across SQL Server, MongoDB, MySQL, and Redis.',
      tags: ['stack', 'tech', 'java', 'c#', 'typescript', 'python', 'node', 'react', 'nextjs', 'angular', 'dotnet', 'aspnet', 'signalr', 'redis', 'mongodb', 'skills'],
      sort_order: 1
    },
    {
      question: 'What .NET and ASP.NET Core projects have you built?',
      answer:
        'I built Auth.API (an ASP.NET Core 10.0 JWT & RBAC service with 36/36 passing unit tests and 96%+ code coverage), LivePollingAPI (ASP.NET Core 8 + SignalR real-time voting hubs), Restaurant Order Management System (Angular 17 + ASP.NET Core + EF Core + SQL with CI/CD), OnlineBookManagmentSystem (Angular 18 + ASP.NET Core + SQL Server), TaskManagementSystem, and Student-Dashboard (.NET 8 async/Task.WhenAll benchmark).',
      tags: ['dotnet', '.net', 'c#', 'aspnet', 'auth.api', 'signalr', 'angular', 'ef core', 'entity framework', 'testing', 'coverage'],
      sort_order: 2
    },
    {
      question: 'What training and AI/DevOps certifications have you completed?',
      answer:
        'Through HCL TalentStudio, I completed DevOps Fundamentals, Containers (Docker), Cloud (Azure Preferred – App Service Hosting), Prompt Engineering Fundamentals, AI Integration Fundamentals, RAG Fundamentals (Embeddings & Vector Search), Agentic AI Basics, and Vibe Coding.',
      tags: ['training', 'hcl', 'talentstudio', 'devops', 'docker', 'azure', 'ai', 'rag', 'vector', 'agentic'],
      sort_order: 3
    },
    {
      question: 'What is your education background?',
      answer:
        'I am completing B.Tech in Computer Science & Engineering at United College of Engineering & Research, Prayagraj (2022–2026), following Intermediate (2020–2021) and High School (2019–2020) at Allahabad Public School, Prayagraj.',
      tags: ['education', 'college', 'btech', 'degree', 'ucer', 'prayagraj', 'school'],
      sort_order: 4
    },
    {
      question: 'What are your key achievements?',
      answer:
        '300+ day LeetCode streak | 5-Star Java badge on HackerRank | GirlScript Summer of Code (GSSoC) 2024 Contributor | 20 public GitHub repositories including production-tested .NET, Next.js, and distributed systems projects.',
      tags: ['leetcode', 'hackerrank', 'gssoc', 'github', 'achievements', 'streak', 'dsa'],
      sort_order: 5
    },
    {
      question: 'How can I download your resume or contact you?',
      answer:
        'Click the Download Resume button in the Overview tab or hero section for Divy_Rakshit_Chaudhary_Resume.pdf. You can also connect via LinkedIn (https://www.linkedin.com/in/divy-rakshit-37111b289/), GitHub (https://github.com/divyrakshit), email (divyrakshit07@gmail.com), or phone (+91 6394673761).',
      tags: ['resume', 'cv', 'download', 'contact', 'email', 'phone', 'linkedin', 'github'],
      sort_order: 6
    }
  ]
};

function insertSeedData() {
  const p = DEFAULT_SEED.profile;
  db.prepare(`
    INSERT INTO profile (
      id, full_name, headline, tagline, bio, location, availability_text,
      is_available, years_experience, shipped_projects, avatar_url, resume_url,
      email, social_links_json, starter_prompts_json, popup_auto_open
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    p.full_name,
    p.headline,
    p.tagline,
    p.bio,
    p.location,
    p.availability_text,
    p.is_available,
    p.years_experience,
    p.shipped_projects,
    p.avatar_url,
    p.resume_url,
    p.email,
    JSON.stringify(p.social_links),
    JSON.stringify(p.starter_prompts),
    p.popup_auto_open
  );

  insertPortfolioItems();

  db.prepare(`
    INSERT INTO visitor_questions (visitor_name, question, ai_answer, owner_reply, source_mode, status, is_public)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    'Engineering Lead',
    'What distributed systems and .NET/AI experience does Divy have?',
    'Divy built Overlord (a distributed task queue with Redis BRPOPLPUSH, MongoDB, Docker, priority queues, and DLQ), Auth.API (ASP.NET Core 10 JWT/RBAC with 36 passing tests & 96%+ coverage), and completed HCL TalentStudio training in RAG, Embeddings, Vector Search, and Agentic AI.',
    'I enjoy building resilient backend systems—from priority queues and dead-letter recovery in TypeScript to clean-architecture ASP.NET Core APIs and grounded RAG workflows.',
    'local',
    'replied_owner',
    1
  );
}

function insertPortfolioItems() {
  const insertProject = db.prepare(`
    INSERT INTO projects (title, slug, summary, description, tech_stack_json, highlights_json, live_url, repo_url, accent_color, featured, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const proj of DEFAULT_SEED.projects) {
    insertProject.run(
      proj.title,
      proj.slug,
      proj.summary,
      proj.description,
      JSON.stringify(proj.tech_stack),
      JSON.stringify(proj.highlights),
      proj.live_url,
      proj.repo_url,
      proj.accent_color,
      proj.featured,
      proj.sort_order
    );
  }

  const insertExp = db.prepare(`
    INSERT INTO experiences (company, role, period, location, description, achievements_json, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const exp of DEFAULT_SEED.experiences) {
    insertExp.run(
      exp.company,
      exp.role,
      exp.period,
      exp.location,
      exp.description,
      JSON.stringify(exp.achievements),
      exp.sort_order
    );
  }

  const insertSkill = db.prepare(`
    INSERT INTO skills (name, category, level, sort_order)
    VALUES (?, ?, ?, ?)
  `);
  for (const sk of DEFAULT_SEED.skills) {
    insertSkill.run(sk.name, sk.category, sk.level, sk.sort_order);
  }

  const insertFaq = db.prepare(`
    INSERT INTO faqs (question, answer, tags_json, sort_order)
    VALUES (?, ?, ?, ?)
  `);
  for (const faq of DEFAULT_SEED.faqs) {
    insertFaq.run(faq.question, faq.answer, JSON.stringify(faq.tags), faq.sort_order);
  }
}

export function seedIfEmpty() {
  const existing = db
    .prepare('SELECT id, full_name, shipped_projects, social_links_json FROM profile WHERE id = 1')
    .get();
  if (!existing) {
    insertSeedData();
    return true;
  }

  if (existing.full_name === 'Alex Rivera') {
    db.exec(`
      DELETE FROM profile;
      DELETE FROM projects;
      DELETE FROM experiences;
      DELETE FROM skills;
      DELETE FROM faqs;
      DELETE FROM visitor_questions;
    `);
    insertSeedData();
    return true;
  }

  // Upgrade legacy v1 seed (generic GitHub/LinkedIn links) while keeping visitor_questions & chat history
  const hasLegacyLinkedIn = String(existing.social_links_json || '').includes('linkedin.com/in/divyrakshit"');
  if (existing.full_name === 'Divy Rakshit Chaudhary' && hasLegacyLinkedIn) {
    const p = DEFAULT_SEED.profile;
    db.exec('BEGIN');
    try {
      db.prepare(`
        UPDATE profile SET
          headline = ?, tagline = ?, bio = ?, shipped_projects = ?,
          social_links_json = ?, starter_prompts_json = ?, updated_at = datetime('now')
        WHERE id = 1
      `).run(
        p.headline,
        p.tagline,
        p.bio,
        p.shipped_projects,
        JSON.stringify(p.social_links),
        JSON.stringify(p.starter_prompts)
      );
      db.exec('DELETE FROM projects; DELETE FROM experiences; DELETE FROM skills; DELETE FROM faqs;');
      insertPortfolioItems();
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
    return true;
  }

  // Upgrade HCLTech description to Core .NET Full Stack Developer if legacy support text is present
  const hclRow = db.prepare("SELECT id, description FROM experiences WHERE company = 'HCLTech' LIMIT 1").get();
  if (hclRow && String(hclRow.description || '').includes('Supporting enterprise application development')) {
    const p = DEFAULT_SEED.profile;
    const hclSeed = DEFAULT_SEED.experiences[0];
    db.exec('BEGIN');
    try {
      db.prepare(`
        UPDATE profile SET headline = ?, bio = ?, availability_text = ?, updated_at = datetime('now') WHERE id = 1
      `).run(p.headline, p.bio, p.availability_text);
      db.prepare(`
        UPDATE experiences SET role = ?, description = ?, achievements_json = ? WHERE id = ?
      `).run(hclSeed.role, hclSeed.description, JSON.stringify(hclSeed.achievements), hclRow.id);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
    return true;
  }

  return false;
}
