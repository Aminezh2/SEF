export type Difficulty = "Beginner" | "Intermediate" | "Advanced" | "All levels";

export type ProgramModule = {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  lessons: string[];
};

export const PROGRAM_MODULES: ProgramModule[] = [
  {
    id: "module-1",
    title: "Foundations of Generative and Agentic AI",
    description:
      "Build durable mental models for modern GenAI systems and the shift toward agentic workflows.",
    difficulty: "Beginner",
    lessons: [
      "Generative AI Fundamentals",
      "AI Chatbots: Past, Present, and Future",
      "Cost-Optimized Models and Performance Trade-Offs",
      "Exploring Multimedia and Language Interaction Models",
      "Advanced Applications of Generative AI Tools",
    ],
  },
  {
    id: "module-2",
    title: "The Rise of Agentic AI and Emerging Platforms",
    description:
      "Understand agentic platforms, architectures, and the practical trade-offs of building with open vs closed ecosystems.",
    difficulty: "Intermediate",
    lessons: [
      "Emerging Agentic Platforms",
      "Vibe Living",
      "Single vs. Multi-Agent Architectures",
      "Open-Source vs. Closed-Source AI Systems",
    ],
  },
  {
    id: "module-3",
    title: "Connecting Agents to Digital Ecosystems",
    description:
      "Learn how to connect agents to tools, systems, and workflows—handling edge cases, empathy, and response tuning.",
    difficulty: "Intermediate",
    lessons: [
      "Building Agents into Existing Workflows",
      "Integrating Generative and Agentic AI with Existing Systems",
      "Spotify MCP and Edge Cases of Agent Integration",
      "Empathy and Response-Tuning for Customer-Facing Agents",
    ],
  },
  {
    id: "module-4",
    title: "Agent Risks, Disinformation, and Systemic Impact",
    description:
      "Identify security and systemic risks in agent ecosystems, including perception limits and correction strategies.",
    difficulty: "Advanced",
    lessons: [
      "Cybersecurity Risks",
      "Cybersecurity for Agent Ecosystems",
      "Agent Perception Limitations",
      "Error Correction",
    ],
  },
  {
    id: "module-5",
    title: "AI Agents by Business Function",
    description:
      "Map agentic opportunities by function and choose architectures aligned with organizational maturity.",
    difficulty: "All levels",
    lessons: [
      "Maturity Cycle of Agentic Implementation",
      "AI for Product Development",
      "HR Bots, Finance Advisors, IT Copilots",
      "Centralized vs Embedded Agent Architecture",
    ],
  },
  {
    id: "module-6",
    title: "The Last Mile — From Pilot to Practice",
    description:
      "Operationalize agents with voice, integration constraints, change management, and performance monitoring.",
    difficulty: "All levels",
    lessons: [
      "Voice Agents",
      "Last-mile Integration Challenges",
      "Change Management",
      "Monitoring Agent Performance",
    ],
  },
  {
    id: "module-7",
    title: "Governance, Compliance, and Agent Testing",
    description:
      "Design policies and guardrails, build testing and sandboxing practices, and ship compliance documentation.",
    difficulty: "All levels",
    lessons: [
      "GDPR, CCPA, HIPAA, AI Regulations",
      "Testing and Sandboxing",
      "Safety Guardrails",
      "Compliance Documentation",
    ],
  },
  {
    id: "module-8",
    title: "Strategy Capstone",
    description:
      "Deliver a strategic roadmap, maturity assessment, team structure, and technical enablers that survive contact with reality.",
    difficulty: "All levels",
    lessons: [
      "Strategic Roadmap Development",
      "Team Structure and Vendor Selection",
      "Organizational Culture",
      "Technical Enablers",
      "Maturity Assessment",
      "Change Management",
    ],
  },
];

