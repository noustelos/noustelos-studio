# CLAUDE.md — noustelos.gr portfolio + The Artifact

Static portfolio site for **noustelos.gr** (Noustelos Studio), plus a hidden AI
chat playground called **The Artifact**. Two deploy paths that are **not
coupled** — know which one a change needs.

## Deploy models (important)

| What | Lives in | Goes live via |
|------|----------|---------------|
| Portfolio site + the Artifact **front-end** | repo root, `secret-artifact/` | **GitHub Pages**, push to `main` = live (no build step) |
| The Artifact **engine** (Cloudflare Worker) | `engine/` | **`cd engine && npx wrangler deploy`** (separate Cloudflare auth) |

- Pushing to `main` updates the *front-end* only. The Worker keeps running its
  last `wrangler deploy` until you redeploy it — editing `engine/worker.js` and
  pushing does **nothing** to the live engine.
- `CNAME` → `noustelos.gr`. Repo: `github.com/noustelos/noustelos-studio`.
- CSS/JS are hand-minified: edit `styles.css` / `script.js`, then regenerate the
  `.min` files (CSS via `tools/minify-css.js`). Both source and min are committed.
- **Deploy reality: main-only serve, NO remote branch preview, push = instant
  live.** GitHub Pages serves ONLY `main`, so a feature branch is invisible until
  merged — there is **no second chance after `git push origin main`**. The ONLY
  pre-deploy gate is a **local preview (VS Code Live Server / `python3 -m
  http.server`)**; use it to eyeball before merging. Safe flow: branch → local
  preview → STOP for review → merge `--ff-only` to main → push → live-verify on
  noustelos.gr (hard refresh). **`?v=` cache-bust bump on CSS changes:** the
  `styles.min.css?v=YYYYMMDD` query is a single canonical version string repeated
  across ~29 HTML files; bump it site-wide (date) whenever the CSS changes so
  browsers fetch the new file.
- **JS cache-bust is SEPARATE from the CSS one.** `script.min.js?v=…` is its OWN
  version token and is referenced by **`index.html` ONLY** (the homepage is the one
  page that loads `script.min.js`; the split-URL content pages don't), so bump it
  there alone whenever the JS changes — it does NOT need the site-wide ~29-file
  sweep the CSS token does. It's a short descriptive tag, not a date (e.g.
  `?v=gmail01` → `?v=herocopy01`). Rule of thumb: **CSS changed → bump
  `styles.min.css?v=` site-wide; JS changed → bump `script.min.js?v=` in
  `index.html`.**
- **Bilingual homepage i18n = every string lives in 3 places — edit ALL or the
  page half-updates per language/load.** A homepage `data-i18n` string is defined
  (1) inline in `index.html` as the EN default, (2) in `script.js` in BOTH the `en`
  and `gr` `translations` blocks, AND (3) the SAME two in the **hand-minified
  `script.min.js`** (the page loads the `.min`). So one logical string = up to FIVE
  literal edits (inline + en + gr in `script.js` + en + gr in `script.min.js`).
  Miss one and the site shows stale copy in one language or after the JS loads.
  (Full detail in the "Homepage copy lives in THREE places" + split-URL bullets
  below; this is the deploy-checklist summary.)

## ⭐ Honesty principle (copy / marketing) — PERMANENT RULE

**All public-facing copy — site, blog posts, social, sales decks — must be ACCURATE
about what is LIVE today vs. designed / on the roadmap.** When you write, propose,
or edit any marketing copy, **actively flag and fix overclaims** — don't wait to be
asked. Accuracy protects the sale: a buyer's due-diligence WILL surface inflated
claims, and an honest story that holds up beats an impressive-but-fragile one. When
copy outruns reality, propose a corrected version that stays just as persuasive.
(This is the working rule behind the [[live-site-copy-integrity]] memory.)

**Known limits to hold the line on (current as of 2026-06):**
- **AskSingapore.ai = standalone LIVE DEMO; the DOMAIN is FOR SALE (2026-07).**
  It is NOT connected to the AskSantorini engine — no Workers, no shared runtime,
  no end-to-end product — so never claim "runs on the shared engine/codebase" or
  "sibling instance in production." Honest frame: a self-contained concept demo
  (served at https://asksingapore.ai) that previews a second destination; the
  asksingapore.ai domain is offered for acquisition (mailto with subject
  "AskSingapore.ai domain inquiry" via the homepage card's Domain-for-sale line).
- **White-label = DESIGNED blueprint, NOT sold / multi-tenant-live.** Say "built to
  be replicated," NOT "delivered as SaaS" — zero instances have been sold.
- **`/redeem` = intent / activation evidence BEFORE payment, NOT a confirmed
  transaction.** Never "highly converting" — it's a pilot with no conversion data.
- **verified-contact = verified ONLY where Places data exists**; the grounding path
  is **name-only by design**. NOT "every recommendation verified."
- **Founder = solo operator-turned-builder with an AI-assisted workflow** — NOT a
  traditional dev / established agency. The authentic story is STRONGER; don't
  inflate it.
- **The three `.dev` domains (notso.dev / trustno.dev / unacceptable.dev) are
  UNANNOUNCED (2026-08).** They exist in the owner's plans but are still in build —
  do NOT mention them in site copy, the About, `llms.txt`, the Site Assistant's
  fact list, or anywhere else public until the owner says they ship.
- **Codebase = maintained with an active roadmap** — NOT "zero tech debt."
- **"source-grounded" applies ONLY to the AI concierge**, NOT the pool-care landing
  page or the calendar widget.
- **AskCarnivore.com = the bot IS LIVE and answering (verified 2026-09-06).**
  ⚠️ This REPLACES the old "the bot is NOT built" line, which was stale from
  2026-08: the router shipped on 2026-08-16 and a live `POST /api/ask` returns a
  real routed answer (topic match + videos, `meta.index_source:"kv+sheet"`) from a
  curated index of **19 topics × 27 creators**, with `/embed`, `/highlights` and
  `/about` all serving. Its Work card now carries **`Live · v0`**. The honest
  ceiling is `v0`, NOT `Featured Launch`: nothing calls the scanner on a schedule
  (the `POST /api/scan` endpoint is live and token-guarded, but the host runs no
  cron for it), RAG/vector is deliberately deferred, three recently added topics
  answer nothing until a scan fills them, and the site itself still shows an
  "in development" strip. Never claim a finished product, a cron-fed index, or
  guaranteed coverage.
- **AskCarnivores.com (with an S) = a DIFFERENT project, and it IS live (2026-08).**
  The **portal**: a static bilingual directory of carnivore creators, doctors and
  first-person accounts, EN + EL, every link going straight to the source. Not an
  AI product — no bot, no model, no generated answers anywhere in it. Its Work card
  carries **`Live · v1`**, which is the honest ceiling: the site is genuinely live
  and finished as a directory, but it ships its own under-construction notice and
  the planned tools (macro calculator, electrolytes, Get Started) do not exist, so
  the card says the tools are not built yet. Do not promote it to `Featured Launch`
  while that notice is still on the site.
  ⚠️ **The two are one letter apart and are deliberately siloed** — separate repos,
  separate Cloudflare Pages projects, separate secrets and analytics, no shared code.
  `askcarnivores.com` → `github.com/noustelos/ask-CARNIVORES`; `askcarnivore.com` →
  `github.com/noustelos/askCarnivore-Ai`. Never describe one as a page or feature of
  the other, and never merge the two cards.
- **milAI24.gr = IN DEVELOPMENT (2026-11).** An AI phone receptionist (persona: Mila)
  on its own domain, repo and Cloudflare Pages project — siloed from this site. LIVE
  today: a demo line where Mila answers in Greek, notes the request and EMAILS the
  owner a summary (tested end to end). NOT live: SMS alerts, any client deployment.
  It never books appointments, by design. Work card label = `In development`; do not
  promote to `Live` until a first client runs on it, and never claim SMS until the
  owner confirms it ships. No phone number, prices or provider names in site copy.

## The Artifact — architecture

Confusingly named, so pin it down:

- **"brains" = the front-end** → [`secret-artifact/index.html`](secret-artifact/index.html)
  Self-contained HTML/CSS/JS (no build). It's only the UI: chat window, the
  Persona Tuner sliders, localStorage transcript memory, voice (STT/TTS), boot
  splash. It holds **no secrets** and **no AI logic** — it just POSTs to the engine.
  Live at https://noustelos.gr/secret-artifact/. **No longer hidden** — it's now a
  portfolio project: an "The Artifact" card in `index.html` Selected Work links to
  it (View Project) and to its architecture write-up
  [`artifact-details.html`](artifact-details.html) (Project Details), it's
  `index,follow` + in `sitemap.xml`. Still passphrase-gated; access stays opt-in
  (see Passphrase gate / "now public" note below).
- **"engine" = the Worker** → [`engine/worker.js`](engine/worker.js)
  Where the *real* AI brains live: Google API key (secret), system prompt /
  persona, temperature, the Gemma call, Sheets logging, passphrase gate.
  Live at `https://artifact-engine.avatar68.workers.dev` (POST `/api/chat`).
  Config in [`engine/wrangler.toml`](engine/wrangler.toml); full deploy notes in
  [`engine/README.md`](engine/README.md). Apps Script logger: `engine/apps-script.gs`.

**Request shape** (browser → engine):
```json
{ "messages": [{"role":"user|model","text":"..."}],
  "passphrase": "…",
  "persona": "gemma|dion",
  "stream": true,
  "memory": ["pinned fact", "…"],
  "params": { "temperature": 0-2, "sarcasm": 0-100, "seriousness": 0-100 } }
```
The engine returns `{ "reply": "…" }`, or `401 {"error":"locked"}` if the
passphrase is missing/wrong. A `{ "verify": true, "passphrase": "…" }` call just
validates the passphrase without spending a model call.

**Streaming:** with `"stream": true` the engine instead returns a
`text/event-stream` — `data: {"delta":"…"}` per token, then `data: {"done":true}`
(or `data: {"error":"…"}`). It proxies Google's `:streamGenerateContent?alt=sse`,
strips the `thought:true` reasoning parts, and logs the assembled reply to the
Sheet on completion (`worker.js` `streamReply`/`extractDelta`). The front-end
(`secret-artifact/index.html` `streamInvoke`) reads the SSE and fills the bot
bubble token-by-token; the bubble's read-aloud button speaks the span's CURRENT
text so a streamed answer still plays in full. Thinking still happens BEFORE the
answer, so the typing dots stay during reasoning, then tokens stream in.
**Heartbeats (don't remove):** during the thinking phase Gemma emits many chunks
with ZERO answer tokens, so the Worker→browser SSE would sit idle for seconds and
the connection gets cut → "SIGNAL LOST" mid-thought (reproduced on both WiFi and
5G, so not a proxy issue). `streamReply` therefore writes an SSE comment `: open`
immediately and `: hb` on every answer-less chunk (comment lines start with `:`,
which the client ignores) to keep the pipe warm. It also `console.log`s
`artifact stream upstream <status>` and `artifact stream done chars:N heartbeats:N`
(and `console.error`s `artifact stream error:`) — watch them with
`cd engine && npx wrangler tail`. A healthy turn logs e.g. `chars:497 heartbeats:44`.

### Features built on the Artifact (all front-end unless noted)
- **Web search (Gemma only, opt-in grounding — ENGINE-side)** — the user grounds
  a SINGLE answer in live Google Search two ways. Off by default and never for
  DION. Handled entirely in `worker.js` (no front-end change) by `detectSearch`,
  which checks the last user turn (anchored with a separator lookahead, not `\b`
  — Greek isn't ASCII `\w`, same caveat as the memory commands):
  **(A) a LEADING verb** — `ψάξε`/`ψάξτε`/`γκουγκλάρισε`/`γκούγκλαρε`/`search`/
  `/search` at the start → the verb is STRIPPED from the prompt so the query
  reads clean (if nothing follows the verb, the original is kept);
  **(B) a web/internet PHRASE anywhere** — `στο ίντερνετ/διαδίκτυο/δίκτυο/google`,
  `από το ίντερνετ`, `search the web/internet/online`, `on the web/internet`,
  `google it/that/this`, `look it up` → search WITHOUT stripping (natural
  language, leave the sentence intact). `για το ίντερνετ` does NOT match (needs
  `στο/από το`), so it won't fire on normal talk. On a hit the handler attaches
  `tools:[{ googleSearch: {} }]` to the Google request (folded into BOTH
  `streamReply` and `callGemma`, incl. their systemInstruction-400 fallbacks).
  Field is `googleSearch` (the Gemini-2+ name) — NOT the deprecated 1.5
  `googleSearchRetrieval`. `gemma-4-31b-it` supports grounding via the Gemini
  API; the AI Studio toggle does NOT carry into our API calls (every request is
  stateless), so the tool MUST be sent per-request. The model decides whether to
  actually search; we only make the tool available when the trigger is present.
  Grounding metadata (citations) is NOT surfaced — only the answer text streams.
  **Needs `cd engine && npx wrangler deploy`** (engine change, not front-end).
- **Long-term memory (Gemma + OWNER only, Sheet-backed, RAG-lite)** — a small
  curated set of pinned facts, SEPARATE from the transcript. The user adds one by
  typing `θυμήσου …` / `να θυμάσαι …` / `remember …` / `/remember …`; `/memory`
  (`μνήμη`) lists them numbered, `/forget N` drops just #N (`σβήσε 2`, `ξέχασε 2`),
  `/forget` (`ξέχασέ τα`, `σβήσε τη μνήμη`, `/forget all`) clears all. The command
  PARSING is still front-end (`parseMemoryCommand`, gated to `persona==='gemma'`,
  Greek separator-lookahead not `\b`), but the **store is now SERVER-SIDE in the
  Sheet "Memory" tab** — durable, **cross-device**, and **owner-only** (was
  per-device `localStorage`). Flow: front-end `memoryOp()` POSTs
  `{ passphrase, persona:'gemma', memoryOp:{type,fact?,index?} }` to the engine;
  the Worker gates `who==='owner'` (else 403) and `handleMemoryOp` mutates the
  Sheet via Apps Script `mem-add`/`mem-list`/`mem-forget`/`mem-clear`/`mem-import`.
  **Reads:** every owner Gemma turn folds the list into the `// PERSISTENT MEMORY`
  block — `worker.js` `getOwnerMemory` reads the Sheet but **caches in KV for 60s**
  (`mem:cache`, write-through on mutations) so turns don't pay an Apps Script
  round-trip each time; a MANUAL Sheet edit shows up within that 60s TTL. The
  front-end keeps `localStorage` only as a display cache + a **one-time migration**
  (`migrateMemoryOnce`, flag `artifact.memory.migrated.v1`) that bulk-imports any
  pre-existing local facts. Capped 100×500 chars. NOT for DION; guests get none.
  **Optional token:** set Apps Script Script-Property `MEM_TOKEN` + Worker secret
  `MEM_TOKEN` to gate the mem-* endpoints (logging stays token-free). **Changing
  it needs BOTH `wrangler deploy` AND an Apps Script "New version" redeploy.**
- **Reference documents (Drive "Artifact" folder, Gemma + OWNER only)** — the
  Drive folder named **`Artifact`** (in **My Drive**; `getFoldersByName` doesn't
  search Shared drives) has **two subfolders**, two tiers of context:
  - **`Artifact/Profile/` = Global Context, ALWAYS on.** Every owner Gemma turn
    folds it into a `// PROFILE (GLOBAL CONTEXT)` block — no command, no flag (keep
    the profile SHORT, it costs tokens every turn). `worker.js` `getProfileContent`
    → `renderProfileBlock`, KV-cached 5min (`profile:cache`). **`/my_profile`**
    (`προφίλ`) just LISTS the profile files (front-end `showProfile` → `drive-list`).
    ⚠️ Do NOT put the command reference in the profile — that's what `/dir` is for
    (a big always-on block both bloats every prompt and lengthens the cold first
    read → "no answer, just the spiner" on turn 1). The owner reads (memory +
    profile + library) run **concurrently** (`Promise.all`) and each Apps Script
    round-trip is bounded by `SHEETS_TIMEOUT_MS` (6s, `AbortSignal.timeout`) so a
    slow cold read **fails open** (empty block that turn) instead of stalling the
    pre-stream awaits and tripping SIGNAL LOST. **But the STANDALONE command path
    (`handleDriveOp`: `/lib`, `/read`) gets a longer `DRIVE_OP_TIMEOUT_MS` (20s)** —
    it has no stream to protect, and a COLD Apps Script container alone can blow 6s
    (so the first `/lib` after idle would time out → "Drive error… timeout", then
    "wake up" and work on the 2nd try), while `/read` also opens each Doc via the
    slow `DocumentApp.openById`. `sheetsMemoryCall` takes an optional 4th
    `timeoutMs`; only `handleDriveOp` passes the 20s — the per-turn folds keep 6s.
  - **`Artifact/Library/` = selective, loaded on demand.** **`/lib`** (`βιβλιοθήκη`)
    lists it numbered (like `/memory`; front-end `listLibrary` → `lib-list`, caches
    the order in `libIndex`). **`/read N`** / **`/read 1+2`** (also `1,2`, `1-3`,
    `all`, and Greek `διάβασε 1+2`) loads the chosen files — **REPLACE semantics**
    (a new `/read` swaps the selection, not additive); **`/read off`** unloads.
    Parsing is front-end (`parseReadCommand`/`parseIndexList`/`runRead`, gated to
    `persona==='gemma'`); the bare word form only fires when a number/keyword
    follows (so "read this for me" isn't swallowed). On `/read` the front-end calls
    `lib-read {names}` and shows **`✅ Διάβασα: …`** from the engine's `read[]`
    (the files that actually yielded text — so PDFs/images that extract nothing are
    reported as skipped, not silently loaded). The loaded names live in
    `libSelection` (IN-MEMORY → resets on reload, keeps the token cost opt-in) and
    ride along as `libFiles:[…]` on each Gemma turn; the engine folds them into a
    `// LIBRARY` block (`getLibraryContent` → `renderLibraryBlock`, KV-cached per
    selection under `lib:<sorted-names>`, warmed by `handleDriveOp` lib-read).
  - **No separate OAuth/API project:** the Apps Script runs AS the owner, so
    `engine/apps-script.gs` uses `DriveApp`/`DocumentApp` on the owner's own Drive
    (gated by the same optional `MEM_TOKEN`). `driveSubfolder` finds Profile/Library
    under the `Artifact` root; `listFiles`/`readFiles` are shared by `driveList`/
    `driveRead` (Profile) and `libList`/`libRead` (Library). Both capped
    `DRIVE_MAX_CHARS`=12000, `### filename` headers; only **Google Docs + text/md/
    csv/json** are extracted (**PDF/images/Office skipped** — need OCR/convert).
  - ⚠️ `DriveApp`/`DocumentApp` need Drive+Documents scopes; the "New version"
    deploy does NOT prompt — consent is triggered by **RUNNING a function in the
    editor** (pick `driveList` → ▶ Run → Review permissions → Allow, once). The
    scopes are unchanged from the old `/docs` model, so an already-authorized script
    needs no re-consent. (Replaces the old all-or-nothing `/docs` toggle — REMOVED.)
  - ⚠️⚠️ **The `auth/documents` scope must be EXPLICIT in `appsscript.json`, or
    `/read` fails SILENTLY** (debugged 2026-06-20). Symptom: `/lib` works but
    `/read N` always returns "📚 Δεν μπόρεσα να διαβάσω κείμενο… (ίσως PDF/εικόνα)"
    even for a real Google Doc. Cause: `listFiles` uses only `DriveApp` (Drive
    scope, already granted), but `extractFileText`'s `DocumentApp.openById` needs
    `https://www.googleapis.com/auth/documents` — and if the manifest's `oauthScopes`
    array is explicit but omits it, the editor does NOT prompt; `openById` throws
    "You do not have permission to call DocumentApp.openById", which
    `extractFileText`'s `try/catch` SWALLOWS (returns `""`) → reported as
    "no extractable text" (looks like a PDF/empty-file issue, not an auth one).
    **Fix:** Project Settings → show `appsscript.json` → add to `oauthScopes`:
    `auth/documents`, `auth/drive`, `auth/spreadsheets` → Save → ▶ Run any
    `DocumentApp` function → Allow → redeploy "New version". **Diagnose** by Running
    a one-off in the editor that calls `DocumentApp.openById(...).getBody().getText()`
    inside a bare `try/catch` and `Logger.log`s the exception — `THREW: …permission…`
    pinpoints the missing scope vs. `OK len=N` (genuinely empty/table-only Doc).
- **Command directory (`/dir`)** — a STATIC, front-end listing of every owner
  command (`εντολές` also triggers it), rendered from the `COMMANDS_HELP` const in
  `secret-artifact/index.html`. No model call, no engine round-trip — handled in
  the dispatch next to `/voices`, so it works in either persona. It's the single
  source of truth for the command reference; deliberately NOT folded into the
  always-on profile (see the Profile warning above). Update commands here.
- **Screen clear (`/clear`)** — a SCREEN-ONLY wipe (`καθάρισε` also triggers it),
  handled front-end in the dispatch next to `/dir`, so it works in either persona
  with no model call. **Deliberately distinct from RESET:** the header RESET
  button (`handleReset`) clears the visible bubbles AND the persisted `history`
  (`artifact.history.v1` / `.dion.v1`) and repaints a "Memory wiped" greeting;
  `/clear` only blanks the DOM (`stream.innerHTML=''` + `stopSpeak()`) and leaves
  `history` INTACT — the engine keeps full multi-turn context and a reload /
  persona switch repaints the prior messages. It touches NOTHING else (long-term
  Sheet memory, profile, library selection, persona, params, skin all untouched).
  Shows a brief Greek system line. ⚠️ Don't "tidy" it into RESET — the whole point
  is the screen-vs-transcript distinction.
- **Persona switch (DION concierge)** — a SECOND voice shares the same chat UI.
  While unlocked, typing the bare word `DION` or `GEMMA` (case-insensitive) flips
  voices with NO model call — it's a control command, not a message. Active
  persona persists in `localStorage` (`artifact.persona.v1`) and rides along as
  `persona` in every request. **Separate transcripts:** each persona keeps its
  own history key (`gemma` → `artifact.history.v1` (unchanged, keeps old memory);
  `dion` → `artifact.history.dion.v1`); switching repaints the stream from the
  active persona's history — the conversations never mix. **Engine side:**
  `worker.js` reads `body.persona`; `"dion"` selects `DEFAULTS.DION_SYSTEM_PROMPT`
  (the Mykonos concierge persona, kept INLINE — it's a creative voice, not a
  secret; `env.DION_SYSTEM_PROMPT` overrides), anything else = the default Gemma
  `SYSTEM_PROMPT`. The persona dials still fold in on top of either. **Logging:**
  `persona` is sent to the Sheet and routes the row to a per-persona tab (see
  Gotchas). Add a persona = add a `DEFAULTS.*_SYSTEM_PROMPT`, a front-end keyword,
  and a `PERSONA_TABS` entry in `apps-script.gs`.
- **Persona Tuner** — "Tuning Console" toggled by the header `#tune`
  sliders/hamburger icon. Sliders: temperature (cyan), sarcasm (magenta),
  seriousness (violet). Values persist in `localStorage` (`artifact.params.v1`)
  and ride along in `params`. The panel is a **floating dropdown OVERLAY**
  (`position:absolute`, anchored under the header via a JS-measured `--header-h`)
  — it floats over the chat and does NOT reflow it; auto-closes on send and on
  outside tap. (Was an in-flow `max-height` block; that shoved the conversation
  around on iPhone — don't go back to that.) **Quick presets:** three one-tap
  buttons at the top of the panel (`.tuner-preset`, `PRESETS` map in JS) set all
  three sliders at once, each tinted by the matching slider accent —
  *Brainstorming* (cyan: temp 1.9 / sarcasm 27 / seriousness 18), *The Mirror*
  (magenta: 0.9 / 72 / 54), *The Architect* (violet: 0.3 / 0 / 90). Applying one
  persists to `artifact.params.v1` like a manual drag; the active button lights
  up only while the live values still match it (`updateActivePreset`, cleared on
  any slider input). **Engine side:** `worker.js`
  `resolveTemperature` (clamp 0–2, falls back to `env.TEMPERATURE`) +
  `buildSystemPrompt` (folds the dials into the systemInstruction).
- **Voice** — dictation via `webkitSpeechRecognition` (hard-set `el-GR`, mic
  hidden where unsupported, auto-sends transcript); read-aloud is **cloud TTS via
  ElevenLabs** (voice **"Elias"**, male, multilingual EL+EN) with a per-bubble ▶/■
  play/stop toggle. **On-demand ONLY** — tapping ▶ on a bot bubble (NO auto-read,
  so credits are only spent when the user asks to listen). **Engine-proxied — the
  ElevenLabs key NEVER touches the front-end:** the front-end POSTs
  `{ passphrase, text }` to **`POST /api/tts`** (`worker.js` `handleTts`), gated
  with the SAME passphrases as the chat (owner + guest); the Worker calls
  ElevenLabs with the secret `ELEVENLABS_API_KEY` + `ELEVENLABS_VOICE_ID`
  (`LjADh1ECU2fAah7OCeE8`) + `ELEVENLABS_MODEL` (`eleven_flash_v2_5` — multilingual,
  cheap, low-latency) and streams back `audio/mpeg`. **No user-input logging.**
  **Length cap (`TTS_MAX_CHARS`, live `[vars]`=10000):** `handleTts` slices the
  text to this many chars before calling ElevenLabs (cost guard). It was **2000**,
  which **clipped long answers mid-sentence** (the read-aloud just stopped partway,
  debugged 2026-06-30) — raised to 10000 (covers a full owner answer at 8192 output
  tokens; `flash_v2_5` allows up to 40k/request). The front-end sends the WHOLE
  cleaned text with no cap, so this engine value is the only limit; **changing it
  needs `cd engine && npx wrangler deploy`** (and the browser `ttsCache` holds the
  old clipped audio per-text, so hard-refresh to re-fetch a previously-played reply).
  Errors → `401 locked` / `400 no_text` / `429` (credits exhausted) / `502
  tts_failed`; on any non-OK the front-end **fails quietly to idle** (NO browser-
  voice fallback by design — owner chose Elias-for-everything). **Front-end
  (`secret-artifact/index.html`):** one shared reused `<audio>` element; `speak()`
  fetches the MP3, caches the object URL **per cleaned-text in `ttsCache`** so a
  replay never re-charges, and plays it. **iOS unlock:** a tiny `SILENT_AUDIO`
  data-URI is played inside the ▶ tap (`unlockTTS`, called AFTER `stopSpeak` so the
  priming clip isn't paused mid-play, and also on send/mic taps) to satisfy
  Safari's gesture requirement for later programmatic `play()`. `cleanForSpeech`
  (unchanged) strips emojis (`\p{Extended_Pictographic}`, ZWJ/VS/keycap) and
  markdown markers (`* _ \` # > ~ |`) before sending so ElevenLabs doesn't read
  symbols / emoji names aloud (and we don't pay for them). **`/voices` (`φωνές`)**
  now just reports the active cloud voice (Elias) — it no longer enumerates the
  device's browser voices. ⚠️ **Needs `cd engine && npx wrangler deploy`** for the
  new route + the `ELEVENLABS_API_KEY` secret (`wrangler secret put`). The old
  `speechSynthesis` / `pickVoice` / `VOICE_NAMES` (Nikos/Melina/Samantha) browser-
  voice path was REMOVED.
- **Skin switch (visual only, front-end)** — a header **SKIN** button (next to
  TUNE/LOCK/RESET, half-filled-circle icon) cycles the front-end *skin*: the
  **default Vault** (obsidian + gold "Foundation" arcane look — gold/copper/
  violet-glow palette; both `--font-sans` AND `--font-mono` are **Space Grotesk**,
  so the whole Vault UI + Gemma's replies read in it) and **Neon**
  (deep-space/cyberpunk, cyan/magenta/violet; Inter / Fira Code fonts). Pure presentation: NO engine call,
  NO effect on persona/transcript/memory/params. The whole visual identity is
  variable-driven — `:root` holds Neon as the CSS *base*, `:root[data-skin="vault"]`
  overrides it. ⚠️ Note the asymmetry: Vault is the DEFAULT skin (applied via the
  `data-skin="vault"` attribute) even though the bare `:root` variables are Neon's
  — i.e. the default skin DOES carry a `data-skin` attr; only an explicit Neon
  choice removes it. Accents live as bare R,G,B **triples** (`--rgb-1/2/3`,
  `--rgb-bg0/1/2`) so any `rgba(var(--rgb-1), .35)` glow themes; named colors
  (`--glow-cyan` etc.) derive from them, so swapping a triple recolors everything.
  The chat **input field uses Space Grotesk** (in the Google Fonts import,
  `.artifact-input` `font-family`) across BOTH skins — not skin-switched (Neon's
  base body font is still Inter; Vault's whole UI is now Space Grotesk too). The
  old Cormorant Garamond / JetBrains Mono import was REMOVED once Vault stopped
  using them. To add a skin: add a `:root[data-skin="<name>"]` block + the name to the JS `SKINS` array.
  Persisted per-device in `localStorage` (`artifact.skin.v1`); a tiny `<head>`
  bootstrap sets `data-skin="vault"` BEFORE first paint UNLESS the saved value is
  `neon` (so a fresh visitor / storage-off both get Vault, no flash); `applySkin`
  removes the attr for Neon and retints the `theme-color` meta.
- **Boot splash** — 5s "ARTIFACT" intro that fades into the chat (themes with the
  active skin — gold→copper gradient under Vault).
- **Desktop "zen reading" mode (viewport > 1024px, front-end CSS only)** — a
  single `@media (min-width: 1025px)` block in `secret-artifact/index.html` makes
  the chat full-screen HEIGHT (`.artifact` → `height:100dvh`, edge-to-edge top↔
  bottom: `border-radius:0`, top/bottom rails dropped, side rails kept as a frame)
  with width capped at `max-width:1080px` for line-length readability (`body`
  padding zeroed so it centers in the full-width viewport). Type scales to a
  calmer base — bubbles to **1.25rem** by overriding the skin's own `--msg-size`
  var (so BOTH Vault and Neon scale from their own proportion, no re-skin), plus
  roomier header/stream/toolbar padding and `line-height:1.65`. The input row
  scales WITH the type (input 1.15rem, send/mic enlarged + radius bumped) so the
  bigger fonts never break the toolbar. NOTHING is restyled — every color/border/
  shadow stays variable-driven, so the desktop view inherits the active skin
  untouched; it ONLY scales. Lives right above the `prefers-reduced-motion` block,
  after the `max-width:480px` mobile block. **Two "zen-industrial" terminal
  touches (desktop only, both skin-driven):** (1) a recessed **console-screen
  frame** on `.artifact-stream` — `margin` + inset `border`/`border-radius` +
  darker `rgba(var(--rgb-bg0))` bg + inset shadow, so the thread reads as a screen
  inside the console bezel (the typing indicator is a sibling OUTSIDE the stream,
  so it gets `margin-left:3.5rem` to line up with the inset thread instead of
  poking out left); (2) a command-prompt **`/>` glyph** sitting INSIDE the input
  where the caret begins — a "type here" prompt for both the message and the
  passphrase. It's `.artifact-toolbar::before`, **absolutely positioned**
  (`position:absolute; left:2.35rem; top:50%`) over the input's left padding with
  `pointer-events:none` (clicks still focus the field); `.artifact-input` carries
  an extra `padding-left:3.1rem` so typed text/placeholder never overlap it.
  Bigger + bold (`1.4rem`/`700`), `var(--glow-cyan)` = the skin's primary accent →
  gold/amber in Vault, cyan in Neon, echoing the `THE ARTIFACT />` title. (The
  toolbar gets `position:relative` desktop-only as the glyph's containing block,
  and symmetric padding.) We deliberately did NOT import the mock's Courier font
  or green/amber palette — the amber already maps to Vault's gold via the accent var.
- **iOS viewport fit** — chat pinned to `visualViewport` height, anchored
  top-only (NOT `inset:0`), so the input stays above the keyboard. `setAppHeight`
  writes BOTH `--app-height` (= `vv.height`) and `--app-top` (= `vv.offsetTop`);
  the fixed `.artifact` uses `top: var(--app-top)` so when iOS scrolls the visual
  viewport down to fit the keyboard, the whole chat follows and the input stays
  on screen. (Height-only/`top:0` left the input pushed BELOW the visible area —
  the user had to scroll to find the passphrase/input field. Don't drop the
  offsetTop tracking.)
- **iOS focus discipline** — on touch devices the page NEVER programmatically
  focuses the input (`isTouch` + `focusInput()` no-op; all convenience focus
  calls route through it). Auto-focus on touch was popping the keyboard at random
  during voice turns — keep focus user-initiated on touch.
- **Passphrase gate** — server-side in the Worker. Accepts MULTIPLE codes:
  `PASSPHRASE` (→ logged as "owner"), `GUEST_PASSPHRASE` (→ "guest"), and/or a
  comma-separated `PASSPHRASES`. `collectPassphrases()` maps each code→role; the
  matched role is logged to the Sheet "Who" column. Revoke a guest with
  `wrangler secret delete GUEST_PASSPHRASE` (instant, runtime — no redeploy).
  Conversations never mix (memory is per-device localStorage; Worker stateless).
  UI: input STAYS a PLAIN `type="text"` field — NO `type=password`, NO
  `-webkit-text-security` (both made iOS treat it as a credential → AutoFill bar
  raised the keyboard and a saved password haunted the chat input). Locked state
  shown by magenta border + UNLOCK button. **Masking (now ON):** while locked the
  passphrase IS dot-masked, but **in JS, not via the field type** — the real chars
  live in `lockedEntry`, the visible field shows `MASK_CHAR` (`•`) (`maskLockedInput`
  diffs against the caret so backspace/delete/paste stay in sync). `handleSubmit`
  reads `lockedEntry` while locked (falls back to `input.value` for the
  mic/programmatic path, which fires no `input` event); `lock()` clears both. Keep
  it pure-JS — do NOT reintroduce password type / text-security. LOCK re-locks.
  **"Now public":** the Artifact is linked from the portfolio (see the brains
  bullet); the gate is the only thing keeping it owner/guest-scoped. The guest code
  `2026` is the public access code, **handed out on request by email** — NOT shown
  on the site; the `index.html` contact form has an opt-in checkbox (`name=artifact`
  → `work.artifact`/`contact.form.artifactLabel`) that flips the mailto subject to
  "Artifact access request" so requests are easy to spot. There's still NO guest
  rate-limiting on the live (owner) engine — that protection stays parked on
  `artifact-public-wip` (see below), so every guest turn spends against the Google
  billing cap.

## Kill switch (chat only, owner-only)
Engine-wide OFF for everyone, triggered ONLY from the chat — **no terminal kill**.
Two secret PHRASES: `KILL_SWITCH` (owner types it → offline) and `ANTIDOTE` (owner
types it → online). `worker.js` flow: passphrase gate → `verify` short-circuit
(exempt, so the owner can unlock while killed) → `matchControlPhrase(lastUserText)`
gated to `who==="owner"` → `setKill()` toggles KV → only THEN the offline gate.
`isKilled()` reads the KV flag ONLY (`ARTIFACT_KV` key `kill`=on/off); no secret
boolean. While killed every chat returns `503 {"error":"offline","reply":KILL_MESSAGE}`;
the brains catch 503 and show the offline text calmly (not "SIGNAL LOST"). A guest
code never triggers it; guessing the phrase is useless without the owner passphrase.
**KV is REQUIRED** (Worker is stateless): `wrangler kv namespace create ARTIFACT_KV`
→ paste id into `wrangler.toml`, uncomment the `[[kv_namespaces]]` block, set the
`KILL_SWITCH`/`ANTIDOTE` secrets, deploy. Without the binding `setKill` returns
`kv-missing` (engine stays online). Front-end: the phrase goes through the normal
send path; on a `{control,...}` JSON response `streamInvoke` returns a
`{__control}` marker and `handleSubmit` SCRUBS the just-added user bubble + history
entry (so the secret phrase isn't persisted) and shows the result.

## SaaS Readiness Scanner (separate AI Lab tool — NOT the Artifact)
A standalone **Noustelos AI Lab utility** that evaluates whether a digital
project can become a scalable SaaS product. **Deliberately decoupled from The
Artifact** — no persona, no memory/Drive, no kill switch, no Artifact branding.
**LIVE** at https://noustelos.gr/saas-scanner.html (engine route deployed +
verified working).
- **Front-end** → [`saas-scanner.html`](saas-scanner.html): single EN-only page
  (NOT bilingual — owner choice for the MVP; the header lang-toggle falls back to
  `/ai-lab-el.html`), matches the site's light/warm editorial design system
  (reuses `styles.min.css` + `.button`/`.project-card`/`.work-status-label` etc.,
  page-specific `<style>` block for the form + result cards). Self-contained
  vanilla JS (no build). Flow: passphrase gate → form (Project Name, Description
  [required, ≥40 chars], Target Market, URL, Current Stage) → POSTs to the engine
  → renders the structured JSON as cards (score bar + label, executive summary,
  strengths/risks/technical_gaps/monetization_paths, numbered next-steps, final
  verdict) with **Copy analysis** (clipboard, HTTPS-only) + **Download** (.txt).
  ⚠️ **Styling note:** EVERY framed surface (`.scanner-panel` — gate, form, all
  result cards) AND the input/textarea/select borders use the homepage CTA
  anthracite `var(--cta)` (#29323f), NOT `--line` — one consistent dark frame
  (owner asked for "absolute consistency"). Linked from a 3rd "Experiment" card in
  [`ai-lab.html`](ai-lab.html) ("Try Scanner") AND a discreet "New tool" link in
  the homepage AI Lab service card (i18n `services.card4.tool`, EN+GR in BOTH
  `script.js` and `script.min.js`). `index,follow`, in `sitemap.xml`.
- **Engine** → **same Worker** (`engine/worker.js`), routed by **PATH**
  `POST /api/saas-scan` (the dispatch is the FIRST thing after body-parse, before
  the Artifact passphrase gate; the Artifact chat ignores the path so it's
  untouched). `handleSaasScan`: passphrase gate reuses **`collectPassphrases`** —
  the **SAME codes as the Artifact chat** (owner `PASSPHRASE` + guest
  `GUEST_PASSPHRASE`/`PASSPHRASES`), so no separate secret; revoking the guest
  code revokes both → `verify` short-circuit (UI unlock, no model call) → input
  validation → `callScanner`.
  Uses **Gemini** (`SCANNER_MODEL` — NOT the Artifact's thinking Gemma; code
  default `gemini-2.5-flash` but the **live `[vars]` override is
  `gemini-2.5-flash-lite`**, see the model-reliability note in Gotchas) with
  `responseMimeType:"application/json"` +
  `responseSchema` (`SCAN_SCHEMA`, 9 fields) + `thinkingConfig.thinkingBudget:0`
  so the budget goes to the JSON. Reuses `postJsonWithRetry` (transient-500
  retry), `extractReply`, `json`/`cors`. `parseScanJson` parses defensively
  (strips stray code fences, clamps score 0–100, fills `score_label` from the
  band if missing) → `{result}` or `502 {error}`. **Does NOT log user input.**
  Error contract → `401 locked` / `400 too_short` / `502 scan_failed|bad_format`,
  which the front-end maps to friendly copy.
- **Request:** `{ passphrase, description, projectName?, targetMarket?, url?,
  stage? }` → `{ result: {score, score_label, executive_summary, strengths[],
  risks[], technical_gaps[], monetization_paths[], recommended_next_steps[],
  final_verdict} }`. The `url` is **context-only — never server-fetched.**
- **Deploy:** engine change → **`cd engine && npx wrangler deploy`** (no new
  secret — it reuses the Artifact passphrases; `GOOGLE_API_KEY` already set). The
  page/card go live on push to `main` (no build). No rate-limiting (gated by the
  shared passphrase, handed out on email request — same posture as the Artifact).

## Website Quality Scanner (separate AI Lab tool — NOT the Artifact)
A second standalone **Noustelos AI Lab utility**, sibling to the SaaS Scanner and
likewise decoupled from The Artifact (no persona, no memory/Drive, no kill switch).
Evaluates an existing website's **launch readiness** — clarity, SEO, trust signals,
conversion, content completeness, technical basics, and **client-dependent**
material. **Bilingual via SPLIT-URL** (unlike the EN-only SaaS scanner): EN at
`website-scanner.html`, EL at `website-scanner-el.html`; the front-end sends
`lang:"en"|"el"` and the **AI report comes back in that language**.
- **Front-end** → [`website-scanner.html`](website-scanner.html) +
  [`website-scanner-el.html`](website-scanner-el.html): two self-contained EN/EL
  pages, same `styles.min.css` + anthracite `var(--cta)` framing / form aesthetic /
  Copy analysis + Download buttons as the SaaS scanner (the page-specific `<style>`
  is copied verbatim, plus a **score-breakdown** block — 7 mini bars — and a
  **raise-score** figures block). Header lang-toggle is a NAVIGATE to the sibling
  page (canonical split-page pattern). Form: **Website URL (required, context-only)**,
  Business Type, Website Goal, Current Stage, Optional Notes → POST `/api/website-scan`.
  Score bands differ from SaaS (Not Ready → Premium Ready). `index,follow`, both in
  `sitemap.xml`, 4th Experiment card in `ai-lab.html`/`ai-lab-el.html`. **Shares the
  SAME passphrase localStorage key** (`saas.scanner.pass.v1`) as the SaaS scanner, so
  unlocking one unlocks both.
- **Engine** → **same Worker** (`engine/worker.js`), routed by **PATH**
  `POST /api/website-scan` (dispatch sits right after `/api/saas-scan`, before the
  Artifact gate — so one Worker now serves artifact + saas-scan + website-scan,
  each isolated). `handleWebsiteScan`: passphrase gate reuses **`collectPassphrases`**
  (SAME codes as the Artifact + SaaS scanner — no new secret) → `verify`
  short-circuit → URL-shape validation (`url_required`) → `callWebsiteScanner`.
  Uses **Gemini** (`SCANNER_MODEL`; live `[vars]` = `gemini-2.5-flash-lite`) with
  `responseSchema`=`WEBSITE_SCAN_SCHEMA` (11 fields incl. a **nested 7-axis
  `score_breakdown`** of `{score,note}` and a nested `what_would_raise_the_score`
  `{current_estimate, realistic_improved_range, required_improvements[]}`),
  `thinkingBudget:0`, `maxOutputTokens:3072`. `buildWebsitePrompt(lang)` swaps the
  output language + score-band labels (EN/EL in `WEBSITE_BANDS`).
  `parseWebsiteScanJson` normalizes defensively (clamps every score 0–100, drops
  omitted axes, fills `overall_label` from the band). **Does NOT log user input.**
  Errors → `401 locked` / `400 url_required` / `502 scan_failed|bad_format` /
  `200 {error:"unreachable", message}` (fetch failed → see below).
- **REAL page fetch + signal extraction (2026-06-23) — the URL is now FETCHED.**
  Reverses the old "context-only, never fetched" stance: `handleWebsiteScan` calls
  `fetchPageSignals(url)` (BOTH sites in compare mode, via `Promise.all`) BEFORE the
  AI, so the report is grounded in real page data, not assumptions (owner choice:
  honesty / no assumption-based reports). `fetchPageSignals` → `fetchFollow` (manual
  redirect loop, each hop re-validated) → `readCapped` → `extractSignals`. Extracted
  signals (`renderSignalsBlock`): title, meta description, H1, H2/H3 (counts+samples),
  canonical, OG title/desc, viewport, robots, visible **word count**, image count +
  alt-text count, internal/external link counts, phone/email presence, CTA-word
  presence, schema.org presence + `@type`s, visible-text excerpt. The prompts
  (`buildWebsitePrompt`/`buildWebsiteComparePrompt`) now say "base the audit on these
  EXTRACTED signals" and frame the summary as *"Based on public page signals extracted
  from the provided URL…"*; they FORBID claiming a full crawl / Lighthouse / Core Web
  Vitals / ranking prediction (we have STATIC HTML only).
  **SSRF guards (full):** http/https only, private/loopback/metadata IP ranges blocked
  (`isPrivateHost`/`parseSafeUrl`/`normalizeFetchUrl`), explicit non-http(s) schemes
  rejected, redirect cap (`WEBSITE_MAX_REDIRECTS`=5), per-hop timeout
  (`WEBSITE_FETCH_TIMEOUT_MS`=9s), response-size cap (`WEBSITE_FETCH_MAX_BYTES`=1.5MB).
  Presents a normal browser `BROWSER_UA` (owner controls the URLs). ⚠️ No DNS
  resolution in the Worker, so a hostname resolving to a private IP is NOT caught —
  best-effort, acceptable for this owner-facing tool.
  **Option B refusal — NO assumption-based report.** If the fetch fails (timeout,
  non-2xx HTTP, blocked URL, non-HTML, too-many-redirects, network) OR the page is a
  **thin/JS-rendered shell** (visible `word_count < WEBSITE_MIN_CONTENT_WORDS`=25),
  the engine returns `200 {error:"unreachable", message}` and produces **NO scored
  report**. `websiteFetchRefusal(reason, lang, {status, siteLabel})` builds a localized
  (EN/EL) sentence naming the reason (e.g. "likely JS-rendered…"); the front-end shows
  `out.data.message` (falls back to `ERRORS.unreachable`). In compare mode, if EITHER
  site fails there is no comparison (the message names which site). The URL is still
  **never logged** — but it IS now fetched.
- **Request:** `{ passphrase, lang, url, businessType?, goal?, stage?, notes? }` →
  `{ result: {overall_score, overall_label, executive_summary, score_breakdown{7
  axes}, what_works_well[], what_holds_it_back[], client_dependent_improvements[],
  what_would_raise_the_score{…}, recommended_next_steps[], final_verdict, disclaimer} }`.
- **Scanner model reliability (both scanners) — 2026-06-23.** The scanners' Google
  call (`callScanner`/`callWebsiteScanner`/`callWebsiteCompare`) now passes a
  per-attempt timeout (`SCANNER_AI_TIMEOUT_MS`=18s) + retry count
  (`SCANNER_MAX_RETRIES`=2 → 3 attempts) to `postJsonWithRetry` (which gained
  `timeoutMs`+`maxRetries` params; the **Artifact chat passes neither**, so its
  streaming/heartbeat behavior is unchanged). Reason: a hung/overloaded Gemini
  response otherwise stalled the request 30s+ (the front-end spinner hung with no
  report). The timeout converts a hang into a clean `scan_failed`. **Model:**
  `gemini-2.5-flash` went through a bad **503 "overloaded" / stall** window and was
  unreliable; **`gemini-2.0-flash` is RETIRED (404 "no longer available")**;
  `gemini-2.5-flash-lite` was reliable + fast (~8-14s) and is now the live
  `SCANNER_MODEL` `[vars]` override (quality holds because the audit is grounded in
  the real extracted page signals, not model guesswork). Front-end also has a 60s
  client-side `AbortController` backstop so the spinner can never hang forever.
- **Example report (both scanners, front-end only):** since the form is behind the
  passphrase gate, a locked visitor can't preview the output — so the GATE panel has a
  **"See an example report"** button that renders a CANNED `SAMPLE_REPORT` through the
  normal `render()` path, flagged with a **"Sample"** pill in the results head (`#sample-flag`,
  shown only when `render(r, true)`; real scans call `render(r, false)`). No engine call.
  Present on `saas-scanner.html` AND both website-scanner pages (EN/EL samples).
- **Comparison mode (website scanner ONLY, EN+EL):** a **"Compare with a second website"**
  checkbox reveals a Site B block (URL + optional notes; Business Type/Goal/Stage stay
  SHARED context). Submitting sends `compare:true` + `urlB`/`notesB`; the engine branches
  in `handleWebsiteScan` to `callWebsiteCompare` (its own `buildWebsiteComparePrompt(lang)` +
  `WEBSITE_COMPARE_SCHEMA`, `maxOutputTokens:4096`) and returns `mode:"compare"`. The schema
  scores BOTH sites on Overall + the 7 axes as a `comparison[]` table (`{criterion,
  site_a_score, site_b_score, winner:"a"|"b"|"tie", note}`) plus per-site strengths,
  recommendation, verdict. Front-end: single results section with two bodies — `#single-body`
  (static) and `#compare-body` (built via innerHTML with an `esc()` HTML-escaper, table wrapped
  in `.compare-scroll` for mobile). The fetch dispatch picks `renderCompare` vs `render` by
  `result.mode`; Copy/Download dispatch via `reportToText` (compare vs single). Single scans
  carry `mode:"single"`. ~2× the cost of a single scan (still ~1 cent).
- **Deploy:** engine change → **`cd engine && npx wrangler deploy`** (no new secret —
  reuses the Artifact passphrases + `GOOGLE_API_KEY`). Pages/cards go live on push to
  `main` (no build). No rate-limiting (shared passphrase posture as the Artifact).

## GDPR Auto-Scanner (third AI Lab tool — NOT the Artifact)
A third standalone **Noustelos AI Lab utility**, sibling to the SaaS + Website
scanners and likewise decoupled from The Artifact (no persona, memory/Drive, kill
switch). Performs a **STATIC, signals-based GDPR / ePrivacy pre-audit**: fetches a
page and flags privacy-policy presence, cookie-consent banner / CMP, third-party
tracking scripts, cookie-setting embeds, hotlinked Google Fonts and form
data-collection. **Bilingual via SPLIT-URL** like the website scanner: EN at
`gdpr-scanner.html`, EL at `gdpr-scanner-el.html`; sends `lang:"en"|"el"` and the AI
report comes back in that language. **Framing is deliberately honest: indicative,
NOT legal advice** (cannot verify runtime consent firing order / real cookie storage
/ legal completeness of a policy — static HTML only). Single-site only (no compare).
- **Front-end** → [`gdpr-scanner.html`](gdpr-scanner.html) +
  [`gdpr-scanner-el.html`](gdpr-scanner-el.html): two self-contained EN/EL pages,
  SAME `styles.min.css` + anthracite `var(--cta)` framing / form aesthetic / Copy +
  Download buttons / **"See an example report"** (`SAMPLE_REPORT`, "Sample" pill) /
  60s client `AbortController` backstop as the website scanner. **Shares the SAME
  passphrase localStorage key** (`saas.scanner.pass.v1`) — unlocking any Lab scanner
  unlocks all. Form: **Website URL (required, fetched)**, Business Type, optional
  Notes → POST `/api/gdpr-scan`. Renders a score bar + **5-axis breakdown**, a
  **Detected Trackers** list (name + category pill + GDPR concern), what's-in-place /
  key-risks grid, next steps, verdict, disclaimer. 5th Experiment card in
  `ai-lab.html`/`ai-lab-el.html`, both in `sitemap.xml`, `index,follow`.
- **FAQ pages** → bilingual legal-obligations FAQ (`gdpr-scanner-faq.html` +
  `gdpr-scanner-faq-el.html`), built on the `ai-lab-faq` template (needs the
  `.ai-lab-faq > article { min-width:0 }` iOS guard), with **FAQPage JSON-LD**
  mirroring the visible Q&A. 10 questions: GDPR scope / personal data / privacy
  policy / cookies+consent (ePrivacy) / CMP / GA-Pixel-Google-Fonts / forms+lawful-
  basis / **EU AI Act** (Reg. 2024/1689, phased application; Art. 50 transparency) /
  penalties+DPAs / "a good score ≠ compliant". Framed **informational, NOT legal
  advice** (see [[live-site-copy-integrity]]) with an explicit disclaimer block;
  linked from each scanner page's disclaimer + back-linked to the scanner, both in
  `sitemap.xml`. ⚠️ Legal content — keep facts current and never overclaim.
- **Engine** → **same Worker** (`engine/worker.js`), routed by **PATH**
  `POST /api/gdpr-scan` (dispatch sits right after `/api/website-scan`, before the
  Artifact gate — one Worker now serves artifact + saas-scan + website-scan +
  gdpr-scan, each isolated). `handleGdprScan`: passphrase gate reuses
  **`collectPassphrases`** (SAME codes — no new secret) → `verify` short-circuit →
  URL-shape validation (`url_required`) → `fetchPageSignals(url, extractGdprSignals)`
  → **Option B refusal** (reuses `websiteFetchRefusal`; returns
  `200 {error:"unreachable", message}`) if the fetch fails / page is thin. `fetchPageSignals`
  gained an optional 2nd `extractor` param (defaults to `extractSignals`, so the
  website scanner is unchanged); `extractGdprSignals` calls `extractSignals` for the
  base signals (incl. `word_count` for the thin-page guard) then layers the GDPR
  signals. **Detection tables:** `GDPR_TRACKERS` (~18 vendors grouped by category —
  GA, GTM, Google Ads, Meta Pixel, Hotjar, Clarity, LinkedIn, TikTok, X, Pinterest,
  Snapchat, Yandex, Matomo, HubSpot, Segment, Mixpanel, Intercom, chat), `GDPR_CMPS`
  (~13 consent platforms — Cookiebot, OneTrust, CookieYes, Iubenda, Complianz,
  Quantcast, Usercentrics, Termly, Borlabs, Osano, TrustArc, Didomi, Cookie Notice),
  `detectGdprEmbeds` (YouTube non-nocookie / Maps / Vimeo / IG-FB / Gravatar /
  Disqus), plus policy-link scan, generic cookie-banner heuristic, Google-Fonts
  hotlink, form/consent-checkbox detection. Uses **Gemini** (`SCANNER_MODEL`; live
  `[vars]` = `gemini-2.5-flash-lite`) with `responseSchema`=`GDPR_SCAN_SCHEMA`,
  `thinkingBudget:0`, `maxOutputTokens:3072`, and the scanner timeout/retry params
  (`SCANNER_AI_TIMEOUT_MS`/`SCANNER_MAX_RETRIES`). `buildGdprPrompt(lang)` grounds the
  model in the extracted signals (forbids inventing trackers, forbids legal-audit
  claims, requires the not-legal-advice disclaimer). `parseGdprScanJson` normalizes
  defensively (clamps scores, drops omitted axes, fills label from `GDPR_BANDS`).
  **Does NOT log user input.** Response sets `result.scanned_url` (the final fetched
  URL). Errors → `401 locked` / `400 url_required` / `502 scan_failed|bad_format` /
  `200 {error:"unreachable", message}`.
- **Request:** `{ passphrase, lang, url, businessType?, notes? }` → `{ result:
  {compliance_score, compliance_label, executive_summary, score_breakdown{5 axes:
  privacy_transparency, cookie_consent, tracking_footprint, data_collection,
  third_party_exposure}, detected_trackers[{name,category,concern}], what_is_in_place[],
  key_risks[], recommended_next_steps[], final_verdict, disclaimer, scanned_url} }`.
- **SSRF / fetch** are inherited from the website scanner (same `fetchPageSignals`
  guards: http/https only, private/metadata IPs blocked, redirect cap, per-hop
  timeout, size cap). The URL **is fetched**; the URL is **never logged**.
- **Deploy:** engine change → **`cd engine && npx wrangler deploy`** (no new secret —
  reuses the Artifact passphrases + `GOOGLE_API_KEY`). Pages/cards go live on push to
  `main` (no build). No rate-limiting (shared passphrase posture as the Artifact).

## AI Visibility Scanner (fourth AI Lab tool — NOT the Artifact)
A fourth standalone **Noustelos AI Lab utility**, sibling to the SaaS + Website +
GDPR scanners and likewise decoupled from The Artifact (no persona, memory/Drive,
kill switch). Measures **how easily AI assistants (ChatGPT, Gemini, Claude,
Perplexity) can discover, parse and cite a website** — i.e. AI visibility / GEO.
**Placed FIRST in the AI Lab Tools list** (homepage grid + `ai-lab*.html`), before
the SaaS scanner (owner request). **Honest by design — the score is DETERMINISTIC**
(15 weighted checks summing to 100; the model NEVER decides the number — it only
writes the summary + 3 recommendations). Bilingual via SPLIT-URL like the website +
GDPR scanners: EN `ai-visibility-scanner.html`, EL `ai-visibility-scanner-el.html`;
sends `lang:"en"|"el"` and the AI summary comes back in that language.
- **Front-end** → `ai-visibility-scanner.html` + `-el.html`: two self-contained EN/EL
  pages, SAME `styles.min.css` + anthracite `var(--cta)` framing / form aesthetic /
  Copy + Download / **"See an example report"** (`SAMPLE_REPORT`, "Sample" pill) / 60s
  client `AbortController` backstop as the other scanners. **Shares the SAME passphrase
  localStorage key** (`saas.scanner.pass.v1`) — unlocking any Lab scanner unlocks all.
  Form: **Website URL (required, fetched)**, optional Business Type (feeds the AI
  recommendations only). Renders a score bar + grade letter (A–D), an **AI Citation
  Probability** card (clearly labelled an explicit heuristic, NOT a prediction — owner
  chose to keep it WITH the honest label), a **15-check breakdown** (pass/partial/missing
  icon + points/weight + detail), detected schema chips, top-3 recommendations, verdict,
  disclaimer. 1st Experiment card in `ai-lab.html`/`ai-lab-el.html`, both in `sitemap.xml`,
  `index,follow`. Homepage card is FIRST in the AI Lab Tools grid (i18n `labtools.aivis.*`
  in BOTH `script.js` and `script.min.js`, EN+GR).
- **FAQ pages** → bilingual `ai-visibility-scanner-faq.html` + `-el.html`, built on the
  `ai-lab-faq` template (needs the `.ai-lab-faq > article { min-width:0 }` iOS guard),
  with **FAQPage JSON-LD** mirroring the visible Q&A (9 questions: AI visibility / GEO,
  SEO overlap, llms.txt, structured data, FAQ schema weighting, robots+sitemap, "can you
  guarantee citation" = NO, the Citation Probability heuristic, content depth, "a high
  score ≠ AI will recommend you"). Framed **informational, not a guarantee of citation**
  (see [[live-site-copy-integrity]]).
- **Engine** → **same Worker** (`engine/worker.js`), routed by **PATH**
  `POST /api/ai-visibility-scan` (dispatch sits right after `/api/gdpr-scan`, before the
  Artifact gate). `handleAiVisibilityScan`: `collectPassphrases` (SAME codes — no new
  secret) → `verify` short-circuit → URL-shape validation (`url_required`) →
  `fetchPageSignals(url, extractAiVisibilitySignals)` → **Option B refusal** (reuses
  `websiteFetchRefusal`; `200 {error:"unreachable", message}`) if the homepage fetch
  fails / page is thin. **PLUS three root files in parallel** (`/robots.txt`,
  `/sitemap.xml`, `/llms.txt`) via `fetchRootFile` → `fetchFollow` (each hop
  re-validated against the SAME SSRF guards as the website scanner) → `classifyRootFiles`
  (soft-404 HTML guard via `looksLikeHtmlPage`; sitemap counts if `<urlset|<sitemapindex|
  <?xml` OR referenced in robots.txt's `Sitemap:` line). `scoreAiVisibility` runs the 15
  weighted checks → score + grade (A–D, `AIVIS_BANDS`) + an explicit **AI Citation
  Probability heuristic** (`score×0.8` + bonuses for FAQ/llms/Organization). Then
  **Gemini** (`SCANNER_MODEL`; live `gemini-2.5-flash-lite`, `thinkingBudget:0`,
  `AIVIS_AI_SCHEMA` = `executive_summary`/`final_verdict`/`recommendations[3]`) writes the
  prose ONLY from the rendered check results (`renderAiVisibilityBlock`) — **fails SOFT**
  (the deterministic report still returns if the AI call errors). **Does NOT log user
  input.** Errors → `401 locked` / `400 url_required` / `200 {error:"unreachable"}`.
- **Request:** `{ passphrase, lang, url, businessType? }` → `{ result: {score, grade,
  grade_label, citation_probability{value,label}, executive_summary, final_verdict,
  recommendations[], checks[{key,name,weight,points,status,detail}], detected_schema[],
  files{robots_txt,sitemap_xml,llms_txt}, disclaimer, scanned_url} }`.
- **Honesty stance:** STATIC public-HTML analysis only — can't read JS-rendered content,
  simulate a real AI crawl, or measure live citation frequency; **llms.txt is framed as
  an emerging convention, not an official standard**; the headline is "how easily can AI
  read/cite your site" (discoverability we CAN measure), NOT "will ChatGPT recommend you"
  (the spec's original headline — dropped as an overclaim).
- **Compare mode (AI Visibility, EN+EL):** a **"Compare with a second website"** checkbox
  reveals a Site B URL field (Business Type stays SHARED, like the website scanner — Site B
  is URL-only). Submitting sends `compare:true`+`urlB`; `handleAiVisibilityScan` branches:
  `gatherAiVisibility` (fetch + 3 root files + `scoreAiVisibility`) runs for **both sites in
  parallel** (`Promise.all`); if **either** fetch fails it's Option-B refusal naming the site
  (`websiteFetchRefusal` with `siteLabel`). The **comparison table is DETERMINISTIC** —
  `buildAiVisibilityCompare` builds `comparison[]` (Overall + the 15 checks, each
  `{criterion, weight, site_a_score, site_b_score, winner:"a"|"b"|"tie"}`) straight from the
  two scored check sets; the model NEVER scores. Then `callAiVisibilityCompare`
  (`AIVIS_COMPARE_SCHEMA`, `thinkingBudget:0`) adds ONLY the narrative
  (`executive_summary`, `site_a_strengths[]`, `site_b_strengths[]`, `recommendation`,
  `final_verdict`) via `Object.assign` — **fails soft** (the table stands if the AI errors).
  Returns `mode:"compare"` with per-site `site_x_overall/grade/grade_label/citation` + the
  table. Front-end: `#single-body` (static) vs `#compare-body` (built via innerHTML with an
  `esc()` HTML-escaper, table in `.compare-scroll`); the fetch dispatch picks `renderCompare`
  vs `render` by `result.mode`; Copy/Download via `reportToText` (compare vs single). Single
  scans carry `mode:"single"`. ~2× the cost of a single scan. The single SAMPLE_REPORT
  (noustelos.gr 100/A) stays — no compare sample (owner choice).
- **Deploy:** engine change → **`cd engine && npx wrangler deploy`** (no new secret —
  reuses the Artifact passphrases + `GOOGLE_API_KEY`). Pages/cards go live on push to
  `main` (no build). No rate-limiting (shared passphrase posture as the Artifact).

## Site Assistant (PUBLIC site chatbot — NOT the Artifact)
The public-facing noustelos.gr chatbot — the friendly site guide that answers
questions about the studio + general web/AI concepts (SEO, AI visibility / GEO,
llms.txt, structured data, testimonials/social proof, landing pages, GDPR basics)
and points visitors to the right page/tool. **Replaced a separate Hugging Face
Space** (`nik-greek-my-site-bot.hf.space`, embedded as an iframe) so the system
prompt + API key now live in OUR Worker — easy to "train" (edit the prompt) and one
key to manage. Decoupled from the Artifact: own route, own SHORT system prompt, no
persona/memory/Drive/kill-switch.
- **Engine** → **same Worker** (`engine/worker.js`), route **`POST /api/site-assistant`**
  (dispatch right after `/api/ai-visibility-scan`, before the Artifact gate).
  `handleSiteAssistant`: **UNLIKE the Artifact + scanners it has NO passphrase** (it's
  for random visitors). Protected technically instead: **(1) Origin allow-list**
  (`isAllowed` vs `ALLOWED_ORIGIN` — 403 off-site; spoofable, not a hard boundary),
  **(2) per-IP KV rate limit** (`saRateLimited`, fixed window in `ARTIFACT_KV` key
  `rl:sa:<ip>:<bucket>`, default 20 msgs / 600s, fails OPEN if KV unbound → friendly
  429 with a `reply`), **(3) cheap model + tight token cap** (`SA_MODEL` ||
  `SCANNER_MODEL` = `gemini-2.5-flash-lite`, `thinkingBudget:0`, `maxOutputTokens`
  default 600, history capped 12 turns). Reuses `normalizeMessages`, `postJsonWithRetry`,
  `extractReply`. **Does NOT log user input.** Returns `{ reply }` or
  `403 forbidden` / `429 rate_limited{reply}` / `502 assistant_failed`. The default
  `SITE_ASSISTANT_PROMPT` is honest (no invented facts/prices/sections — explicitly
  forbidden from referencing site sections not in its fact list, e.g. a testimonials
  page; "not legal advice"; no overpromising rankings/citations) and bilingual
  (auto-detects EN/EL from the user). Env overrides: `SA_SYSTEM_PROMPT`, `SA_MODEL`,
  `SA_MAX_OUTPUT_TOKENS`, `SA_TEMPERATURE`, `SA_HISTORY_CAP`, `SA_RATE_LIMIT`,
  `SA_RATE_WINDOW_S`.
- **Front-end** → [`ai-chat.html`](ai-chat.html): a self-contained **native chat UI**
  (replaced the HF Space iframe) calling the Worker — message bubbles + input + typing
  indicator, themed with `styles.min.css` vars, 60s `AbortController` backstop. Chrome
  is **bilingual via `siteLanguage`** (EN/EL labels + greeting); the assistant itself
  replies in the user's language regardless. Keeps the floating `.ai-chat-button` →
  `ai-chat.html` entry on the homepage. Multi-turn: posts the running `history`
  (`{messages:[…]}`) each turn; error/limit replies are shown but NOT kept in context.
  Dropped the old `chat-hero-mark.min.js` load (the decorative iframe mark is gone).
- **Cutover:** built + deployed + live-tested. ⚠️ **Still TODO (owner):** once verified
  in the browser, **delete the Hugging Face Space `nik-greek-my-site-bot` and revoke its
  separate Gemini key** (no longer used). No new Worker secret — reuses `GOOGLE_API_KEY`
  + the existing `ARTIFACT_KV` binding.
- **Deploy:** engine change → **`cd engine && npx wrangler deploy`**. `ai-chat.html` goes
  live on push to `main`. No rate-limiting beyond the per-IP KV cap above (public route).

## Which tools use Gemini (model map — 2026-06)
After the deterministic refactor: **AI Visibility = NO Gemini** (fully deterministic),
**GDPR = NO Gemini** (fully deterministic), **Website = Gemini** (its design/clarity/
conversion axes need judgment), **SaaS = Gemini** (subjective project eval), **Site
Assistant + Artifact = Gemini**.
- **AI Visibility deterministic:** the 15-check score was always deterministic; now the
  prose is too — `aivisNarrative` (single) + `aivisCompareNarrative` (compare) build the
  summary / top-3 recommendations (failed-or-partial checks sorted by weight, mapped via
  `AIVIS_FIX`) / verdict (`AIVIS_VERDICTS`) from templated EN/EL copy. No model call →
  ~1s (was 8-14s), zero per-scan cost, 100% reliable.
- **GDPR deterministic:** detection (`extractGdprSignals`: trackers/CMP/policy links/
  embeds/fonts/forms) was always deterministic; now `gdprReport(signals, lang)` does the
  scoring + narrative too — a weighted 5-axis rubric (privacy 20% / cookie-consent 30% /
  tracking 20% / data-collection 15% / third-party 15%), per-tracker concern by category
  (`gdprTrackerConcern`), templated what's-in-place / risks / next-steps / verdict (EN/EL),
  static `GDPR_DISCLAIMER`. Core ePrivacy rule kept: trackers WITHOUT a consent banner/CMP
  is the red flag (cookie_consent → 15). Response shape is UNCHANGED, so both front-ends
  render it untouched.
- ⚠️ **Dead Gemini code retained (cleanup TODO):** the old AI-narrative helpers for these
  two — `callAiVisibilityScanner`/`parseAiVisibilityJson`/`buildAiVisibilityPrompt`/
  `AIVIS_AI_SCHEMA`/`renderAiVisibilityBlock` + the compare equivalents, and
  `callGdprScanner`/`buildGdprPrompt`/`parseGdprScanJson`/`renderGdprSignalsBlock`/
  `GDPR_SCAN_SCHEMA`/`GDPR_*_SCHEMA` — are **defined but NO LONGER CALLED**. They don't
  run (no model call happens); remove them in a cleanup pass. `GDPR_BANDS`/`gdprScoreLabel`
  + `GDPR_TRACKERS`/`GDPR_CMPS`/`extractGdprSignals` are STILL used — keep those.
- **Form cleanup:** the now-unused **GDPR "Optional Notes" field was removed** (its
  placeholder implied the model read it); the AI Visibility "Business Type" label dropped
  "helps tailor the recommendations" → just "(optional)" (the deterministic narrative
  doesn't use it).

## Public, ungated scanners (AI Visibility + Website + GDPR — 2026-06)
The three **fetch-based** scanners are now **PUBLIC (no passphrase)** — anyone on
the site can run them, like the Site Assistant. The **SaaS scanner stays
passphrase-gated** (model-only, kept opt-in). Why ungate: more top-of-funnel reach
for the lead-magnet tools; the email-request code was friction. The trade-off
(losing the email-as-lead capture) is accepted; a soft "want help implementing
this? contact" CTA in the reports is a recommended follow-up (not yet added).
- **Engine** (`engine/worker.js`): `handleWebsiteScan` / `handleGdprScan` /
  `handleAiVisibilityScan` dropped their `collectPassphrases` gate and now call
  **`publicScanGate(env, request, origin, allowedOrigin, weight, lang)`** (their
  dispatch + signatures gained `request, origin, allowedOrigin`). The gate: **(1)
  Origin allow-list** (`isAllowed` vs `ALLOWED_ORIGIN` → `403 forbidden` off-site;
  spoofable, not a hard wall), **(2) per-IP fixed-window KV limit** (`kvBump`,
  `rl:scan:<ip>:<bucket>`, code default 20/day but the **live `[vars]` override is
  `SCAN_RATE_LIMIT=50`/day** (20 was too low for the owner's own testing — every
  attempt, including errored ones, counts, and the daily window only resets at 00:00
  UTC), SHARED across all three tools; env `SCAN_RATE_LIMIT`/`SCAN_RATE_WINDOW_S` —
  e.g. 3/3600 = "3/hour". The per-IP `scanLimitMsg` copy says it's a **daily** limit
  ("try again tomorrow") — NOT "give it a minute" (the window is a full day, so the
  old short-wait copy was misleading). **Unblock a stuck IP** by deleting its KV key:
  `npx wrangler kv key delete "rl:scan:<ip>:<dayBucket>" --namespace-id <id> --remote`
  (dayBucket = `floor(Date.now()/86400000)`)),
  **(3) GLOBAL daily circuit-breaker** (`rl:scan:global:<day>`, default **300/day**
  — catches distributed/IP-rotating abuse the per-IP can't). A **compare** scan
  counts as **weight 2**. Both limits return `429 {error, message}` (localized
  `scanLimitMsg`); the front-ends already surface `out.data.message`. Fails OPEN if
  `ARTIFACT_KV` is unbound. SSRF guards (`parseSafeUrl`/`fetchFollow`) already bound
  what URLs get fetched, so ungating didn't widen the SSRF surface — just removed a
  weak code barrier. Env overrides: `SCAN_RATE_LIMIT`, `SCAN_RATE_WINDOW_S`,
  `SCAN_DAILY_CAP`. **Needs `cd engine && npx wrangler deploy`.**
- **Front-end** (the 6 scanner pages, EN+EL): the passphrase **gate `<section>` is
  now `hidden` and the form `<section>` shows by default** (no flash), with
  `unlock()` still called on load (harmless). The gate JS (`verifyCode`, the example
  button, request-access link) is dead but left in place. "Use an example" now fills
  a **real, scannable URL** (noustelos.gr / watercyclesystem.gr) instead of the thin
  `example.com` that tripped the Option-B refusal. The payload still sends
  `passphrase` (ignored now). The canned `SAMPLE_REPORT` is unused (harmless).
- **Cost posture:** ungated = spends against the Google billing cap, bounded only by
  the per-IP + daily KV caps above (no Turnstile — parked on `artifact-public-wip` as
  escalation if abused). The Site Assistant has the same posture (separate `rl:sa:*`
  per-IP limit).

## Gotchas
- **Gemma 4 is a thinking model** (`gemma-4-31b-it`): thinking can't be disabled;
  reasoning returns as parts flagged `thought:true` — `worker.js` `extractReply`
  filters them out. Google API occasionally returns transient 500s ("Internal
  error encountered.") — these are now **auto-retried**: `worker.js`
  `postJsonWithRetry` (used by both `streamReply` and `callGemma`, incl. their
  folded-fallback paths) retries `TRANSIENT_STATUSES` (500/502/503/504) and
  network throws up to `MAX_UPSTREAM_RETRIES` (2 → 3 attempts) with linear backoff
  (`RETRY_BASE_DELAY_MS` 400ms → 800ms). Deliberately NOT 429 (quota — retry just
  burns the cap) nor 400/401/403 (caller-handled, e.g. the systemInstruction-400
  fallback). Retries run BEFORE streaming starts (while we still own status/
  headers) so a single 500 is absorbed without the client seeing "SIGNAL LOST";
  watch `artifact stream retry N after status 500` in `wrangler tail`. A
  PROLONGED outage (all 3 attempts 500) still surfaces SIGNAL LOST.
  ⚠️ **Reasoning tokens count against `maxOutputTokens`**, so a low cap clips the
  VISIBLE answer mid-sentence after a long think. The budget is per-role:
  `who==="owner"` → `OWNER_MAX_OUTPUT_TOKENS` (8192), else `MAX_OUTPUT_TOKENS`
  (2048); both env-overridable. Spend is bounded by the Google billing cap, not by
  clipping the owner — there is NO owner rate limit (guest rate-limiting is parked
  on `artifact-public-wip`).
- **Sheets logging** needs `ctx.waitUntil` in the Worker (an unawaited fetch gets
  cancelled by the Workers runtime). The Sheet has 5 columns:
  `Timestamp | User message | Bot reply | Model | Who`. **Per-persona tabs:** the
  Worker sends `persona` in the log payload; `apps-script.gs` `sheetForPersona()`
  routes `dion` rows to a `DION` tab (auto-created with the same headers on first
  use, via the `PERSONA_TABS` map), everything else to the default active sheet.
  The Apps Script logger
  (`engine/apps-script.gs`) has NO auth — a direct `POST {…, who}` to the `/exec`
  URL writes a row (handy for diagnostics, bypassing the chat/passphrase). It
  auto-backfills the "Who" header on an older 4-col sheet. **Memory tab:** the
  SAME `/exec` also serves owner memory — a `POST {action:"mem-..."}` is routed
  (by `doPost`) to a `Memory` tab (`Fact | Added`, auto-created) instead of the
  log. mem-* actions honor an optional `MEM_TOKEN` Script-Property; plain log
  POSTs stay token-free. See the long-term-memory feature bullet above.
- **Apps Script web-app deployment trap**: editing + Save does NOT update the live
  `/exec` — it stays pinned to a version. Update via Deploy > Manage deployments >
  ✏️ > Version: "New version" > Deploy (SAME `/exec` URL). DON'T use "New
  deployment" — that mints a NEW URL while the Worker's `SHEETS_WEBHOOK_URL` still
  points at the old code. If the "Who" header never appears, the old version is
  still live. `SHEETS_WEBHOOK_URL` is set via `wrangler secret put` from engine/.
- The Worker uses `wrangler`, **not** a git-connected Cloudflare Pages build (a
  repo-root build scans `node_modules` >25MB and fails).
- Memory is per-device (localStorage), not synced across devices.
- **Μην κάνεις poll ένα cache-busted URL (`?v=…`) πριν βγει live το αρχείο που του
  αντιστοιχεί** — η Cloudflare κρατά την παλιά απάντηση κάτω από αυτό ακριβώς το
  κλειδί για 4 ώρες (`max-age=14400`), οπότε το νέο `?v=` γεννιέται ήδη stale και ο
  μόνος τρόπος να το ξεκολλήσεις είναι purge ή άλλο ένα bump. Για να περιμένεις
  deploy, κάνε poll με **τυχαίο** query (`?cb=$RANDOM`), ποτέ με το κανονικό `?v=`.

## Artifact is now public-but-gated (history + what's still parked)
**Update:** the Artifact IS now reachable by the public — linked from `index.html`
(the "The Artifact" card → `secret-artifact/` + `artifact-details.html`),
`index,follow`, in `sitemap.xml`. Access is the passphrase gate: guest code `2026`,
given out **on request by email** (contact-form opt-in), never printed on the site.
See the Passphrase gate bullet for the full "now public" note.
- **Still parked (do not resurrect without asking):** the *guardrails* for an open,
  code-free public page — Worker guest-guardrails (Cloudflare Turnstile + HMAC
  session tokens + KV per-IP/global rate limit) in `engine/worker.js` +
  `wrangler.toml`, plus a planned `ai-artifact.html` with a visible guest code +
  info panel. That work lives on branch **`artifact-public-wip`**, Stage 1 only,
  **never deployed**. The current public exposure relies ONLY on the passphrase —
  there is no rate-limiting, so guest turns spend against the Google billing cap.
- `GUEST_PASSPHRASE` (`2026`) is set on the live Worker and IS now the live access
  code. Revoke/rotate with `wrangler secret put/delete GUEST_PASSPHRASE` (runtime,
  no redeploy). To fully close guest access: delete it (owner code still works).
- To add real guardrails: `git cherry-pick`/merge from `artifact-public-wip`, then
  do the Turnstile/KV/secrets setup documented in that branch's `wrangler.toml`.

## Blog — `/en/blog/`, `/el/blog/` (republished asksingapore.ai notes, 2026-08)
Three bilingual long-form notes about the **asksingapore.ai** domain + its live
concierge, added from an owner brief (`~/Desktop/brief-blog.md`). **The only part
of the site that uses DIRECTORY URLs instead of the `page.html` / `page-el.html`
split-URL convention** — the article texts hard-code `/en/blog/<slug>/` and
`/el/blog/<slug>/` internal links, and the owner chose to honor them verbatim
rather than edit the copy. Layout: `en|el/blog/index.html` (index) +
`en|el/blog/<slug>/index.html` (article), slugs `concierge-refuses-to-invent`,
`own-the-verb`, `singapore-ai-visitor-economy`.
- **⚠️ SYNDICATED CANONICAL — the one place a canonical leaves noustelos.gr.** The
  **English** pages were first published on asksingapore.ai, so each carries
  `<link rel=canonical>` to its ORIGINAL there (duplicate-content protection); the
  **Greek** pages are original translations and are self-canonical. All 8 pages are
  in `sitemap.xml`, so `tests/site.test.js` ("canonical should match sitemap URL")
  needed an explicit `syndicatedCanonicals` allow-list — **add to that map, don't
  relax the assertion**, if another syndicated page ever lands.
- **Copy is FROZEN.** The texts are the owner's, checked line-by-line before
  publication on asksingapore.ai. Do NOT reword, "improve" the sourced numbers,
  round them, drop the hedges ("described as", "we could not independently
  corroborate"), cut the "What this does not prove" / "what does NOT come with it"
  sections, translate the slogan *"Don't buy a domain. Own the verb."*, or add a
  price / `offers` / `price` schema for the domain anywhere. Never call Agnes AI
  "Singapore's homegrown model" (correct: "a Singapore-based AI company").
  ⚠️ Article 3's **Sources** block is the article's proof — every link must stay
  live (all 11 verified 200 on 2026-08-03); re-check if you touch it.
- **Regenerating:** the pages were produced by a one-off generator that parses the
  brief (§5 metadata, §6 EN bodies, §7 EL bodies, §8 CTA, §9 cross-links) so no
  string is retyped, plus a verifier that diffs the rendered text against the brief
  word-for-word. Neither is committed (scratchpad only). For small fixes just edit
  the HTML; for a re-run, re-derive from `brief-blog.md` and re-verify.
- Self-contained pages on the standard template (`styles.min.css?v=…` + a page
  `<style>` block, `.project-article > article { min-width:0 }` iOS guard, the
  lang-toggle NAVIGATE script pointing at the same article in the other language).
  Page-specific classes: `.post-standfirst`, `.post-note` (the brief's `>` blocks
  are EMPHASIS CARDS, not pull quotes), `.post-sources`, `.post-cta` (single
  `mailto:info@asksingapore.ai`, no form, no price), `.post-more`, `.post-card`.
  OG image is borrowed from `https://asksingapore.ai/og-image.png` until there's a
  studio-hosted one. Linked from `asksingapore-details.html` / `-el.html` (card
  CTA row) + `llms.txt`; deliberately NOT in the header nav.

## Other repo areas (not the Artifact)
- `index.html`, `ai-chat.html`, `privacy-policy*.html` — homepage + chat + legal.
- **Content/marketing pages are now SPLIT-URL bilingual (one file per language),
  NOT the old JS language-toggle (`v2.0`, 2026-06-22).** Each has an English page
  at its existing URL and a Greek sibling at `-el.html`:
  `ai-lab.html`/`ai-lab-el.html`, `ai-lab-faq.html`/`ai-lab-faq-el.html`,
  `artifact-details.html`/`artifact-details-el.html`,
  `artifact-faq.html`/`artifact-faq-el.html`,
  `asksantorini-details.html`/`asksantorini-details-el.html`,
  `365orthodoxy-details.html`/`365orthodoxy-details-el.html`,
  `water-cycle-details.html`/`water-cycle-details-el.html`. The old self-contained
  `data-ai-i18n` + `translations` machinery is GONE from these pages — each is a
  fully static single-language file. Per page: `<html lang>` fixed (en/el),
  self-referencing `canonical`, reciprocal `hreflang` (en/el/x-default), localized
  `<title>`/description/OG/Twitter and JSON-LD (`inLanguage`, and FAQPage Q&A in the
  page language). The header lang-toggle is now a NAVIGATE: it `safeStorage.set(
  'siteLanguage', …)` then `window.location.href`s to the other-language URL (a
  tiny inline script, same on every page — copy it from `water-cycle-details*.html`,
  the canonical template). Internal links to sibling content pages point to the
  SAME-language variant (EN→EN, EL→`-el`); `/index.html#…` and external links are
  language-agnostic. ⚠️ The long article BODY on `artifact-details` /
  `asksantorini-details` is EN-only by design — it stays English on the EL page too
  (only nav/meta/kicker/CTAs are translated); do NOT machine-translate it.
  **Adding a new content page = create BOTH files** (use `water-cycle-details*.html`
  as the template), add BOTH to `sitemap.xml`, and if it's linked from the homepage
  give the link a language-aware `data-i18n-attr="href:…"` key (see next bullet).
  ⚠️ **Also keep `llms.txt` (site root) in sync** — it's a hand-maintained map of the
  site's key pages for AI assistants (see the AI Visibility Scanner section). When you
  ADD / REMOVE / RENAME a notable page (a new tool, a new project write-up, a moved URL),
  update its entry in `llms.txt` too, or the AI-facing map silently drifts out of date
  (and the studio's own AI Visibility score relies on a real, current llms.txt). Not every
  tiny page needs an entry — only the ones worth pointing an AI at; keep it curated.
  The HOMEPAGE stays single-URL with the shared `script.js` JS toggle (Google best
  practice for a homepage) — it is the ONE page that is still runtime-bilingual.
- **`sitemap.xml` is SUBMITTED to Google Search Console (2026-09-06)** — property
  `https://noustelos.gr/`, sitemap path `sitemap.xml`. Google now re-crawls it on its
  own, so a NEW page is only discovered if it lands in `sitemap.xml`; there is no
  re-submission step (re-submit only if the file ever moves or the property is
  re-verified). Current state: **42 URLs**, all live, `ai-chat.html` correctly
  EXCLUDED because it is `noindex, follow`. `robots.txt` points at the same
  production URL. `tests/site.test.js` guards both ("sitemap lists real indexable
  pages and excludes noindex pages", "robots.txt points crawlers to the production
  sitemap") — run `npm test` after touching the sitemap.
- **Homepage → content-page links are language-aware** via `data-i18n-attr=
  "href:…"` keys in `script.js`/`script.min.js`: `nav.aiLabHref`
  (`/ai-lab.html` ⇄ `/ai-lab-el.html`) and `work.<card>.detailsHref`
  (`askSantorini`/`artifact`/`project1`=365orthodoxy/`project8`=water-cycle, each
  en→EN-url, gr→`-el`-url). The static `href` is the EN default (works with JS off);
  the i18n setter rewrites it to the `-el` URL when GR is active. So an EL-preferring
  visitor lands on the Greek variant. Same generic `data-i18n-attr` mechanism as the
  footer `privacy-policy` link.
- `script.js` / `styles.css` (+ `.min`), `chat-hero-mark.js` — site behavior/style.
- **`index.html` is "product-first" (agentic SaaS positioning), but the hero now
  bridges BOTH pillars.** Hero title stays *"Precision Agentic Platforms, Powered by
  AI. Delivered as SaaS."*; the **sub-headline names both offerings** —
  *"Custom websites and agentic AI platforms for tourism and hospitality…"* — so the
  promise matches the Work/Services below it (was SaaS-only, which mismatched the
  evidence; fixed 2026-06). **Services section order is core-first** — Website Design,
  Landing Pages, Creative Web Projects, then **AI Lab last as the differentiator**,
  sitting directly above the "AI Lab Tools" section so the AI story reads as one
  contiguous zone. The duplicate **"AI Lab Highlight" AskSantorini service card was
  REMOVED** (AskSantorini was showing 4×: launch strip + Work featured card + AI Lab
  card "Currently live" line + that highlight card → now 3 distinct contexts). Orphan
  `services.highlight.*` translation keys remain in `script.js`/`.min.js` (harmless,
  reusable). The AI Lab service card (`services.card4`) pitches *"Agentic AI Platforms
  as SaaS"* and ends with a **`Currently live: AskSantorini.ai`** status line + an
  **`AI Lab tools:`** line linking all four scanners (ONLY the brand/tool names are
  links; `.service-live` label + `.service-live-link` accent anchors). Greek copy keeps
  the English terminology (Agentic AI Platforms / SaaS / custom websites), only the
  connective words translate.
- **AskSantorini Work featured card carries a press link** — inside the featured
  `.project-card` (Selected Work), between the secondary copy and the `.card-ctas`,
  a discreet `.card-featured-on` line: a `.launch-kicker` "Featured in" eyebrow + a
  `.service-live-link` anchor **"Linxalium"** → the Linxalium blog post about
  AskSantorini.ai (`target="_blank" rel="noopener noreferrer"` — third-party, so it
  correctly keeps `noreferrer`; see the outbound-`rel` bullet below). External validation
  of the live proof point. **Static EN, NOT `data-i18n`** (brand/press, same in both
  languages). Reuses existing tokens (`.launch-kicker` + `.service-live-link`); the
  only new CSS is the small `.card-featured-on` flex/spacing rule in `styles.css`.
- **AskCarnivore.com Work card (added 2026-08)** — 2nd card in Selected Work, directly
  below the AskSantorini featured card. A studio-owned project, not client work:
  domain `askcarnivore.com`, its OWN repo `github.com/noustelos/askCarnivore-Ai`,
  deployed on Cloudflare Pages (nothing about it lives in this repo besides the card).
  Positioned as a **switchboard for the carnivore-diet community** — a pure router
  that returns links to creators/talks/podcasts rather than generating answers.
  - **Status is `In Development`, deliberately** — see the Honesty-principle bullet
    above. The landing page is live; the bot is not.
  - **Details page: `askcarnivore-details.html` / `-el` (added 2026-09-06).** ONE
    page covers BOTH carnivore projects — see the shared-details-page bullet below.
  - Keys `work.askCarnivore.label` / `.desc` / `.details` / `.detailsHref` follow the
    five-places rule below; the JS cache-bust went `?v=blognotes01` →
    `?v=askcarnivore01` → … → `?v=carnivoredetails01`. No CSS changed, so the
    site-wide `styles.min.css?v=` sweep was correctly NOT needed.
- **AskCarnivores.com Work card (added 2026-08)** — the **2nd** card in Selected Work,
  directly below the AskSantorini featured card, which pushed the AskCarnivore.com bot
  card down to 3rd. The finished project sits above the unfinished one. Also
  studio-owned, its own repo `github.com/noustelos/ask-CARNIVORES`, its own Cloudflare
  Pages project; nothing of it lives in this repo besides the card. See the
  Honesty-principle bullet above for the `Live · v1` label and the siloing warning.
  - **Details page: the SHARED `askcarnivore-details.html` / `-el`** — see the
    shared-details-page bullet below; `work.askCarnivoresPortal` has `details` +
    `detailsHref` like the bot card.
  - ⚠️ **The i18n key is `askCarnivoresPortal`, NOT `askCarnivores`** — deliberately.
    `askCarnivores` would sit one letter from the existing `askCarnivore` key, where a
    grep or a careless edit hits both. Keep the keys visibly distinct.
  - Keys follow the five-places rule below; the JS cache-bust went `?v=askcarnivore01`
    → `?v=askcarnivores01`. No CSS changed, so no site-wide `styles.min.css?v=` sweep.
- **`askcarnivore-details.html` / `-el` = ONE details page for BOTH carnivore
  projects (added 2026-09-06).** Deliberate exception to "one card, one page": the
  two repos themselves describe a single concept — **two doors, one index**
  (singular = the bot you ask, plural = the portal you browse) — so a split page
  would repeat the index, the curation and the story twice. **Both Work cards link
  to the SAME page** (`work.askCarnivore.detailsHref` and
  `work.askCarnivoresPortal.detailsHref`), which does NOT violate the "never merge
  the two cards" rule — the cards stay separate, only the write-up is shared.
  - Full EL translation (like `water-cycle-details-el.html`), NOT the EN-only-body
    convention of `asksantorini-details` / `artifact-details`. The source material
    (the bot repo's `CLAUDE.md`) is written in Greek, so it is a real translation.
  - Built from the two repos' own docs: `~/Desktop/ASK CARNIVORE AI` (bot, repo
    `noustelos/askCarnivore-Ai`) and `~/Desktop/askCARNIVORES` (portal, repo
    `noustelos/ask-CARNIVORES`). Re-read those before editing the page — the two
    repos are the source of truth, not this file.
  - The page ends with an explicit **"What is not built yet"** section (no
    scheduler, no RAG, portal tools/events out of scope, incomplete depth tags,
    three empty topics). Keep it: it is what makes the rest of the page credible,
    and the Honesty principle above depends on it.
  - ⚠️ **The business model stays OFF the page — owner's call, 2026-09-06.** The
    free-bot / portal-funds-it model, affiliate plans, buy-me-a-coffee and the
    demo-first creator outreach are **internal**, and none of it is built anyway.
    A first draft said "commerce, when it exists, will live here" and named
    affiliate links in the not-built list; both were removed. The bot's
    "no account, no app, no sign-up" line is about the UX and is fine — do not
    let it grow back into a monetization sentence.
  - **OG image is its own: `assets/og/askcarnivore-share.png`** (+ the
    `.svg` source beside it, like the other two share images). It briefly
    borrowed `wave-grid-share.png`, which read as amateurish on a shared link —
    a dark UX-lab graphic on a carnivore write-up. The new one is in the SITE's
    warm palette (`--bg` #f7f4ee / `--text-primary` #211e19 / `--cta` #29323f)
    and makes the one-letter difference the whole idea: the two domains stacked,
    with the extra **`s` in rust #a4552f**. **Regenerate** by editing the SVG
    and re-rendering it — headless Chrome at `--window-size=1200,630
    --force-device-scale-factor=2`, screenshotting an HTML wrapper that inlines
    the SVG and `<link>`s Space Grotesk from Google Fonts (the webfont only
    applies when the SVG is inline in a document that loads it), then
    `sips -Z 1200` back down. Both files are committed.
- **Outbound `rel`: our own domains get `noopener` ONLY — never `noreferrer`
  (2026-08).** `noreferrer` strips the Referer header, so a click from here landed on
  our own properties as "direct traffic" with nothing attributing it to noustelos.gr.
  39 links across 19 files were changed; keep it that way. The split:
  - **Ours → `rel="noopener"`**: asksantorini.ai, askcarnivores.com, askcarnivore.com,
    asksingapore.ai, 365orthodoxy.com, watercyclesystem.gr, and the five portfolio
    ask-city domains (askaustralia / askmykonos / asknewyork / askparos / asksydney).
  - **Third-party → keep `rel="noopener noreferrer"`**: linxalium.com, github.com.
  - `noopener` stays on **every** external link regardless — it is the security half
    (blocks `window.opener` reach-back) and has nothing to do with the referrer.
    Never drop it while removing `noreferrer`.
  - `secret-artifact/` is exempt: it sets `<meta name="referrer" content="no-referrer">`
    on purpose. Leave that page alone.
  - Nothing else eats the referrer: the homepage sets no `meta referrer`, and GitHub
    Pages sends no `Referrer-Policy` header, so the browser default applies and the
    origin is sent. If a `Referrer-Policy` is ever introduced, re-check this.
- **Homepage copy lives in THREE places — edit all three or the site half-updates:**
  the inline default in `index.html` (`data-i18n="…"`), AND both the `en` and `gr`
  blocks in `script.js`, AND the SAME two strings in the **hand-minified
  `script.min.js`** (the page loads the `.min`). The i18n setter writes
  `textContent` (HTML is escaped) — so an inline LINK inside translated copy can't
  live in the string; split it out as its own element with a `data-i18n` label +
  a static `<a>` (see the AskSantorini.ai live link). `#hero-title` size/weight is
  scoped (NOT the global `h1`, shared by ai-lab/artifact-details/faq pages).
- **Homepage About = 4 paragraphs** (`about.p1/p2/p3/p4`; the first three rewritten
  2026-08-27, `p4` added 2026-09-06).
  Sourced from the owner's own long-form piece (`~/Desktop/ME_FIRST_ABOUT.rtf`),
  professionalized — NOT the raw memoir. The arc: (p1) where the work started
  (dial-up era, x386 + Basic, hand-written HTML/CSS from 2008) into what's built
  today, AskSantorini.ai as the deepest proof point; (p2) **the operator position,
  stated outright** — *"I am not a traditional developer, and that is
  deliberate"*, directing AI agents the way a PM directs an engineer; (p3)
  simpler-processes philosophy + the one vibe-coding line (*nothing ships because
  an agent said it works*). This is the honest founder framing the Honesty
  principle calls for — do NOT inflate it into agency/dev language.
  ⚠️ Deliberately OUT of the About: the three `.dev` domains from the brief
  (notso/trustno/unacceptable) — **still in build, not to be mentioned anywhere
  public yet** — and the Star Trek / Siri / HomePod colour (kept for a possible
  blog post). `about.p3` was NEW, so it needed the inline `<p>` in
  `index.html` **plus** four literal edits (en+gr × `script.js` +
  `script.min.js`) — the five-places rule above. JS bust `?v=askcarnivores01`
  → `?v=about01`; no CSS change, so no site-wide sweep.
  **`about.p4` (2026-09-06) covers the two carnivore projects** and sits **between
  p1 and p2 in `index.html`** — p1 is where the projects are listed, and p3 has to
  stay the closer, so the DOM order is p1, p4, p2, p3 while the JS keys read
  p1..p4. Note the ORDER MISMATCH before you "fix" it. Copy holds the
  Honesty-principle line: the portal is named as a directory where *nothing is
  generated*, the bot as a *first-version switchboard* returning talks and videos
  *rather than an answer of its own*, and the last sentence says the directory's
  calculators and the bot's deeper index are still being built. Don't drop that
  sentence or promote either project past `Live · v1` / `Live · v0`. Same
  five-places rule; JS bust `?v=carnivoredetails01` → `?v=about02`, no CSS change.
- **`lab/video-experiments.html` was DELETED (2026-08-27)** along with
  `assets/lab/tree-1-loop.mp4` (12.5 MB, owner's call). The page existed ONLY
  to play that clip, so removing the asset retired the page: its card in
  `lab/index.html`, its `videoExperiments` block in
  `lab/visual-language-toggle.js`, its `sitemap.xml` entry and its two lines
  in `DEPLOYMENT-QA-CHECKLIST.md` all went with it. The URL now 404s by design.
  ⚠️ **The `.lab-video-*` CSS in `lab.css`/`styles.css` was left in place on
  purpose** — `.lab-video-header` is REUSED by five other lab cards (code,
  signal, abyss, wave, spotlight), so it is NOT dead code. Only
  `.lab-video-card` / `-page` / `-shell` / `-player` / `-back` are now
  unused; removing them would force the site-wide `styles.min.css?v=` sweep for
  no gain.
  ⚠️ **iCloud eviction looks like deletion.** Large `assets/` binaries get
  evicted locally (a `.<name>.icloud` stub appears and `git status` shows
  ` D`), which fails the "local references point to existing files" test even
  though the file is fine in git and LIVE on the site. Check
  `git ls-files -s <path>` before believing it's gone — the fix is usually
  `git checkout -- <path>`, not a delete (that's how `nebula_card/nebula.png`
  was recovered the same day).
- `lab/`, `universe/`, `assets/` — page assets/experiments.
- `tests/` — `npm test` runs `node --test tests/*.test.js`.
- **iOS "endless canvas" drift (recurring) — fix is two-layer.** On iPhone a
  single wide descendant (an ASCII `<pre>` diagram, a wide table, a long
  unbreakable token) makes the whole page pannable like an infinite canvas
  (sideways, and it reads as endless down-scroll). `overflow-x:hidden` on `<body>`
  alone does NOT reliably clip this on iOS Safari. Two guards, both needed:
  **(1) global** — `styles.css` `html { overflow-x: clip }` (clip, NOT hidden:
  hidden on an ancestor breaks the `position:sticky` header; clip doesn't);
  **(2) per-page** — the content grid item must be allowed to shrink so the wide
  thing scrolls/wraps INTERNALLY instead of dragging the page: `min-width: 0` on
  the grid child (`.project-article > article` on the deep-dive pages,
  `.ai-lab-faq > article` on the FAQ pages). Grid/flex items default to
  `min-width:auto` and won't shrink below their content — that's the root cause.
  Any NEW `ai-lab*.html` / `*-details.html` / `*-faq.html` page needs the
  per-page `min-width:0` on its article grid child. Verified across the set.
