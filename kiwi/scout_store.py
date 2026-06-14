"""KnowledgeStore — topic-scoped research knowledge base.

Not per-client (that's MemoryStore's job). This is the shared body of domain
knowledge Scout accumulates over bi-weekly research runs. KBEntry is the unit:
a synthesis of findings on one topic, with a confidence rating and an expiry.

Kiwi reads from this store passively — KB context is injected into prompts
alongside memory context so the model sees current research without any extra
model call or agent spawn. Scout is the only writer.

Isolation: the KB is topic-scoped, never client-scoped. No client ID appears
here, so cross-client leaks via the KB are structurally impossible.
"""

from __future__ import annotations

import json
import uuid
from dataclasses import asdict, dataclass, field
from typing import Optional

CONFIDENCE_FLOOR = 0.4


@dataclass
class KBEntry:
    topic: str
    summary: str
    source_url: str
    fetched_at: str  # YYYY-MM-DD
    expires: str  # YYYY-MM-DD — entry is ignored past this date
    confidence: float  # 0–1; peer-reviewed ≥ 0.8, reputable press 0.55–0.70
    id: str = field(default_factory=lambda: uuid.uuid4().hex[:12])
    added_at: str = ""  # YYYY-MM-DD; used to surface new entries in coach digest

    def to_dict(self) -> dict:
        d = asdict(self)
        return {k: v for k, v in d.items() if v not in (None, [], "")}


class KnowledgeStore:
    """Growing knowledge base. Thread-unsafe — single-process use only."""

    def __init__(self) -> None:
        self._entries: list[KBEntry] = []

    def add(self, entry: KBEntry) -> None:
        self._entries.append(entry)

    def search(self, topic_keywords: list[str], today: str) -> list[KBEntry]:
        """Return non-expired, above-floor entries whose topic matches any keyword."""
        return [
            e for e in self._entries
            if not _is_expired(e, today)
            and e.confidence >= CONFIDENCE_FLOOR
            and _matches(e, topic_keywords)
        ]

    def all_current(self, today: str) -> list[KBEntry]:
        """All non-expired, above-floor entries."""
        return [
            e for e in self._entries
            if not _is_expired(e, today) and e.confidence >= CONFIDENCE_FLOOR
        ]

    def get_new_since(self, since_date: str, today: str) -> list[KBEntry]:
        """Entries added on or after since_date — used for the coach digest section."""
        return [
            e for e in self.all_current(today)
            if e.added_at and e.added_at >= since_date
        ]

    def context_for_client(self, client: object, today: str) -> str:
        """Return a prompt-ready block of KB entries relevant to this client.

        Derives keywords from client.goal and client.notes so the KB section
        is scoped to what matters for this specific person.
        """
        goal = getattr(client, "goal", "") or ""
        notes = getattr(client, "notes", "") or ""
        keywords = _extract_keywords(goal + " " + notes)
        entries = self.search(keywords, today)
        if not entries:
            return ""
        lines = ["Knowledge base (current research):"]
        for e in entries[:5]:  # cap to keep context window manageable
            lines.append(
                f"  [{e.topic}] {e.summary} "
                f"(confidence: {e.confidence:.0%}, source: {e.source_url})"
            )
        return "\n".join(lines)

    def compact(self, today: str) -> None:
        """Drop expired entries. Model-free — same invariant as MemoryStore."""
        self._entries = [e for e in self._entries if not _is_expired(e, today)]

    def to_json(self) -> str:
        return json.dumps([e.to_dict() for e in self._entries], indent=2)

    @classmethod
    def from_json(cls, payload: str) -> "KnowledgeStore":
        store = cls()
        for d in json.loads(payload):
            store._entries.append(KBEntry(**d))
        return store


# ── Helpers ───────────────────────────────────────────────────────────────────

_STOPWORDS = frozenset("in the a an to for and or is at of my with".split())


def _extract_keywords(text: str) -> list[str]:
    """Pull meaningful words from a client's goal/notes for KB topic matching."""
    words = text.lower().replace("-", " ").split()
    return [
        w.strip(".,;:!?()")
        for w in words
        if w not in _STOPWORDS and len(w) >= 3
    ]


def _matches(entry: KBEntry, keywords: list[str]) -> bool:
    topic = entry.topic.lower()
    return any(kw.lower() in topic for kw in keywords)


def _is_expired(entry: KBEntry, today: str) -> bool:
    return bool(entry.expires and entry.expires < today)
