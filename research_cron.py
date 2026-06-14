"""Scout bi-weekly research runner.

Fetches from the coach's curated trusted sources, synthesises findings, and
writes them into the KnowledgeStore. Run this on a schedule (e.g. cron every
14 days) or manually any time you want to refresh the knowledge base.

    python research_cron.py               # full research pass
    python research_cron.py --dry-run     # list topics without calling the API
    python research_cron.py --topic "ACL" # research one specific topic only

Needs ANTHROPIC_API_KEY (and optionally a search_fn — see kiwi/scout.py).
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import date
from pathlib import Path

# Make the repo root importable when run as a script.
sys.path.insert(0, str(Path(__file__).resolve().parent))

from kiwi.domain import Client  # noqa: E402
from kiwi.scout import ScoutAgent  # noqa: E402
from kiwi.scout_store import KnowledgeStore  # noqa: E402

DATA = Path(__file__).parent / "data"
SOURCES_PATH = DATA / "research_sources.json"
KB_PATH = DATA / "knowledge_base.json"
CLIENTS_PATH = DATA / "clients.json"


# ── Topic derivation ──────────────────────────────────────────────────────────

_KEYWORD_TOPICS: dict[str, str] = {
    "acl": "ACL recovery and rehabilitation protocols",
    "knee": "knee injury recovery and load management",
    "marathon": "marathon and endurance training periodisation",
    "running": "running performance and injury prevention",
    "weight": "weight loss nutrition and energy balance",
    "strength": "strength and resistance training principles",
    "swim": "swimming performance and technique",
    "cycle": "cycling training and power development",
    "back": "lower back injury management and prevention",
    "shoulder": "shoulder injury rehabilitation protocols",
}


def _derive_client_topics(clients_data: list[dict]) -> list[str]:
    """Extract unique research topics from the active client roster."""
    topics: list[str] = []
    seen: set[str] = set()
    for client in clients_data:
        text = (client.get("goal", "") + " " + client.get("notes", "")).lower()
        for keyword, topic in _KEYWORD_TOPICS.items():
            if keyword in text and topic not in seen:
                topics.append(topic)
                seen.add(topic)
    return topics


# ── Main ──────────────────────────────────────────────────────────────────────


def main() -> int:
    ap = argparse.ArgumentParser(description="Scout: bi-weekly research runner.")
    ap.add_argument("--dry-run", action="store_true",
                    help="list topics and sources without calling the API")
    ap.add_argument("--topic", type=str,
                    help="research only this topic (substring match)")
    args = ap.parse_args()

    if not SOURCES_PATH.exists():
        print(f"ERROR: {SOURCES_PATH} not found.", file=sys.stderr)
        return 1

    cfg = json.loads(SOURCES_PATH.read_text(encoding="utf-8"))
    trusted_domains: list[str] = cfg.get("trusted_domains", [])
    fixed_topics: list[str] = cfg.get("topics", [])

    # Derive additional topics from the active client roster.
    dynamic_topics: list[str] = []
    if CLIENTS_PATH.exists():
        clients_data = json.loads(CLIENTS_PATH.read_text(encoding="utf-8")).get("clients", [])
        dynamic_topics = _derive_client_topics(clients_data)

    # Merge, preserving order, removing duplicates.
    all_topics = list(dict.fromkeys(fixed_topics + dynamic_topics))

    if args.topic:
        all_topics = [t for t in all_topics if args.topic.lower() in t.lower()]
        if not all_topics:
            all_topics = [args.topic]  # treat as a free-form topic

    today = date.today().isoformat()

    print(f"Scout research run — {today}")
    print(f"Topics ({len(all_topics)}):")
    for t in all_topics:
        print(f"  • {t}")
    print(f"Trusted domains: {', '.join(trusted_domains)}")
    print()

    if args.dry_run:
        if KB_PATH.exists():
            store = KnowledgeStore.from_json(KB_PATH.read_text(encoding="utf-8"))
            current = store.all_current(today)
            print(f"Knowledge base: {len(current)} current entries in {KB_PATH}")
        else:
            print(f"Knowledge base: not yet created (will be at {KB_PATH})")
        print("\nDry run — no API calls made.")
        return 0

    if not os.environ.get("ANTHROPIC_API_KEY"):
        print("ERROR: ANTHROPIC_API_KEY is not set.", file=sys.stderr)
        return 1

    # Load existing KB or start fresh.
    store = KnowledgeStore()
    if KB_PATH.exists():
        store = KnowledgeStore.from_json(KB_PATH.read_text(encoding="utf-8"))
        print(f"Loaded existing KB ({len(store.all_current(today))} current entries).\n")

    scout = ScoutAgent(kb=store)

    total_added = 0
    for topic in all_topics:
        print(f"  Researching: {topic} ...")
        try:
            entries = scout.research_topic(topic, trusted_domains, today)
            for entry in entries:
                store.add(entry)
            total_added += len(entries)
            print(f"    → {len(entries)} finding(s) added")
        except Exception as exc:
            print(f"    ERROR on '{topic}': {exc}", file=sys.stderr)

    # Compact stale entries before saving.
    store.compact(today)

    KB_PATH.write_text(store.to_json(), encoding="utf-8")
    current = store.all_current(today)
    print(f"\nDone. {total_added} new findings added. "
          f"KB now has {len(current)} current entries → {KB_PATH}")
    return 0


if __name__ == "__main__":
    if "--help" in sys.argv or "-h" in sys.argv:
        print(__doc__)
        raise SystemExit(0)
    raise SystemExit(main())
