from __future__ import annotations

from app.services.rag import upsert_knowledge


def build_docs():
    docs = []
    modules = [
        (
            "module-1",
            "Foundations of Generative and Agentic AI",
            [
                "Generative AI Fundamentals",
                "AI Chatbots: Past, Present, and Future",
                "Cost-Optimized Models and Performance Trade-Offs",
                "Exploring Multimedia and Language Interaction Models",
                "Advanced Applications of Generative AI Tools",
            ],
        ),
        (
            "module-2",
            "The Rise of Agentic AI and Emerging Platforms",
            [
                "Emerging Agentic Platforms",
                "Vibe Living",
                "Single vs. Multi-Agent Architectures",
                "Open-Source vs. Closed-Source AI Systems",
            ],
        ),
        (
            "module-3",
            "Connecting Agents to Digital Ecosystems",
            [
                "Building Agents into Existing Workflows",
                "Integrating Generative and Agentic AI with Existing Systems",
                "Spotify MCP and Edge Cases of Agent Integration",
                "Empathy and Response-Tuning for Customer-Facing Agents",
            ],
        ),
        (
            "module-4",
            "Agent Risks, Disinformation, and Systemic Impact",
            [
                "Cybersecurity Risks",
                "Cybersecurity for Agent Ecosystems",
                "Agent Perception Limitations",
                "Error Correction",
            ],
        ),
        (
            "module-5",
            "AI Agents by Business Function",
            [
                "Maturity Cycle of Agentic Implementation",
                "AI for Product Development",
                "HR Bots, Finance Advisors, IT Copilots",
                "Centralized vs Embedded Agent Architecture",
            ],
        ),
        (
            "module-6",
            "The Last Mile - From Pilot to Practice",
            [
                "Voice Agents",
                "Last-mile Integration Challenges",
                "Change Management",
                "Monitoring Agent Performance",
            ],
        ),
        (
            "module-7",
            "Governance, Compliance, and Agent Testing",
            [
                "GDPR, CCPA, HIPAA, AI Regulations",
                "Testing and Sandboxing",
                "Safety Guardrails",
                "Compliance Documentation",
            ],
        ),
        (
            "module-8",
            "Strategy Capstone",
            [
                "Strategic Roadmap Development",
                "Team Structure and Vendor Selection",
                "Organizational Culture",
                "Technical Enablers",
                "Maturity Assessment",
                "Change Management",
            ],
        ),
    ]

    for mid, title, lessons in modules:
        docs.append(
            {
                "id": f"{mid}:overview",
                "text": f"{mid} — {title}. Lessons: " + "; ".join(lessons),
                "metadata": {"type": "module", "module_id": mid, "title": title},
            }
        )

    faqs = [
        (
            "faq:python",
            "Do I need Python? Python helps for automation and tooling, but the program includes pathways for non-technical learners and leaders.",
        ),
        (
            "faq:beginner",
            "Is it beginner-friendly? Yes. Beginners start with foundations and progress toward agentic systems, governance, and strategy.",
        ),
        (
            "faq:governance",
            "Why governance? Production AI requires compliance, testing, and safety guardrails—governance is essential for enterprise adoption.",
        ),
    ]
    for fid, text in faqs:
        docs.append({"id": fid, "text": text, "metadata": {"type": "faq"}})

    return docs


def main():
    docs = build_docs()
    upsert_knowledge(docs)
    print(f"Seeded {len(docs)} documents into Chroma.")


if __name__ == "__main__":
    main()

