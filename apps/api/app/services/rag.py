from __future__ import annotations

import json
import re
from typing import Any
from urllib.request import Request, urlopen

from langchain_openai import ChatOpenAI
from langchain_community.chat_models import ChatOllama
from langchain_community.utilities import DuckDuckGoSearchAPIWrapper
from youtube_transcript_api import YouTubeTranscriptApi

from app.core.config import settings
from app.seed_modules import MODULES


# ─── helpers ──────────────────────────────────────────────────────────────────

def _get_llm():
    provider = (settings.AI_PROVIDER or "").lower()
    if provider == "ollama":
        model = settings.OLLAMA_CHAT_MODEL or "llama3.2:3b"
        return ChatOllama(base_url=settings.OLLAMA_BASE_URL, model=model, temperature=0.2)
    elif settings.OPENAI_API_KEY:
        return ChatOpenAI(model=settings.OPENAI_MODEL or "gpt-4o-mini", temperature=0.2)
    else:
        model = settings.OLLAMA_CHAT_MODEL or "llama3.2:3b"
        return ChatOllama(base_url=settings.OLLAMA_BASE_URL, model=model, temperature=0.2)


def _extract_video_id(url: str) -> str | None:
    """Extract YouTube video ID from a URL."""
    patterns = [
        r"(?:v=|youtu\.be/)([A-Za-z0-9_\-]{11})",
        r"(?:embed/)([A-Za-z0-9_\-]{11})",
    ]
    for p in patterns:
        m = re.search(p, url)
        if m:
            return m.group(1)
    return None


def _youtube_transcript(url: str) -> str:
    video_id = _extract_video_id(url)
    if not video_id:
        return f"Could not extract video ID from URL: {url}"
    try:
        # youtube-transcript-api v1.x uses an instance-based API
        api = YouTubeTranscriptApi()
        transcript_list = api.fetch(video_id)
        transcript_text = " ".join([t.text for t in transcript_list])
        return transcript_text[:4000]
    except Exception as e:
        return f"Could not load YouTube transcript (video_id={video_id}): {e}"


def _modules_context() -> str:
    ctx = "Here are the 8 modules of the AI Professional Education Platform:\n\n"
    for mid, title, description, difficulty in MODULES:
        ctx += f"Module {mid}: {title} (Level: {difficulty})\n"
        ctx += f"  → {description}\n\n"
    return ctx


def _web_search(query: str) -> str:
    try:
        wrapper = DuckDuckGoSearchAPIWrapper(backend="html", max_results=5)
        return wrapper.run(query)
    except Exception as e:
        return f"Web search failed: {e}"


def _call_ollama_direct(prompt: str) -> str:
    """Call Ollama directly via HTTP (no LangChain) as a fallback."""
    body = json.dumps({
        "model": settings.OLLAMA_CHAT_MODEL or "llama3.2:3b",
        "prompt": prompt,
        "stream": False,
    }).encode("utf-8")
    req = Request(
        url=f"{settings.OLLAMA_BASE_URL}/api/generate",
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urlopen(req, timeout=60) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    return payload.get("response", "").strip()


def _detect_youtube_url(text: str) -> str | None:
    pattern = r"(https?://(?:www\.)?(?:youtube\.com/watch\?v=|youtu\.be/)[\w\-]+)"
    match = re.search(pattern, text)
    return match.group(1) if match else None


def _detect_intent(text: str) -> str:
    lower = text.lower()
    if _detect_youtube_url(text):
        return "youtube"
    if any(kw in lower for kw in ["module", "modules", "module 1", "module 2", "module 3", "module 4", "module 5", "module 6", "module 7", "module 8", "curriculum", "course", "program", "platform"]):
        return "modules"
    if any(kw in lower for kw in ["search", "find", "internet", "news", "latest", "resource", "article", "link", "website", "what is", "how to", "who is"]):
        return "search"
    return "general"


# ─── main entry point ─────────────────────────────────────────────────────────

def answer(query: str) -> tuple[str, list[dict[str, Any]]]:
    intent = _detect_intent(query)
    sources: list[dict[str, Any]] = []

    try:
        if intent == "youtube":
            url = _detect_youtube_url(query)
            transcript = _youtube_transcript(url)
            context = f"Here is the transcript/content from the YouTube video ({url}):\n\n{transcript}"
            sources = [{"metadata": {"source": "youtube", "url": url}, "excerpt": transcript[:240]}]

        elif intent == "modules":
            context = _modules_context()
            sources = [{"metadata": {"source": "modules_database"}, "excerpt": context[:240]}]

        elif intent == "search":
            search_result = _web_search(query)
            context = f"Here are results from a web search:\n\n{search_result}"
            sources = [{"metadata": {"source": "web_search", "query": query}, "excerpt": search_result[:240]}]

        else:
            context = _modules_context()
            sources = [{"metadata": {"source": "modules_database"}, "excerpt": context[:240]}]

        prompt = (
            "You are an AI advisor for a premium AI professional education platform. "
            "Answer the user's question clearly and professionally, using the provided context. "
            "Always reference specific details from the context when available.\n\n"
            f"Context:\n{context}\n\n"
            f"User question: {query}\n\n"
            "Provide a concise, helpful, and professional answer."
        )

        try:
            llm = _get_llm()
            from langchain_core.messages import HumanMessage
            msg = llm.invoke([HumanMessage(content=prompt)])
            response = getattr(msg, "content", str(msg))
        except Exception:
            response = _call_ollama_direct(prompt)

    except Exception as exc:
        response = f"I was unable to process your request: {exc}"
        sources = [{"metadata": {"error": str(exc)}, "excerpt": str(exc)[:240]}]

    return response, sources
