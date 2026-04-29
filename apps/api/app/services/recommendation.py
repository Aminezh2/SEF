from __future__ import annotations

from dataclasses import dataclass

from app.schemas import QuestionnaireIn


@dataclass(frozen=True)
class RecommendationResult:
    recommended_module_ids: list[str]
    module_scores: dict[str, float]
    skill_gaps: list[str]
    roadmap: list[dict]


def recommend(q: QuestionnaireIn) -> RecommendationResult:
    """
    Deterministic scoring-based recommender.
    (Later we can upgrade to learned models without changing API shape.)
    """
    scores = {f"module-{i}": 0.0 for i in range(1, 9)}

    # Level-based priors
    if q.technical_level == "Beginner":
        scores["module-1"] += 3
        scores["module-2"] += 1
    elif q.technical_level == "Intermediate":
        scores["module-2"] += 2
        scores["module-3"] += 2
        scores["module-1"] += 1
    else:  # Advanced
        scores["module-4"] += 2
        scores["module-3"] += 2
        scores["module-7"] += 1

    # Goal mapping
    goal_to_modules = {
        "AI career": ["module-1", "module-2", "module-3"],
        "Automation": ["module-3", "module-6"],
        "AI agents": ["module-2", "module-3", "module-6"],
        "Business transformation": ["module-5", "module-6", "module-8"],
        "Cybersecurity": ["module-4", "module-7"],
        "Product development": ["module-5", "module-3", "module-6"],
    }
    for g in q.goals:
        for mid in goal_to_modules.get(g, []):
            scores[mid] += 2

    # Role mapping
    role_to_modules = {
        "Student": ["module-1", "module-2"],
        "Developer": ["module-2", "module-3", "module-6"],
        "Entrepreneur": ["module-5", "module-8", "module-6"],
        "Manager": ["module-5", "module-7", "module-8"],
        "HR": ["module-5", "module-7"],
        "IT Support": ["module-3", "module-6", "module-7"],
    }
    for mid in role_to_modules.get(q.user_type, []):
        scores[mid] += 1.5

    # Skill gaps (simple heuristics)
    gaps: list[str] = []
    if not q.used_chatgpt:
        gaps.append("Prompting basics and evaluation habits")
    if not q.knows_python:
        gaps.append("Python fundamentals for automation and tooling")
    if not q.built_ai_projects:
        gaps.append("Hands-on project workflow: data → model → deploy → monitor")

    # Recommend top modules and build a simple roadmap
    ranked = sorted(scores.items(), key=lambda kv: kv[1], reverse=True)
    recommended = [mid for mid, _ in ranked[:5]]

    roadmap = []
    week = 1
    for mid in recommended:
        roadmap.append(
            {
                "week": week,
                "focus": mid,
                "outcome": "Complete key lessons and summarize practical takeaways.",
            }
        )
        week += 1
    roadmap.append(
        {
            "week": week,
            "focus": "capstone",
            "outcome": "Draft your roadmap, guardrails, and measurement plan.",
        }
    )

    return RecommendationResult(
        recommended_module_ids=recommended,
        module_scores=scores,
        skill_gaps=gaps,
        roadmap=roadmap,
    )

