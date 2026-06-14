"""skill_loader.py — progressive disclosure, no LLM needed.

The loader is pure file I/O: parse frontmatter, discover skills, load bodies.
All three functions are tested without a network or API key.
"""
from __future__ import annotations

import pytest

from kiwi.skill_loader import (
    SkillMeta,
    _parse_frontmatter,
    discover_skills,
    load_skill_body,
    render_skill_catalog,
)

EXPECTED_SKILLS = {
    "flag-health-risk",
    "flag-disengagement",
    "daily-checkin",
    "respond-to-client",
    "log-client-observation",
    "summarize-for-coach",
    "weekly-progress-report",
}


# ── _parse_frontmatter ─────────────────────────────────────────────────────────


def test_parse_frontmatter_splits_keys_and_body():
    text = "---\nname: my-skill\ndescription: Does X\n---\n# Body\n"
    fm, body = _parse_frontmatter(text)
    assert fm == {"name": "my-skill", "description": "Does X"}
    assert body.strip() == "# Body"


def test_parse_frontmatter_no_fence_returns_empty_dict():
    fm, body = _parse_frontmatter("# No frontmatter here")
    assert fm == {}
    assert "No frontmatter" in body


def test_parse_frontmatter_unclosed_fence_returns_empty_dict():
    fm, body = _parse_frontmatter("---\nname: x\n# missing closing ---")
    assert fm == {}


def test_parse_frontmatter_multiword_description():
    text = "---\nname: flag-health-risk\ndescription: Decide whether a client observation is a risk\n---\nbody"
    fm, _ = _parse_frontmatter(text)
    assert fm["description"] == "Decide whether a client observation is a risk"


# ── discover_skills ────────────────────────────────────────────────────────────


def test_discover_skills_finds_all_seven():
    metas = discover_skills()
    assert {m.name for m in metas} == EXPECTED_SKILLS


def test_discover_skills_each_has_name_and_description():
    for meta in discover_skills():
        assert meta.name, f"skill at {meta.path} missing name"
        assert meta.description, f"skill {meta.name!r} missing description"


def test_discover_skills_sorted_by_path():
    metas = discover_skills()
    paths = [m.path for m in metas]
    assert paths == sorted(paths)


def test_discover_skills_missing_frontmatter_raises(tmp_path):
    (tmp_path / "bad-skill").mkdir()
    (tmp_path / "bad-skill" / "SKILL.md").write_text("# No frontmatter\n")
    with pytest.raises(ValueError, match="missing required frontmatter"):
        discover_skills(skills_dir=tmp_path)


def test_discover_skills_empty_dir_returns_empty_list(tmp_path):
    assert discover_skills(skills_dir=tmp_path) == []


# ── load_skill_body ────────────────────────────────────────────────────────────


def test_load_skill_body_flag_health_risk_contains_escalation_rules():
    body = load_skill_body("flag-health-risk")
    assert "escalate" in body.lower()
    assert "DOMS" in body  # the key over-escalation guard


def test_load_skill_body_raises_for_unknown_skill():
    with pytest.raises(KeyError, match="no skill named"):
        load_skill_body("does-not-exist")


def test_load_skill_body_returns_non_empty_for_every_skill():
    for meta in discover_skills():
        body = load_skill_body(meta.name)
        assert body.strip(), f"skill {meta.name!r} has an empty body"


# ── render_skill_catalog ───────────────────────────────────────────────────────


def test_render_skill_catalog_contains_all_names_and_descriptions():
    metas = discover_skills()
    catalog = render_skill_catalog(metas)
    for meta in metas:
        assert meta.name in catalog
        assert meta.description in catalog


def test_render_skill_catalog_instructs_model_on_use_skill_tool():
    catalog = render_skill_catalog(discover_skills())
    assert "use_skill" in catalog
