export const profile = {
  name: "Amey Pandit",
  location: "Mumbai, India",
  email: "amey.pandit01@gmail.com",
  github: "https://github.com/panditamey",
  linkedin: "https://linkedin.com/in/ameypandit",
  // Set to a public resume URL to show the Resume button in the navbar.
  resume: "",
};

export const navLinks = [
  { id: "work", title: "Work" },
  { id: "experience", title: "Experience" },
  { id: "skills", title: "Skills" },
  { id: "blog", title: "Blog" },
  { id: "contact", title: "Contact" },
];

export const projects = [
  {
    name: "TrackMem",
    context: "Open source, PyTorch",
    description:
      "Tracks small, fast objects such as shuttlecocks and tennis balls. It remembers how they were moving, so it copes better when they blur or leave the frame.",
    result: "0.931 F1 on badminton, against 0.915 for TrackNetV5 trained the same way",
    link: {
      label: "See the code",
      href: "https://github.com/panditamey/TrackMem",
    },
    tags: ["PyTorch", "Object tracking", "Learned memory"],
  },
  {
    name: "FlareX",
    context: "Sportz Interactive",
    description:
      "One gamification engine for many games: scoring, live leaderboards, levels and rewards. Rules live in JSON, so non-engineers can change them without a deploy.",
    result: "Ran fan games for the ICC Women's T20 World Cup 2026",
    tags: ["Multi-tenant", "Real-time", "Rules engine"],
  },
  {
    name: "AI Auto-Commentary",
    context: "Sportz Interactive",
    description:
      "Vision and language models that write live match commentary, grounded in past commentary. One person now covers what took several.",
    result: "86% accurate, used for Google, Microsoft, Dream11 and FanCode",
    tags: ["VLMs", "LLMs", "Grounding"],
  },
  {
    name: "AI Auto-Scoring",
    context: "Sportz Interactive, team lead",
    description:
      "Reads football and cricket broadcasts as they air and turns the video into more than 80 scoring data points.",
    result: "Over 85% accuracy, with fewer manual scorers",
    tags: ["YOLOv8", "Pose estimation", "OCR"],
  },
  {
    name: "CricMate",
    context: "SI Hackathon 2025, team of four",
    description:
      "Spots wickets and boundaries in raw video, cuts the highlights, then narrates them in several languages with a cloned voice.",
    result: "1st runner-up, pitched to IPL franchise leaders",
    link: {
      label: "Read the post",
      href: "https://www.linkedin.com/posts/ameypandit_proud-to-share-that-our-team-secured-1st-activity-7364714356900585476-XNGJ",
    },
    tags: ["Computer vision", "Voice cloning", "Multilingual"],
  },
];

export const experiences = [
  {
    title: "Software Development Engineer, AI R&D",
    company: "Uptiq",
    place: "Pune",
    date: "Mar 2026 – Present",
    summary: "Sole engineer on several systems in the Qore agent platform.",
    points: [
      "Agent planning, context compaction and self-improving evals: 70% lower latency, 30–40% less context",
      "Fine-tuned dense and mixture-of-experts models for regulated industries",
      "Created custom benchmarks to test them",
      "Ran vLLM and SGLang in production across several clouds, with multi-LoRA serving",
      "Trained guardrail and PII-redaction models",
      "GraphRAG search across Neo4j and vector stores",
      "Code scanning that keeps AI-written code within safe limits",
    ],
  },
  {
    title: "Associate, AI/ML Development",
    company: "Sportz Interactive",
    place: "Mumbai",
    date: "Jul 2024 – Mar 2026",
    summary: "Joined straight from campus and built AI for live sport, from training data to deployment.",
    points: [
      "FlareX, Auto-Commentary and Auto-Scoring, shown above",
      "Automatic reframing of widescreen footage for reels and stories",
      "Multi-GPU training and parallel inference that scaled 200% better",
    ],
  },
  {
    title: "Jr. Project Technical Assistant",
    company: "e-Yantra, IIT Bombay",
    place: "Mumbai",
    date: "May – Sep 2023",
    summary: "Shipped two field apps, one for farms and one for water.",
    points: [
      "On-device pest detection at about 95% accuracy",
      "Water-resource mapping with live location data",
    ],
  },
];

export const internships = [
  { company: "AsTheTech", role: "Software development", date: "2023" },
  { company: "Techq Konnect", role: "Android development", date: "2021" },
];

export const education = [
  {
    school: "University of Mumbai",
    course: "B.E. Information Technology, GPA 9.49/10",
    date: "2020 – 2024",
  },
  {
    school: "IIT Kharagpur",
    course: "Postgraduate certification, AI and ML",
    date: "2026 – Present",
  },
];

export const awards = [
  "Value Star, Innovation 2025",
  "GEM award, twice",
  "MVP",
  "1st runner-up, SI Hackathon 2025",
];

export const skills = [
  {
    group: "AI and ML",
    items: ["PyTorch", "TensorFlow", "Hugging Face", "LangChain", "LangGraph", "RAG", "Agents", "DeepEval", "vLLM", "SGLang", "LoRA"],
  },
  {
    group: "Computer vision",
    items: ["OpenCV", "YOLOv8", "ViT", "CNNs", "VLMs", "Distributed training"],
  },
  {
    group: "Backend",
    items: ["Python", "TypeScript", "FastAPI", "Fastify", "Node.js", "Next.js"],
  },
  {
    group: "Cloud",
    items: ["AWS", "Docker", "Kubernetes", "CI/CD", "Linux"],
  },
  {
    group: "Data",
    items: ["PostgreSQL", "MongoDB", "DynamoDB", "Redis", "BullMQ", "Neo4j", "ChromaDB"],
  },
];
