// Single source of truth. Every fact below comes from Akash's résumé (public/Akash-S-Resume.pdf).

export const profile = {
  name: "Akash S",
  role: "Full Stack Developer",
  employer: "8Stone Villas B.V.",
  statement: "Full-stack developer building AI agents, retrieval systems, web platforms and REST APIs.",
  /** Rotates through the hero headline. */
  builds: ["AI agents", "retrieval systems", "web platforms", "REST APIs", "threat detection"],
  email: "akashreddy7102m@gmail.com",
  linkedin: "https://www.linkedin.com/in/akashs1503/",
  github: "https://github.com/Akash-reddy-s",
  resume: "/Akash-S-Resume.pdf",
  timeZone: "Asia/Kolkata",
  /** Local hours (24h) in which the availability badge says "reachable". */
  reachable: { from: 9, to: 22 },
  industrySince: { year: 2025, month: 5, label: "May 2025" },
};

export const about = {
  title: "Tester first, builder since.",
  lead: "I started out breaking things on purpose: testing large financial datasets, one SQL query at a time. Now I build. I am a full-stack developer at 8Stone Villas B.V., shipping React, Python and PostgreSQL with an international team.",
  principles: [
    {
      title: "Check the data before trusting it",
      body: "Six months at Intain Technologies went into validating large-scale financial data for accuracy, consistency and anomalies.",
    },
    {
      title: "An answer should show its source",
      body: "My document assistant points each response to the document it came from. My research agent writes reports backed by citations.",
    },
    {
      title: "Slow work belongs in a queue",
      body: "Long-running jobs go to Celery and Redis, so the API is always free to answer the next request.",
    },
  ],
  offDuty:
    "Off the clock, I lead cricket teams. We have won multiple regional tournaments, and I have been top run-scorer and top wicket-taker along the way.",
};

export type System = "rag" | "agent" | "food" | "threat";

export type Project = {
  id: System;
  title: string;
  short: string;
  year: number;
  summary: string;
  outcome: string;
  /** Phases of the 3D loop, lit in time with it. Their timing is in Systems.tsx. */
  beats: string[];
  /** Architecture, in the order data moves through it. */
  flow: { name: string; detail: string }[];
  points: string[];
  stack: string[];
  /** The résumé lists no project links. Add them here and they render in the card and the case study. */
  links?: { live?: string; github?: string };
};

export const projects: Project[] = [
  {
    id: "rag",
    title: "Multimodal Document & RAG Assistant",
    short: "RAG Assistant",
    year: 2026,
    summary: "Ask a question of documents that mix text, tables and images, and get an answer that names its source.",
    outcome: "Grounded responses with document-level source references",
    beats: ["Read", "Split", "Retrieve", "Answer"],
    flow: [
      { name: "Read", detail: "OCR pulls content out of text, tables and images." },
      { name: "Split", detail: "Documents are chunked and embedded as vectors." },
      { name: "Retrieve", detail: "Vector search finds the context relevant to the question." },
      { name: "Answer", detail: "An LLM-based QA pipeline responds and cites the source document." },
    ],
    points: [
      "Built a multimodal RAG system to extract and query information from documents containing text, tables, and images.",
      "Implemented OCR, document chunking, embeddings, and vector search for relevant context retrieval.",
      "Integrated an LLM-based QA pipeline to generate grounded responses with document-level source references.",
    ],
    stack: ["Python", "RAG", "LLMs", "LangChain", "OCR", "Data Extraction", "Hugging Face", "Qdrant", "Ollama"],
  },
  {
    id: "agent",
    title: "Autonomous AI Research Agent",
    short: "Research Agent",
    year: 2026,
    summary: "Give it a research question. It plans the sub-tasks, searches the web, weighs the sources and writes the report.",
    outcome: "Structured, citation-backed reports drawn from multiple sources",
    beats: ["Decompose", "Gather", "Evaluate", "Report"],
    flow: [
      { name: "Decompose", detail: "The question is broken into sub-tasks." },
      { name: "Gather", detail: "LLM tool calling runs web search for each one." },
      { name: "Evaluate", detail: "Sources are assessed, then retrieved semantically." },
      { name: "Report", detail: "Findings are synthesized into a structured report with citations." },
    ],
    points: [
      "Developed an agentic AI system that decomposes research questions into sub-tasks and autonomously gathers relevant information.",
      "Implemented LLM tool calling, web search, source evaluation, and semantic retrieval to improve research accuracy.",
      "Generated structured, citation-backed reports by synthesizing information from multiple sources.",
    ],
    stack: ["Python", "LangGraph", "LangChain", "LLMs", "RAG", "FAISS", "FastAPI", "Streamlit"],
  },
  {
    id: "food",
    title: "College Food Ordering Platform",
    short: "Food Ordering",
    year: 2025,
    summary: "One platform, two sides: students find restaurants, order and pay from a wallet while operators run their menus.",
    outcome: "Full ordering and menu-management workflows for customers and operators",
    beats: ["Discover", "Order", "Pay", "Feedback"],
    flow: [
      { name: "Interfaces", detail: "React.js front ends for customers and for restaurant operators." },
      { name: "Services", detail: "RESTful backend services in Django." },
      { name: "Data", detail: "MongoDB holds users, restaurants, orders and transactions." },
    ],
    points: [
      "Built a full-stack web application for restaurant discovery, food ordering, wallet management, and feedback.",
      "Developed RESTful backend services with Django and integrated MongoDB for user, restaurant, order, and transaction data.",
      "Implemented React.js interfaces for customers and restaurant operators, covering ordering and menu-management workflows.",
    ],
    stack: ["React.js", "Django", "MongoDB", "REST APIs"],
  },
  {
    id: "threat",
    title: "Cyber Security Threat Detection",
    short: "Threat Detection",
    year: 2025,
    summary: "Three families of model trained on the same problem, compared head to head to find threats.",
    outcome: "Better detection accuracy through feature selection and training",
    beats: ["Select features", "Train", "Compare"],
    flow: [
      { name: "Select", detail: "Feature selection decides what the models see." },
      { name: "Train", detail: "Random Forest, SVM and Neural Networks are trained on the same task." },
      { name: "Compare", detail: "Results are compared, and the training process is tuned." },
    ],
    points: [
      "Developed a system to detect cyber security threats using machine learning techniques.",
      "Implemented and compared various ML algorithms such as Random Forest, SVM, and Neural Networks.",
      "Improved detection accuracy by optimizing feature selection and training processes.",
    ],
    stack: ["Machine Learning", "Random Forest", "SVM", "Neural Networks"],
  },
];

export type Role = {
  title: string;
  org: string;
  period: string;
  summary?: string;
  points: string[];
  stack: string[];
  /** Phrases highlighted in the points. */
  marks: string[];
};

/** Oldest first. The résumé lists one set of 8Stone bullets, under the internship. Keep 8Stone entries about the craft, never about the product. */
export const roles: Role[] = [
  {
    title: "Data Test Engineer Intern",
    org: "Intain Technologies",
    period: "May 2025 – Nov 2025",
    points: [
      "Validated large-scale financial datasets to ensure data accuracy, consistency, and integrity.",
      "Developed and executed SQL queries for data verification, validation, and anomaly detection.",
      "Assisted in automating testing workflows, improving the efficiency of data quality checks.",
      "Performed quality assurance and functional testing across data-driven fintech applications.",
    ],
    stack: ["SQL"],
    marks: ["large-scale financial datasets", "SQL queries", "automating testing workflows", "quality assurance"],
  },
  {
    title: "Full Stack Developer Intern",
    org: "8Stone Villas B.V.",
    period: "Nov 2025 – May 2026",
    points: [
      "Developed full-stack applications using React.js, Python, Flask, and PostgreSQL.",
      "Built AI-driven workflows into full-stack applications.",
      "Implemented REST APIs and asynchronous processing using Celery and Redis.",
      "Optimized application performance and collaborated with international teams to deliver production-ready features.",
    ],
    stack: ["React.js", "Python", "Flask", "PostgreSQL", "REST APIs", "Celery", "Redis"],
    marks: ["React.js", "Python", "Flask", "PostgreSQL", "AI-driven workflows", "REST APIs", "Celery", "Redis", "production-ready"],
  },
  {
    title: "Full Stack Developer",
    org: "8Stone Villas B.V.",
    period: "May 2026 – Present",
    summary: "Stayed on as a developer after a six-month internship.",
    points: [],
    stack: [],
    marks: [],
  },
];

export const education = {
  degree: "B.Tech, Artificial Intelligence & Data Science",
  school: "SIMATS Engineering",
  year: 2026,
  cgpa: "8.32",
  scale: "10.00",
};

export const certifications = [
  { title: "Google AI Fundamentals", issuer: "Coursera", year: 2026 },
  { title: "AI Full Stack Development Bootcamp", issuer: "HCL Technologies", year: 2026 },
  { title: "Introduction to Cloud Computing", issuer: "Coursera & AWS Skill Builder", year: 2025 },
  { title: "Python Full Stack Development", issuer: "Hejex Technologies", year: 2024 },
];

export const skills: { group: string; items: string[] }[] = [
  {
    group: "AI & ML",
    items: [
      "RAG", "LLMs", "OCR", "NLP", "Machine Learning", "Data Extraction", "LangChain", "LangGraph",
      "Hugging Face", "Ollama", "Random Forest", "SVM", "Neural Networks",
    ],
  },
  {
    group: "Full-stack",
    items: [
      "Python", "React.js", "JavaScript", "Django", "Flask", "FastAPI", "REST APIs", "Streamlit",
      "HTML5", "CSS3", "Bootstrap",
    ],
  },
  { group: "Data & infra", items: ["SQL", "PostgreSQL", "MongoDB", "Qdrant", "FAISS", "Celery", "Redis"] },
  { group: "Tools & other", items: ["Git", "GitHub", "C", "C++", "R", "Unity", "VR Development"] },
];

/** Where a skill was actually used: the four projects and the two companies. */
export const evidence = [
  ...projects.map((p) => ({ name: p.short, kind: `Project, ${p.year}`, stack: p.stack })),
  ...[...new Set(roles.map((r) => r.org))].map((org) => ({
    name: org,
    kind: "Work",
    stack: roles.filter((r) => r.org === org).flatMap((r) => r.stack),
  })),
];

/** Every résumé line, with its source. The hero index shows them and the RAG demo searches them. */
export const entries = [
  ...projects.flatMap((p) =>
    [...p.points, `Built with ${p.stack.join(", ")}.`].map((text) => ({ text, source: `${p.short}, ${p.year}` })),
  ),
  ...roles.flatMap((r) => r.points.map((text) => ({ text, source: `${r.org}, ${r.period}` }))),
  { text: `${education.degree}. CGPA ${education.cgpa} out of ${education.scale}.`, source: `${education.school}, ${education.year}` },
  ...certifications.map((c) => ({ text: `${c.title} certification.`, source: `${c.issuer}, ${c.year}` })),
];
