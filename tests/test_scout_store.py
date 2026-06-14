"""KnowledgeStore — topic-scoped, model-free, deterministically compactable.

All tests are deterministic and require no network or API key.
"""
from __future__ import annotations

from kiwi.domain import Client
from kiwi.scout_store import KBEntry, KnowledgeStore

TODAY = "2026-06-14"
NEXT_YEAR = "2027-06-14"
LAST_YEAR = "2025-06-14"


def _entry(topic, summary="A summary.", confidence=0.85, expires=NEXT_YEAR, added_at=TODAY):
    return KBEntry(
        topic=topic,
        summary=summary,
        source_url="https://pubmed.ncbi.nlm.nih.gov/test",
        fetched_at=TODAY,
        expires=expires,
        confidence=confidence,
        added_at=added_at,
    )


# ── search ────────────────────────────────────────────────────────────────────


def test_search_returns_matching_topic():
    store = KnowledgeStore()
    store.add(_entry("ACL recovery protocols"))
    store.add(_entry("marathon training load"))
    results = store.search(["acl"], TODAY)
    assert len(results) == 1
    assert results[0].topic == "ACL recovery protocols"


def test_search_is_case_insensitive():
    store = KnowledgeStore()
    store.add(_entry("ACL Recovery Protocols"))
    assert store.search(["acl"], TODAY)


def test_search_excludes_expired():
    store = KnowledgeStore()
    store.add(_entry("ACL recovery", expires=LAST_YEAR))
    assert store.search(["acl"], TODAY) == []


def test_search_excludes_below_confidence_floor():
    store = KnowledgeStore()
    store.add(_entry("sports nutrition", confidence=0.1))
    assert store.search(["sports", "nutrition"], TODAY) == []


# ── get_new_since ─────────────────────────────────────────────────────────────


def test_get_new_since_filters_by_added_at():
    store = KnowledgeStore()
    store.add(_entry("old finding", added_at="2026-05-01"))
    store.add(_entry("new finding", added_at="2026-06-14"))
    new = store.get_new_since("2026-06-10", TODAY)
    assert len(new) == 1
    assert new[0].topic == "new finding"


def test_get_new_since_includes_boundary_date():
    store = KnowledgeStore()
    store.add(_entry("boundary", added_at="2026-06-10"))
    assert store.get_new_since("2026-06-10", TODAY)


# ── compact ───────────────────────────────────────────────────────────────────


def test_compact_removes_expired():
    store = KnowledgeStore()
    store.add(_entry("old topic", expires=LAST_YEAR))
    store.add(_entry("current topic"))
    store.compact(TODAY)
    current = store.all_current(TODAY)
    assert len(current) == 1
    assert current[0].topic == "current topic"


def test_compact_is_idempotent():
    store = KnowledgeStore()
    store.add(_entry("current topic"))
    store.compact(TODAY)
    store.compact(TODAY)
    assert len(store.all_current(TODAY)) == 1


# ── JSON round-trip ────────────────────────────────────────────────────────────


def test_json_round_trip_is_lossless():
    store = KnowledgeStore()
    store.add(_entry("ACL recovery protocols"))
    store.add(_entry("marathon training load", confidence=0.7))
    restored = KnowledgeStore.from_json(store.to_json())
    assert restored.to_json() == store.to_json()


# ── context_for_client ────────────────────────────────────────────────────────


def test_context_for_client_matches_goal_keywords():
    store = KnowledgeStore()
    store.add(_entry("ACL recovery protocols", summary="Load-management is key."))
    store.add(_entry("marathon training", summary="Polarized model recommended."))
    client = Client(id="sofia", name="Sofia", goal="Return to running post-ACL",
                    notes="9 months post surgery")
    ctx = store.context_for_client(client, TODAY)
    assert "ACL recovery protocols" in ctx
    assert "marathon training" not in ctx


def test_context_for_client_returns_empty_when_no_match():
    store = KnowledgeStore()
    store.add(_entry("powerlifting periodisation"))
    client = Client(id="maya", name="Maya", goal="Marathon in 10 weeks")
    assert store.context_for_client(client, TODAY) == ""


def test_context_for_client_caps_at_five_entries():
    store = KnowledgeStore()
    for i in range(10):
        store.add(_entry(f"marathon training topic {i}"))
    client = Client(id="maya", name="Maya", goal="Marathon in 10 weeks")
    ctx = store.context_for_client(client, TODAY)
    assert ctx.count("marathon training topic") <= 5
