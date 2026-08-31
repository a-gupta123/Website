export const RESUME = {
  name: "Aryan Gupta",
  initials: "AG",
  tagline: "Math + CS @ Carnegie Mellon",
  status: "Open to software engineering internships",
  email: "aryangup@andrew.cmu.edu",
  github: "https://github.com/a-gupta123",
  linkedin: "https://www.linkedin.com/in/aryangupta111/",
  blurb:
    "I build reliable software across artificial intelligence, systems, and quantitative computing.",
};

export const SECTIONS = [
  {
    id: "about",
    title: "About",
    coinLabel: "About",
    kicker: "Chapter 01",
    summary: "CMU student at the intersection of math, systems, and AI.",
    paragraphs: [
      "I am an undergraduate at Carnegie Mellon University pursuing a B.S. in Mathematical Sciences with an Additional Major in Computer Science.",
      "My interests include software engineering, systems programming, artificial intelligence, quantitative finance, and high-performance computing. I like turning difficult technical problems into measurable, efficient systems — from OCR pipelines and allocators to concurrent networking and quantitative models.",
    ],
    facts: [
      { label: "GPA", value: "3.9" },
      { label: "School", value: "Carnegie Mellon" },
      { label: "Grad", value: "May 2028" },
      { label: "Focus", value: "AI / Systems / Quant" },
    ],
  },
  {
    id: "education",
    title: "Education",
    coinLabel: "School",
    kicker: "Chapter 02",
    summary: "Mathematical Sciences with an additional major in Computer Science.",
    school: {
      name: "Carnegie Mellon University",
      degree: "B.S. Mathematical Sciences",
      extra: "Additional Major in Computer Science",
      dates: "Expected May 2028",
      gpa: "3.9 GPA",
    },
    focus: [
      "Advanced systems programming",
      "AI document pipelines",
      "Quantitative research tooling",
      "Full-stack product engineering",
    ],
  },
  {
    id: "experience",
    title: "Experience",
    coinLabel: "Work",
    kicker: "Chapter 03",
    summary: "Software engineering internships and research.",
    jobs: [
      {
        company: "Mphasis AI",
        role: "Software Engineering Intern",
        place: "New York, NY",
        dates: "May 2026 — August 2026",
        tech: ["Python", "Qwen", "Tesseract", "PaddleOCR", "Pandas"],
        bullets: [
          "Built an end-to-end document-boundary detection pipeline combining Qwen vision-language models with Tesseract and PaddleOCR for large multi-page PDFs.",
          "Compared Qwen-only, Qwen + Tesseract, and Qwen + PaddleOCR to balance accuracy, recall, and speed.",
          "Designed an OCR flagging path that sends only low-confidence pages to PaddleOCR.",
          "Automated evaluation against labeled ground truth (accuracy, precision, recall, F1, FP/FN) and optimized rendering, OCR, and inference across hundreds of pages.",
        ],
      },
      {
        company: "Rowan University",
        role: "Research Intern — Physics and Astronomy",
        place: "",
        dates: "December 2023 — December 2024",
        tech: ["Data Analysis", "Electrochemical Materials"],
        bullets: [
          "Analyzed electrochemical datasets to quantify variability, signal stability, and trends across repeated trials.",
          "Contributed to research on LaF₃ microsensors, WO₃ electrochromic films, and LiFePO₄ thin-film materials.",
          "Synthesized findings from 20+ publications and wrote a standard operating procedure for future researchers.",
        ],
      },
    ],
  },
  {
    id: "projects",
    title: "Projects",
    coinLabel: "Builds",
    kicker: "Chapter 04",
    summary: "AI pipelines, systems software, and quantitative tools.",
    items: [
      {
        title: "Intelligent Document Boundary Detection",
        category: "AI",
        result: "~0.85 F1",
        description:
          "Evaluated Qwen, Tesseract, and PaddleOCR pipelines for splitting multi-page PDF batches into logical documents.",
        tech: ["Python", "Qwen", "Tesseract", "PaddleOCR"],
      },
      {
        title: "Dynamic Memory Allocator",
        category: "Systems",
        result: "Segregated free lists",
        description:
          "Custom C allocator with size-class lists, splitting, coalescing, and utilization/throughput tradeoffs.",
        tech: ["C", "Linux", "GDB"],
      },
      {
        title: "Concurrent Web Proxy & Cache",
        category: "Systems",
        result: "Thread-safe LRU",
        description:
          "Multithreaded HTTP proxy with mutexes, reference counting, and LRU eviction for concurrent clients.",
        tech: ["C", "Pthreads", "HTTP"],
      },
      {
        title: "Unix Shell",
        category: "Systems",
        result: "Job control",
        description:
          "Unix-style shell with foreground/background jobs and SIGCHLD, SIGINT, and SIGTSTP handling.",
        tech: ["C", "Unix", "Signals"],
      },
      {
        title: "Monte Carlo Option Pricer",
        category: "Quant",
        result: "GBM simulation",
        description:
          "European option pricing under geometric Brownian motion, checked against analytical benchmarks.",
        tech: ["Python", "NumPy"],
      },
      {
        title: "Moving Average Backtester",
        category: "Quant",
        result: "vs buy-and-hold",
        description:
          "Signal generation, returns, and benchmark comparison for moving-average strategies on historical data.",
        tech: ["Python", "Pandas"],
      },
    ],
  },
  {
    id: "skills",
    title: "Skills",
    coinLabel: "Stack",
    kicker: "Chapter 05",
    summary: "Languages, systems, AI/data, and tools.",
    categories: [
      {
        title: "Languages",
        skills: ["Python", "C", "C++", "Java", "SQL", "SML", "Assembly", "TypeScript", "JavaScript"],
      },
      {
        title: "Systems",
        skills: ["Linux", "Memory Management", "Concurrency", "Networking", "Processes", "Signals", "Debugging"],
      },
      {
        title: "AI and Data",
        skills: ["Qwen", "OCR", "PaddleOCR", "Tesseract", "Pandas", "NumPy", "Jupyter"],
      },
      {
        title: "Web and Tools",
        skills: ["React", "Next.js", "Tailwind CSS", "Git", "GitHub", "GDB", "VS Code"],
      },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    coinLabel: "Hello",
    kicker: "Chapter 06",
    summary: "Let’s build something technically ambitious.",
    note: "Interested in software engineering, AI, systems, or quantitative technology? I’d love to connect.",
    links: [
      { label: "Email", href: "mailto:aryangup@andrew.cmu.edu", display: "aryangup@andrew.cmu.edu" },
      { label: "GitHub", href: "https://github.com/a-gupta123", display: "github.com/a-gupta123" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/aryangupta111/", display: "linkedin.com/in/aryangupta111" },
    ],
  },
];

export const SECTION_IDS = SECTIONS.map((section) => section.id);
