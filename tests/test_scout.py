"""ScoutAgent — tested with a fake LLM client, no network, no API key.

The loop mechanics (tool dispatch, skill loading, search result injection) are
tested the same way KiwiAgent is tested: a FakeClient replays scripted responses,
the real loop code runs, and we assert on what came out.
"""
from __future__ import annotations

import json

from kiwi.scout import ScoutAgent
from kiwi.scout_store import KBEntry, KnowledgeStore

TODAY = "2026-06-14"


# ── Minimal fake LLM client (mirrors conftest helpers, self-contained here) ───


class _Block:
    def __init__(self, type, **kw):
        self.type = type
        for k, v in kw.items():
            setattr(self, k, v)


class _Resp:
    def __init__(self, content, stop_reason):
        self.content = content
        self.stop_reason = stop_reason


class FakeClient:
    def __init__(self, script):
        self._script = list(script)
        self.calls = []

        class _Msg:
            def __init__(inner, outer):
                inner.outer = outer

            def create(inner, **kwargs):
                kwargs = {**kwargs, "messages": list(kwargs["messages"])}
                inner.outer.calls.append(kwargs)
                return inner.outer._script.pop(0)

        self.messages = _Msg(self)


def _json_resp(payload: str) -> _Resp:
    return _Resp([_Block("text", text=f"```json\n{payload}\n```")], "end_turn")


def _search_resp(tool_use_id: str) -> _Resp:
    return _Resp(
        [_Block("tool_use", name="web_search", id=tool_use_id,
                input={"query": "ACL recovery load management", "domain": "pubmed.ncbi.nlm.nih.gov"})],
        "tool_use",
    )


# ── research_topic ────────────────────────────────────────────────────────────


def test_research_topic_parses_kb_entries():
    """Model returns a JSON array → ScoutAgent parses into KBEntry objects."""
    kb = KnowledgeStore()
    payload = json.dumps([{
        "topic": "ACL recovery protocols",
        "summary": "Progressive loading cuts re-injury risk significantly.",
        "source_url": "https://pubmed.ncbi.nlm.nih.gov/acl-2025",
        "confidence": 0.9,
        "expires": "2027-06-14",
    }])
    agent = ScoutAgent(kb=kb, client=FakeClient([_json_resp(payload)]))
    entries = agent.research_topic("ACL recovery", ["pubmed.ncbi.nlm.nih.gov"], TODAY)

    assert len(entries) == 1
    assert entries[0].topic == "ACL recovery protocols"
    assert entries[0].confidence == 0.9
    assert entries[0].added_at == TODAY


def test_research_topic_returns_empty_for_empty_array():
    kb = KnowledgeStore()
    agent = ScoutAgent(kb=kb, client=FakeClient([_json_resp("[]")]))
    entries = agent.research_topic("ACL recovery", [], TODAY)
    assert entries == []


def test_research_topic_drops_entries_missing_summary_or_url():
    kb = KnowledgeStore()
    payload = json.dumps([
        {"topic": "ACL", "summary": "", "source_url": "https://pub.med", "confidence": 0.9, "expires": "2027-01-01"},
        {"topic": "ACL", "summary": "Good summary.", "source_url": "", "confidence": 0.9, "expires": "2027-01-01"},
        {"topic": "ACL", "summary": "Good summary.", "source_url": "https://pub.med", "confidence": 0.9, "expires": "2027-01-01"},
    ])
    agent = ScoutAgent(kb=kb, client=FakeClient([_json_resp(payload)]))
    entries = agent.research_topic("ACL recovery", [], TODAY)
    assert len(entries) == 1  # only the complete one


def test_research_topic_calls_web_search_tool():
    """When model calls web_search, the search_fn is invoked and result fed back."""
    kb = KnowledgeStore()
    search_calls: list[str] = []

    def fake_search(query: str, domain=None) -> str:
        search_calls.append(query)
        return "Progressive loading is effective post-ACL reconstruction."

    final_payload = json.dumps([{
        "topic": "ACL recovery protocols",
        "summary": "Progressive loading is effective.",
        "source_url": "https://pubmed.ncbi.nlm.nih.gov/acl",
        "confidence": 0.85,
        "expires": "2027-06-14",
    }])

    agent = ScoutAgent(
        kb=kb,
        client=FakeClient([
            _search_resp("t1"),
            _json_resp(final_payload),
        ]),
        search_fn=fake_search,
    )
    entries = agent.research_topic("ACL recovery", ["pubmed.ncbi.nlm.nih.gov"], TODAY)
    assert search_calls == ["ACL recovery load management"]
    assert len(entries) == 1


def test_scout_never_reads_client_memory():
    """ScoutAgent has no MemoryStore — client data cannot leak into research."""
    scout = ScoutAgent(kb=KnowledgeStore())
    assert not hasattr(scout, "memory")


def test_research_topic_existing_kb_shown_to_scout():
    """Existing KB entries are included in Scout's prompt so it avoids duplication."""
    kb = KnowledgeStore()
    from kiwi.scout_store import KBEntry
    import uuid
    existing = KBEntry(
        topic="ACL recovery protocols",
        summary="Previous finding.",
        source_url="https://pubmed.ncbi.nlm.nih.gov/old",
        fetched_at="2026-05-01",
        expires="2027-05-01",
        confidence=0.8,
        added_at="2026-05-01",
    )
    kb.add(existing)

    agent = ScoutAgent(kb=kb, client=FakeClient([_json_resp("[]")]))
    agent.research_topic("ACL recovery", [], TODAY)

    # The existing entry should appear in the prompt sent to the model.
    first_call_msg = agent._client.calls[0]["messages"][0]["content"]
    assert "Previous finding" in first_call_msg
