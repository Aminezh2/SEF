from __future__ import annotations

from app.models import Module

MODULES = [
    (
        1,
        "Foundations of Generative and Agentic AI",
        "Build durable mental models for modern GenAI systems and agentic workflows.",
        "Beginner",
    ),
    (
        2,
        "The Rise of Agentic AI and Emerging Platforms",
        "Understand agentic platforms, architectures, and open vs closed ecosystem trade-offs.",
        "Intermediate",
    ),
    (
        3,
        "Connecting Agents to Digital Ecosystems",
        "Connect agents to tools, workflows, and enterprise systems with reliability and empathy.",
        "Intermediate",
    ),
    (
        4,
        "Agent Risks, Disinformation, and Systemic Impact",
        "Identify cybersecurity and systemic risks in agent ecosystems and mitigation patterns.",
        "Advanced",
    ),
    (
        5,
        "AI Agents by Business Function",
        "Map agent opportunities by function and architecture choices by organizational maturity.",
        "All levels",
    ),
    (
        6,
        "The Last Mile — From Pilot to Practice",
        "Operationalize agents with integration, change management, and monitoring practices.",
        "All levels",
    ),
    (
        7,
        "Governance, Compliance, and Agent Testing",
        "Implement testing, safety guardrails, compliance workflows, and policy controls.",
        "All levels",
    ),
    (
        8,
        "Strategy Capstone",
        "Deliver an enterprise AI roadmap with team structure, technical enablers, and maturity assessment.",
        "All levels",
    ),
]


def seed_modules(db) -> int:
    created = 0
    for mid, title, description, difficulty in MODULES:
        exists = db.query(Module).filter(Module.id == mid).one_or_none()
        if exists:
            exists.title = title
            exists.description = description
            exists.difficulty = difficulty
        else:
            db.add(
                Module(
                    id=mid,
                    title=title,
                    description=description,
                    difficulty=difficulty,
                )
            )
            created += 1
    db.commit()
    return created

