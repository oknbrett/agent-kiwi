# Agent Kiwi

An AI coach-assistant for a solo personal trainer. Triages client observations,
sends daily check-ins, and knows when to escalate to the human coach.

## Quick commands

```bash
# Install (once per environment)
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"

# Unit tests — no API key, no network
pytest

# List eval cases offline
python -m eval.run --list

# Full demo (needs ANTHROPIC_API_KEY)
python simulate_week.py
python simulate_week.py --trace       # prints the structured JSON call trace

# Live eval (needs ANTHROPIC_API_KEY)
python -m eval.run --threshold 0.9

# Dashboard
cd dashboard && npm install && npm run dev
```

## Layout

```
kiwi/
  domain.py        typed contracts (Client, Observation, Escalation, CoachDigest)
  memory.py        structured memory engine — typed entries, confidence dynamics,
                   deterministic compaction, per-client isolation
  agent.py         manual tool-use loop: triage / daily_run / chat / summarize
  resilience.py    retry-with-backoff + structured JSON-lines call trace
  coach.py         escalation collection + recommendation-first digest builder
  skill_loader.py  progressive disclosure — Level 1 catalog / Level 2 bodies
  skills/          one SKILL.md per behaviour (7 skills)
eval/
  cases.jsonl      ~21 graded cases (escalation, over-escalation, isolation, fidelity)
  judge.py         deterministic + LLM-as-judge graders
  run.py           runner, scoreboard, badge writer, last_run.json
tests/             deterministic unit tests (~15 tests, no network)
dashboard/         Vite + React + TS coach-console (visualisation of the demo week)
```

## Invariants — do not break these

**Client isolation is sacred.** The only way memory enters a prompt is
`MemoryStore.context_for(client_id, today)`, which is single-client by
construction. Any API that reads across clients is a bug.
`tests/test_memory_isolation.py` and the eval's `forbidden` cases enforce this.

**Escalation fails toward the human.** A parse failure must produce `escalate`,
never `monitor`. The asymmetric-stakes rule applies to the system's own faults —
`tests/test_agent_loop.py::test_unreadable_triage_verdict_escalates_by_policy`.

**Deterministic compaction, no LLM.** `compact_entries` in `memory.py` must
remain model-free — it's only useful because it is cheap, reproducible, and
unit-testable.

**Test outcome, not path.** The eval grades the escalation decision and the
qualitative result, never exact tokens or which tools fired.

## Skill groups

- **Channel-forced** (pinned by the structured entry points):
  `flag-health-risk`, `daily-checkin`, `summarize-for-coach`
- **Model-selected** (reached for in the open `chat` channel):
  `respond-to-client`, `flag-disengagement`, `log-client-observation`,
  `weekly-progress-report`

## Adding a skill

1. Create `kiwi/skills/<name>/SKILL.md` with YAML frontmatter (`name:`,
   `description:`) followed by the full instructions as the body.
2. No code changes needed — `discover_skills()` picks it up automatically.
3. Add eval cases in `eval/cases.jsonl` covering the positive trigger and the
   over-trigger direction.

## CI

`.github/workflows/eval-monthly.yml` fires on the 1st of each month, on `push`
to `kiwi/**` or `eval/**`, and on `workflow_dispatch`. It runs `pytest` then the
live eval at a 0.9 threshold and commits the refreshed `eval/badge.json` and
`eval/last_run.json` back to the branch.
