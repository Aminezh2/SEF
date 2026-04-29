from __future__ import annotations

from functools import lru_cache
import json
from typing import Any
from urllib.request import Request, urlopen

from chromadb import PersistentClient
from langchain_openai import ChatOpenAI, OpenAIEmbeddings

from app.core.config import settings


@lru_cache(maxsize=1)
def _get_embeddings() -> OpenAIEmbeddings:
    return OpenAIEmbeddings(model=settings.OPENAI_EMBED_MODEL)


@lru_cache(maxsize=1)
def _get_llm() -> ChatOpenAI:
    return ChatOpenAI(model=settings.OPENAI_MODEL, temperature=0.2)


@lru_cache(maxsize=1)
def _get_chroma_client() -> PersistentClient:
    return PersistentClient(path=settings.CHROMA_PERSIST_DIR)


def _get_chroma_collection():
    client = _get_chroma_client()
    return client.get_or_create_collection(name=settings.CHROMA_COLLECTION)


def _local_docs() -> list[dict[str, Any]]:
    return [
        {
            "text": "Module 1: Foundations of Generative and Agentic AI. Best starting point for beginners.",
            "metadata": {"module": "module-1"},
        },
        {
            "text": "Module 2: Agentic AI platforms, single vs multi-agent architecture, open vs closed ecosystems.",
            "metadata": {"module": "module-2"},
        },
        {
            "text": "Module 3: Integrating agents into workflows and enterprise systems, including edge cases and response tuning.",
            "metadata": {"module": "module-3"},
        },
        {
            "text": "Module 7: Governance, compliance, testing, and safety guardrails.",
            "metadata": {"module": "module-7"},
        },
        {
            "text": "Module 8: Strategy capstone with roadmap, team structure, vendor selection, and maturity assessment.",
            "metadata": {"module": "module-8"},
        },
    ]


def _retrieve_local(query: str, *, k: int = 4) -> list[dict[str, Any]]:
    q_tokens = {t for t in query.lower().split() if len(t) > 2}
    scored: list[tuple[int, dict[str, Any]]] = []
    for d in _local_docs():
        text_tokens = {t for t in d["text"].lower().split() if len(t) > 2}
        score = len(q_tokens.intersection(text_tokens))
        scored.append((score, d))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [d for score, d in scored[:k] if score > 0] or _local_docs()[:k]


def upsert_knowledge(docs: list[dict[str, Any]]) -> None:
    """
    docs: [{id, text, metadata}]
    """
    col = _get_chroma_collection()
    ids = [d["id"] for d in docs]
    texts = [d["text"] for d in docs]
    metas = [d.get("metadata", {}) for d in docs]

    vectors = _get_embeddings().embed_documents(texts)

    col.upsert(ids=ids, embeddings=vectors, documents=texts, metadatas=metas)


def retrieve(query: str, *, k: int = 4) -> list[dict[str, Any]]:
    if settings.AI_PROVIDER.lower() == "ollama":
        return _retrieve_local(query, k=k)
    if not settings.OPENAI_API_KEY:
        return _retrieve_local(query, k=k)

    col = _get_chroma_collection()
    qvec = _get_embeddings().embed_query(query)

    res = col.query(query_embeddings=[qvec], n_results=k, include=["documents", "metadatas"])
    docs = res.get("documents", [[]])[0] or []
    metas = res.get("metadatas", [[]])[0] or []
    out = []
    for i, text in enumerate(docs):
        out.append({"text": text, "metadata": metas[i] if i < len(metas) else {}})
    return out


def _answer_with_ollama(prompt: str) -> str:
    body = json.dumps(
        {
            "model": settings.OLLAMA_CHAT_MODEL,
            "prompt": prompt,
            "stream": False,
        }
    ).encode("utf-8")
    req = Request(
        url=f"{settings.OLLAMA_BASE_URL}/api/generate",
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urlopen(req, timeout=40) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    return payload.get("response", "").strip()


def answer(query: str) -> tuple[str, list[dict[str, Any]]]:
    sources = retrieve(query, k=4)
    context = "\n\n".join([f"- {s['text']}" for s in sources]) or "No context available."

    prompt = (
        "You are an AI advisor for a premium AI professional education platform.\n"
        "Answer using only the provided context when possible, and be explicit when context is missing.\n\n"
        f"Context:\n{context}\n\n"
        f"User question: {query}\n\n"
        "Return a concise, professional answer with clear next steps."
    )
    provider = settings.AI_PROVIDER.lower()
    if provider == "ollama":
        text = _answer_with_ollama(prompt)
    elif settings.OPENAI_API_KEY:
        llm = _get_llm()
        msg = llm.invoke(prompt)
        text = getattr(msg, "content", str(msg))
    else:
        text = (
            "No AI provider configured. Set AI_PROVIDER=ollama with local Ollama running, "
            "or provide OPENAI_API_KEY."
        )
    return text, [{"metadata": s["metadata"], "excerpt": s["text"][:240]} for s in sources]

