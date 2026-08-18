# Handoff — Live Dutch→English Interpreter Overlay

**Status:** Design complete. **No code written yet.**
**Branch:** `claude/dutch-english-live-translation-67nlha`
**Next session:** local (this doc written from a cloud session that could not see the target machine)

---

## 1. What this is

A personal desktop overlay for a Windows PC. It listens to system audio (Zoom,
Teams, Meet), transcribes Dutch live, translates to English, and suggests how to
reply — in Dutch.

**Not a product.** Single user, single machine, no auth, no cloud, no monetization.
Hard constraint: **€0 recurring cost.** Everything local and open source.

**Design intent:** the goal is comprehension, not automation. The reply lane
should surface *how to say what the user already wants to say* — phrasing plus
the two or three vocabulary items they're missing — not a scripted opinion. The
user is fluent in English and wants to show that same capability in Dutch.

---

## 2. Decisions locked

| Decision | Choice | Reasoning |
|---|---|---|
| Platform | Windows | It's the user's machine |
| Language | **Python throughout** | Audio, VAD, ASR, LLM client are all Python. PySide6 gives a frameless/translucent/always-on-top/click-through window in-process. No Electron, no Tauri, no IPC. |
| Cost | €0, fully local | No cloud APIs |
| Mic capture | **Deferred to v2** | User speaks English fine; doesn't need own words transcribed. Loopback only halves v1 work. |
| Diarization | **Skipped entirely** | Single loopback channel = single speaker source |
| Per-process audio | **Deferred** | Device-level loopback is simpler; just don't play music |

---

## 3. Stack

| Layer | Choice | License |
|---|---|---|
| Audio capture | **PyAudioWPatch** (WASAPI loopback) | MIT |
| Resample | **soxr** (48k stereo → 16k mono) | BSD |
| VAD | **Silero VAD** (ONNX, CPU, ~1ms) | MIT |
| ASR | **faster-whisper** (CTranslate2, CUDA) | MIT |
| Translation — fast tier | **opus-mt-nl-en** via CTranslate2 int8, **on CPU** | Apache/CC |
| Translation — smart tier | **Ollama** | MIT |
| Overlay | **PySide6** | LGPL |
| Screen-share hiding | `SetWindowDisplayAffinity(hwnd, WDA_EXCLUDEFROMCAPTURE)` | Win32, free |

### Model tier — SELECT ONCE GPU IS KNOWN

| VRAM | ASR | Smart-tier LLM | Expected |
|---|---|---|---|
| None (CPU) | `small` int8 | Gemma 3 4B q4 | 2–4s, usable not pleasant |
| 6–8 GB | `large-v3-turbo` int8 | Qwen3 4B q4 | ~1–1.5s |
| 12–16 GB | `large-v3-turbo` fp16 | Gemma 3 12B q4 | ~0.8s |
| 24 GB | `large-v3` fp16 | Gemma 3 27B q4 | ~0.6s |

---

## 4. Architecture — three lanes, three latency budgets

The core trick: **the interface always has something moving**, so it feels
instant even though real translation lags.

| Lane | Budget | Renders | Engine |
|---|---|---|---|
| **A — Raw** | 0–300ms | Dutch words as spoken | Fast ASR, uncommitted |
| **B — Meaning** | 0.5–2s | English, dim→solid | Two-tier (see §6) |
| **C — Coach** | 2–5s | Reply phrasing + vocab | LLM, turn-end only |

```
WASAPI loopback (48k stereo)
   -> downmix + resample -> 16k mono ring buffer (15s max)
   -> Silero VAD ------------------------------+
   -> ASR worker (every 500ms, whole buffer)   | speech/silence
        -> LocalAgreement commit               | events
   -> Translation (fast tier CPU / smart tier GPU)
   -> Coach worker (fires on turn-end only) <--+
   -> Qt overlay (3 lanes)
```

Six workers, queues between them, one process. faster-whisper releases the GIL
in C++; Ollama is HTTP (IO-bound). Threads are fine.

---

## 5. The LocalAgreement commit loop

This is the product. Everything else is plumbing.

1. Rolling audio buffer, max 15s.
2. Every 500ms, run faster-whisper over the **entire buffer** with word timestamps.
3. Diff this run's tokens against the previous run's. The **longest common
   prefix** is stable → **commit** it.
4. Trim the audio buffer up to the last committed word's timestamp. Everything
   after is provisional.
5. Translate (see §6).
6. Apply the same longest-common-prefix rule to the **English** output across
   consecutive translations. Agreed prefix → solid. Rest → dim.
7. **Flicker cap:** never rewrite more than ~8 rendered tokens back, even if the
   model wants to. Flicker is worse than a small error.
8. **Force commit:** VAD silence >500ms → freeze the line, flush, reset buffer.

Background: this is the re-translation vs incremental tradeoff from the
literature. Re-translation has low latency and high final quality but flickers;
incremental is stable but can't fix errors. Re-translation *with flicker
mitigation* matches incremental quality at lower latency. Refs in §10.

### Why Dutch specifically needs this

Dutch puts the meaning-carrying verb at the end. Separable prefixes:
*"Ik neem het **aan**"* (accept) vs *"Ik neem het **mee**"* (take along) —
identical for four words, opposite meanings. Subordinate clauses go verb-final.
Modal stacking pushes the real verb last:

> *"We kunnen het contract volgende week …"* → **tekenen** (sign) / **opzeggen**
> (cancel) / **bespreken** (discuss)

Four words in, you cannot know if the client is signing or cancelling. No model
fixes this — a human interpreter has the same problem and solves it by lagging.
**This is why "zero latency" is not achievable and why the dim/solid split
exists.**

---

## 6. Two-tier translation — THE KEY FIX

The user's live complaint: **ASR speed is fine, translation is very slow.**

### Diagnosis

An earlier version of this design said "re-translate the growing prefix every
500ms." That was wrong. Generation is sequential — you pay per output token. If
a clause renders as 40 English tokens and gets re-run 8 times as the speaker
talks, you generate ~320 tokens to display 40, while competing with Whisper for
the same GPU.

Four causes typically stack:

1. **Regenerating committed text** — dominant cost
2. **KV cache invalidation** — Ollama/llama.cpp do hash-based longest-common-prefix
   reuse, but anything changing early in the prompt discards the whole cache
   (a timestamp, a re-summarized context block, a reordered glossary)
3. **Ollama unloads after 5 min by default** — any pause = multi-second reload
4. **Model far too big** — NL→EN is one of the easiest MT directions (close
   languages, huge parallel corpora)

### The fix

Split Lane B in two. This maps exactly onto the dim/solid rendering:

| | **Dim (live)** | **Solid (committed)** |
|---|---|---|
| Engine | `opus-mt-nl-en`, CTranslate2 int8 | LLM via Ollama |
| Runs on | **CPU** | GPU |
| Size | ~300MB | 4–12B |
| Fires | every 500ms, **uncommitted tail only** | once per clause, at VAD silence |
| Input | partial fragment | **complete clause** |
| May be wrong | yes — it's dim | no |

Three consequences that matter more than they look:

- **CPU/GPU never contend.** Opus-MT int8 on CPU runs fully parallel with
  Whisper on GPU. The 500ms tick stops competing for VRAM.
- **The LLM sees each clause exactly once, complete.** No regeneration.
  Generation budget drops roughly an order of magnitude.
- **The verb-final problem stops needing a prompt hack.** The smart tier only
  receives finished clauses, so *tekenen* vs *opzeggen* is already resolved. The
  fast tier may guess wrong mid-clause — fine, it's dim, overwritten at the pause.

The swap lands during a natural speech pause → 400–800ms of invisible headroom.

### Ollama settings (smart tier)

```python
options = {
    "keep_alive": -1,        # never unload — default is 5 min
    "num_ctx": 2048,         # smaller KV cache = faster prefill
    "num_predict": 96,       # translation output is bounded; cap runaway
    "temperature": 0,
    "stream": True,          # render tokens as they arrive
}
```

- **Disable thinking** if on Qwen3 (`/no_think` or `enable_thinking: false`) —
  reasoning mode emits hundreds of tokens before the first word of output.
  Gemma 3 does not do this.
- **Freeze the prompt prefix byte-for-byte.** System prompt → glossary →
  context, all stable; variable content **last**. One changed character at the
  top costs the entire cache.
- **q4_K_M**, not q8/fp16.
- **Debounce** — don't fire if the committed prefix didn't grow.

---

## 7. Measurement — build this in Phase 1, not later

Log per-stage, always visible in a HUD. "Slow" has four different cures and they
are opposite fixes:

| Metric | If this dominates |
|---|---|
| Queue wait | Firing faster than serving → debounce |
| Prefill / TTFT | Cache invalidated → check prompt stability |
| Generation time | Model too big or regenerating → two-tier it |
| Model load | `keep_alive` not set |

High TTFT + fast generation = cache problem. Generation dominating =
architecture problem.

---

## 8. Phases

| # | Goal | Effort | Risk |
|---|---|---|---|
| **0** | Env + capture: dump 10s of Zoom audio to a WAV that sounds right | 1 evening | Low |
| **1** | **Headless Dutch transcript in terminal, LocalAgreement working, latency HUD** | 1 weekend | **Whole risk lives here** |
| **2** | Two-tier translation, still terminal, printed as `SOLID` / dim | 1 evening | Low |
| **3** | Qt overlay, 3 lanes, always-on-top, click-through, hotkey toggle | 1 weekend | Medium (Qt fiddliness) |
| **4** | Coach lane on turn-end + question detection | 1 evening | Low |
| **5** | Glossary, `WDA_EXCLUDEFROMCAPTURE`, config file | 1 evening | Low |

**Do not skip ahead to the overlay.** If Phases 1–2 don't feel good as plain
scrolling terminal text, no amount of glass blur fixes it. If they do, the
project is real — and that's known within two evenings.

Lane C trigger: VAD silence >800ms AND last committed Dutch ends in `?` or
matches interrogatives (`wie|wat|waar|wanneer|waarom|hoe|kun je|zou je|heb je`).

---

## 9. Known traps

1. **Dutch Whisper hallucinates subtitle credits.** Trained heavily on subtitle
   corpora → emits `"Ondertiteling door..."`, `"Bedankt voor het kijken!"`
   during silence/music. VAD gating catches most; keep an explicit blocklist.
   Budget an afternoon for this specifically.
2. **GPU contention.** Zoom encodes video on the same GPU as Whisper and Ollama.
   The two-tier split (§6) is the main mitigation.
3. **Regional Dutch.** Whisper is trained mostly on standard NL. Flemish,
   Brabants, fast Randstad speech degrade noticeably. Nothing to do but know it.
4. **Crosstalk.** Two people over each other on one mixed channel = garbage.
   Force-commit-on-silence keeps it from poisoning committed history.

---

## 10. Prior art (researched, do not re-research)

**Fork candidates / engines:**
- **[WhisperLiveKit](https://github.com/QuentinFuxa/WhisperLiveKit)** — best engine
  available. Already implements SimulStreaming/AlignAtt and LocalAgreement
  policies. `pip install whisperlivekit`. **Strongly consider using instead of
  hand-rolling §5.**
- **[KazKozDev/live-translation](https://github.com/KazKozDev/live-translation)** —
  essentially this exact app, but **macOS only**. Whisper + local Gemma + glass
  overlay, fully offline. Read its approach to dedup/sentence reconstruction.
- [collabora/WhisperLive](https://github.com/collabora/WhisperLive)

**Closest existing products** (nobody combines all four of: comprehension-first
translation + reply coaching in target language + always-on overlay + fully local):
- [Smooth AI](https://www.trysmooth.ai/) — "AI meeting copilot for non-native
  professionals," suggests answers on the spot. Closest to the concept.
- [Hedy AI](https://www.hedy.ai/post/ai-meeting-assistant-non-native-english-speakers/) — non-native speaker meeting assistant
- [Cluely](https://cluely.com/) — invisible overlay UX, ~300ms claim, 12+ languages
- [DeepL Voice for Meetings](https://www.deepl.com/en/products/voice/deepl-voice-for-meetings) — strongest NL→EN quality
- [Zoom AI Companion](https://www.zoom.com/en/products/ai-assistant/features/accessibility/) — native, 46 languages

**Research:**
- [Re-Translation Strategies for Long Form, Simultaneous, Spoken Language Translation](https://arxiv.org/abs/1912.03393) (Google)
- [How "Real" Is Your Real-Time SimulST System?](https://direct.mit.edu/tacl/article/doi/10.1162/tacl_a_00740/128861/) (TACL)
- [Turning Whisper into Real-Time Transcription System](https://arxiv.org/pdf/2307.14743) — LocalAgreement, 3.3s avg (too slow; AlignAtt is better)
- [AlignAtt4LLM, IWSLT 2026](https://arxiv.org/pdf/2606.03967)

**Latency reference (2026):** streaming ASR first-word 100–300ms (Deepgram Nova-3,
Gladia, AssemblyAI at 5–7% WER); translation adds 100–400ms. Voxtral Mini is
sub-200ms configurable and lists Dutch among its 8 primary languages —
a fallback if faster-whisper disappoints on Dutch. Parakeet is English-focused,
not useful here.

---

## 11. START HERE in the local session

**Blocking — needed before model selection can be finalized:**

```powershell
nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv
```

Then pick the row from §3 and proceed to Phase 0.

**Also clarify:** the user reported "translation is very slow" — it was never
established whether that was *observed from a working prototype* or *predicted
from this design*. If a prototype exists, find it and read it first; the
diagnosis in §6 assumes an Ollama-based re-translation loop. If no prototype
exists, §6 is preventive and Phase 2 should be built two-tier from the start.

**First thing to build:** Phase 0 — PyAudioWPatch loopback → 10s WAV → play it
back and confirm it sounds correct. Everything else depends on that working.
