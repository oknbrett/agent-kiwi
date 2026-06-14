"""Shared test fixtures and helpers.

Fixtures are injected automatically by pytest via conftest discovery — just
declare the name as a function parameter. The FakeClient class and its
response helpers are also available here for agent-loop tests.
"""
from __future__ import annotations

import pytest

from kiwi.domain import Client

TODAY = "2026-06-07"


# ── Client fixtures ────────────────────────────────────────────────────────────


@pytest.fixture
def sofia():
    return Client(
        id="sofia",
        name="Sofia",
        goal="Return to running post-ACL",
        notes="9 months post knee surgery; cleared for light loading",
    )


@pytest.fixture
def maya():
    return Client(id="maya", name="Maya", goal="Marathon in 10 weeks")


@pytest.fixture
def tom():
    return Client(id="tom", name="Tom", goal="Lose 8 kg")


# ── Fake LLM client — a scripted stand-in for anthropic.Anthropic() ──────────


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
    """Replays a scripted conversation and records every call it received.

    Pass a list of _Resp objects; each `messages.create` call consumes the next
    one in order. Calls are recorded in `.calls` for post-run assertions.
    """

    def __init__(self, script):
        self._script = list(script)
        self.calls = []

        class _Messages:
            def __init__(inner, outer):
                inner.outer = outer

            def create(inner, **kwargs):
                kwargs = {**kwargs, "messages": list(kwargs["messages"])}
                inner.outer.calls.append(kwargs)
                return inner.outer._script.pop(0)

        self.messages = _Messages(self)


def tool_use_resp(skill_name: str) -> _Resp:
    """A model response that calls use_skill with the given skill name."""
    return _Resp(
        [_Block("tool_use", name="use_skill", id="t1", input={"name": skill_name})],
        "tool_use",
    )


def final_json_resp(payload: str) -> _Resp:
    """A model response that returns a fenced JSON block."""
    return _Resp([_Block("text", text=f"```json\n{payload}\n```")], "end_turn")
