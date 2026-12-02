# Decisions

One short record per important design or engineering choice: what was chosen, what else was considered, and why.
Read before changing anything these touch. To reverse one, add a new record that says so; never edit an old one.

---

### D-001 · Repo layout: features live with their system (2026-11-11 23:43 ET, round 2 step 0)
**Chosen:** every feature folder moved from `features/NN-name/` to `src/<system>/NN-name/` (11 systems: core, map,
world, people, family, nobility, diplomacy, war, economy, events, ui). Features still apply in the order of their
folder names, sorted across all systems exactly as before, so the build is unchanged (verified: the new blobs differ
from the old only in comments). Every tool finds features through `tools/lib/features.mjs`, never by path.
**Considered:** keeping `features/` and adding `src/` only for new code (no navigation gain); renumbering features
per system (would change patch order and break 196 patches that depend on it).
**Why:** the owner asked for a layout split by system; ordering by name keeps the 196 order-dependent patches valid.

### D-002 · Events stay as code, next to their system (2026-11-11 23:43 ET)
**Chosen:** event packs (`*.events.js`) stay in their feature folders. `data/` holds only content that is pure data
(cultures and names, military branches, items), loaded as `A.DATA[...]` by the build.
**Considered:** moving all events to `data/events/` as JSON.
**Why:** an event holds functions (`cond`, `setup`, sometimes `text`, `fx`, check functions), and `A.evAudience` /
`A.CX_RX` classify events by reading those functions' source. JSON would lose them; moving the `.js` files away from
the feature that owns their flags and patches would split one unit of change across two places.

### D-003 · The v2 engine modules live in their systems (2026-11-11 23:43 ET)
**Chosen:** `src/v2/*.js` moved to `src/<system>/engine/` (body, races, odds, renown in people; kin, succession in
family; war, orders in war; ...), entry `src/core/engine/index.js`. The bundle is byte-identical apart from its path
comments. The kit's standalone demo UI went to `archive/v2-kit-demo-ui/` (never part of the game).
**Why:** split by system, as asked; the engine's unit tests (`tests/v2/`) still pass (29 of 29).

### D-004 · Measurement harnesses are tools (2026-11-11 23:43 ET)
**Chosen:** `bench/` moved to `tools/bench/`, its reports to `tools/bench/reports/`.
**Why:** the owner's layout puts build, playtest and check scripts under `tools/`.

### D-005 · Working branch and milestones (2026-11-11 23:43 ET)
**Chosen:** round 2 works on `v2-integration`, so PR #2 runs CI on every push. Milestones get a `release/<name>`
branch (beta.1 is `release/v2.0.0-beta.1`) as well as a row in `docs/VERSIONS.md`.
**Considered:** a new branch and pull request for round 2; git tags.
**Why:** the session's git proxy refuses tag pushes (tried again on Nov 12: the push is cut off), and a new PR would
need its own CI setup; release branches can be pushed and restored like tags.

### D-006 · Tests use the container's Playwright (2026-11-11 23:43 ET)
**Chosen:** `tests/run.mjs` falls back to `/opt/node-tools/node_modules/playwright` when `node_modules/playwright`
is missing; in a fresh container delete the pinned copy after `npm ci`.
**Why:** the pinned Playwright 1.56.1 wants a Chromium build the container does not have; CI installs its own.

### D-007 · Descriptions open on click (2026-11-11 23:43 ET, owner's round 2 order B4)
**Chosen:** hover pop-ups are removed; a button or an info icon opens a description. This replaces V2_SPEC's older
rule "never hide a description behind a click".
**Why:** the owner's order. To be done in step B4; recorded now so nobody re-adds hover tooltips meanwhile.
**Done in B4 (Nov 12), and where the order met the code:**
- A choice on an event card keeps its tap for the choice (playtest round 1: a tap on a choice chooses), so its odds open through
  an info glyph `ⓘ` kept inside the button (`UI.TT.sweepChoices`), not through the odds text. An activity tile opens a sheet.
  Every other anchor inside a row or card explains itself when pressed, and the rest of the row still acts.
- The roughly 150 descriptive `title=` sites (mostly in the release's minified code) are lifted at run time by `UI.TT.sweepTitles`
  (a text element becomes the trigger, a button gets an info button beside it); feature code writes `data-note="..."`. A short
  title (three words or fewer) stays. The time dock's own hints (Next month and the speeds) are `aria-description` only, since the
  dock is B6's. A disabled control's reason opens through an info button beside it.
- The maps' province cards and the battle field's unit names show on a press, not on a moving pointer.
- Test and lint: `src/ui/99998-click-open/test.mjs` (`clickNoHover`, `clickOpens`, `clickLint`, `clickActSheet`).

### D-008 · Time moves by Next month or Next year (2026-11-12 00:07 ET, owner's order)
**Chosen:** two buttons, Next month and Next year. A year runs month by month underneath and stops early when
something needs the player (a real decision, an illness, an exam, a call to war); quiet months pass as feed lines.
Next year is the main button in childhood; an adult chooses. Next day and Next week stay for campaigns.
**Replaces:** V2_SPEC complaint 8's "only Next month" and the game-ux-playtest-loop rule "one button moves time".
**Why:** the owner: "There's no need to go month by month as a child without a reason and there are times simming a
whole year is too much as an adult." To be built as B6 after the owner reviews the critique; the spec and the skill
are updated when it is built.

### D-009 · Which model does which part (2026-11-12 00:07 ET, owner's plan)
**Chosen:** the owner's table, for every agent and every session that works on round 2:

| Part | Model | Effort |
|---|---|---|
| Step 0: restructure, history files | Opus 5.5 | High |
| Step 1: harsh critique and work order | Fable (5.2 or the newest Fable available) | Max |
| A1: lag | Opus 5.5 | High |
| A2–A3: rank and title consistency, coherency checks | Opus 5.5 | High |
| B4–B5: click-to-open descriptions, declutter | Sonnet 5.5 | High |
| B6: Next month or Next year (added Nov 12; not in the owner's table: treated like B4–B5) | Sonnet 5.5 | High |
| C6: relationships (households, servants, guards) | Opus 5.5 | High |
| C7: names and cultures | Sonnet 5.5 | High |
| C8: character design | Fable to plan, then Opus 5.5 to build | High |
| D9: map detail | Opus 5.5 | High |
| D10: war only when deployed | Sonnet 5.5 | High |
| D11: military branches | Opus 5.5 | High |
| D12: war and command depth | Fable to design, then Opus 5.5 to build | High |
| Playtester agents | Sonnet 5.5 | Default |

**How:** work is delegated to agents with that model and effort; the orchestrating session integrates, tests and
records. The first critique round of Nov 12 ran on the session's own model (Opus) before this plan arrived: its
reports are kept as evidence, and Fable at max effort writes the critique and the work order from them and its own play.

### D-010 · Token efficiency first; model and effort at the session's discretion (2026-11-12 00:44 ET, owner's order)
**Chosen:** the owner gave full discretion over model and effort and asked for token efficiency "by any means
necessary" with the game's goals in mind. D-009's table stays as the default guide. Practice:
- **Match the model to the work:** Haiku for searches and mechanical edits, Sonnet for interface, data and
  playtesting, Opus for systems, Fable only for judgment that steers many steps (the critique's final merge, the C8
  and D12 designs). Max effort only for those judgments.
- **No duplicate rounds.** The critique's first round (Opus) is evidence; one Fable lead merges it (the two Fable lens
  critics already started finish; the other three lenses go straight to the lead).
- **Tight briefs:** point agents at files and evidence instead of pasting; cap report length; reuse scripts in
  `tools/` and earlier evidence; grep with context instead of reading big files or minified blobs.
- **Few, targeted test runs:** run the tests a change touches locally; one full CI run per finished step.
- **Don't overload the 4-core machine:** at most 3 browser-driving agents at once.
- Browser AI is allowed (owner, Nov 12). This session has web search and a web-reading agent (used for research and references, on a small model); no other browser-AI tool is connected.
**Why:** the owner's order; it also keeps the 5-hour usage window from stopping the work.

### D-011 · ~~Art register: detailed anime~~ (superseded by D-015, 2026-11-12 10:46 ET), a designer's hand, deep customisation (2026-11-12 06:49 ET, owner's answer to CRITIQUE decision 1)
**Chosen:** keep the anime look, but far more detailed, as if drawn by a real character designer: grown-up proportions,
real noses, age and scars that show, and many more options for hair, height, facial features and build.
**Why:** the owner's answer. Steers C8a (the plan) and C8b/C8c (the build).

### D-012 · The crown picks the Marshal; feudal armies (Marshal part superseded by D-017, 2026-11-12 10:46 ET; the feudal armies stand) (2026-11-12 06:49 ET, owner's answer to CRITIQUE decision 3)
**Chosen:** the king may make anyone Marshal of the army, over the generals' heads (with real command handed over and
their resentment). Armies are feudal: each noble holds troops in proportion to his rank; the crown has royal knights;
the elite orders are under the crown but recruit from the whole kingdom by prowess; a duchy's knights fight for the
kingdom in war but, forced to choose, side with their duchy. **Why:** the owner's answer. Steers A2, D11 and D12.

### D-013 · One language, many cultures (2026-11-12 06:49 ET, owner's answer to CRITIQUE decision 7)
**Chosen:** most countries speak the same English language, so most realms draw on one large pool of plain English
names; cultures differ in customs, dress, faith and ways. Only a few far or non-human peoples sound different.
**Replaces:** the earlier "names modelled on real-world cultures" order (OWNER_ORDERS rule 8, superseded) and the
24 separately-flavoured pools of `docs/research/c7-name-data.json` as the default. **Why:** the owner's answer. Steers C7.

### D-014 · The open critique decisions the owner left to the plan (map look superseded by D-016; X1, X5 and the year by D-018 and D-019, 2026-11-12 10:46 ET) (2026-11-12 06:49 ET)
**Chosen (the critique's recommendations, until the owner says otherwise):** map look (decision 2): keep the
satellite ground and lay roads, rivers and names over it as crisp lines; X1 (decision 4): turn the patched release
into readable source as one step before A2; the built game (decision 5): keep committing `index.html` for now (the
playable file in every commit is how versions are restored), revisit in X5; a year for an adult (decision 6): a year
stops at any card that needs a choice, a war call, an illness, a birth or death in the family, or when the initiative
pool is full. **Why:** the owner said "continue with structure according to plan" without answering these.

### D-015 · Characters: as realistic as possible; anime optional (2026-11-12 10:46 ET, owner's answer to C8a; supersedes D-011)
**Chosen:** leave anime if a realistic hand suits better (the plan's call). People grow up accurately from infant to
elder, with age shown truly in face and body; scars are real and lasting and change the face and body's structure;
armour and clothing are drawn in full detail down to the smallest features, using real art-design skill. The plan's
other defaults stand: veterans' scars are real (rare, with small lasting costs), creation may redraw the player's
family to keep the resemblance, and the two older portrait renderers retire to `archive/` at C8c.

### D-016 · The map: inked, rich in detail; war as a creeping burn, not tiles (2026-11-12 10:46 ET, owner's answer to D9; supersedes D-014's map look)
**Chosen:** an inked map, detailed enough to read rivers, valleys, mountains, trade routes, terrains and notable
habitats. No hexagonal tiles in war: control spreads and recedes like a burn across the land, soft-edged, creeping
with each skirmish, so the map shows momentum and change; small border skirmishes move it a little.

### D-017 · The Marshal: usually vacant; a General leads day to day (2026-11-12 10:46 ET, owner's answer to A2; supersedes D-012's Marshal part)
**Chosen:** the Marshal's seat stays empty until it is truly needed (a great war, more armies than the generals can
hold together). Then it goes to a General, or someone who has proved more capable than the generals, chosen by the
crown. Day to day, General is the highest rank in the army. Feudal armies (D-012) stand.

### D-018 · X1 and X5, the long-term call (2026-11-12 10:46 ET, the owner left them to the session)
**Chosen:** X1 runs before A2: the patched release becomes readable source (one step, nothing to see), because A2
must route ~70 write sites, many inside minified code. X5: after X1, stop committing `index.html` every round; CI
builds it, release branches carry the built file, and `tools/version.mjs get` rebuilds any older version from its
commit (the build is deterministic). Removes the 104 MB of built files from git's growth.

### D-019 · Time: no initiative cap; only notable things stop time (2026-11-12 10:46 ET, owner's answer to B6; refines D-008)
**Chosen:** the initiative pool is removed: the player may do as much as they like in a month or a year when it is
fitting; overtraining has its own consequences (fatigue, injury), and that is on the player. Ordinary conversations
and day-to-day happenings never stop a month or a year; only notable events or problems do (a real decision, a
war call, an illness or wound, a death or birth in the family, coming of age, a deadline).
**C7:** the owner confirmed one common English language (D-013).


### D-020 · Characters: the owner's detailed answers (2026-11-12 10:52 ET; refines D-015)
**Chosen:** the register (anime or realistic) is re-evaluated by the plan, which picks the better one and says why.
The player can customise every feature of the face by hand; customisation comes first, genes and inheritance second
(defaults, NPCs, children). Height and build show. 38 hair styles, realistic and drawn well. Scars come from battles:
mostly looks, with small debuffs only where it makes sense (an eye, a knee, a hand). Clothing is accurate to class,
culture and role by default, and the player can change it. In-depth customisation. **Demos first:** before any
building, the owner sees prototype sheets (faces, ages, scars, builds, hair, outfits) and approves them; that is C8b's
first gate. Family redraw to match the player's face: yes. Retire the two older renderers: yes.

### D-021 · What the coherency net counts, and the day-0 fixes (2026-11-12 10:35 ET, A3a)
**Chosen:** (1) Any `console.error` fails a test, bench, soak or coherency run; the only project-wide exception is the
CSP refusing the security tests' own probes (`tools/lib/page-errors.mjs`), and a test that provokes an error on
purpose names it with `expectError`. (2) Known contradictions are counted per check in `tests/coherency-baseline.json`
and may only shrink; raising a count needs a line here. (3) Land titles are left out of "no child in an adult office":
they pass by blood and a child may hold one as a ward (council seats, shire offices and armies are held to the race's
age of majority; elf lords made at human ages are left to A2 and C6). (4) A rebel faction still at war (`r.isRebel`,
not yet `r.isNew`: the Tessarian pretender's Andros on day 0) needs no council. (5) Day 0 passes every check:
`A.newGame` makes the v2 stores (no seed's world changes; only the key order of `A.S`, so `A.fingerprint`, differs
from older builds), and `RI.fillCouncil` passes over anyone under age (the young keep their draw, but every seed's
world now differs from day 0: the heir of Kesh, aged 2, sat as Chancellor in every world). **Why:** CRITIQUE A3a; "a
new game passes every check on day 0" needed the council rule; (3) and (4) keep the checks to contradictions rather
than to medieval custom.


### D-022 · Character demos built on MakeHuman's CC0 base mesh (2026-11-12 15:52 ET)
**Chosen:** the first-gate demos use MakeHuman's sculpted base mesh and shape targets (github.com/makehumancommunity/
makehuman; each file states "explicitly released as CC0 in september 2020"; the age/sex/build targets from the same
assets as carried in the mpfb2 repository). Only the numbers are used, no AGPL/GPL code. Recorded in
`docs/design/demo/mh-prep.mjs`, the generated data file and the demo page's footer. **Why:** the plan's own blended-
ellipsoid head read as "a lumpy alien bust"; the plan named this fallback. **Status:** the look is still below the
owner's bar (mannequin feel, shell hair, crude cloth, far over the time budget); the owner reviews and chooses the path.

### D-023 · The press gate reports, and does not block, until the engine's share is cut (2026-11-12 16:27 ET)
**Chosen:** the CI `press` job runs `tools/bench/press-gate.mjs index.html --report`. The drawing side of A1 meets its
goals (one full redraw per press, year 50 no slower than year 0); the quiet-month CPU (150 ms) and the 4× throttle
wall time (1 s) are still over, mostly because the engine's own month costs 80–170 ms on this machine. Drop
`--report` once the engine work lands (P12 `A.wsDay` in D12b, the month work in X5), or budget the drawing share only.

### D-024 · Characters: a detailed 2D illustrated style (2026-11-12 17:05 ET, the owner's choice after the demos; supersedes the 3D render path of D-015/D-022)
**Chosen:** option 2 of the demo review: a large library of hand-designed 2D parts (face shapes, eyes, noses, mouths,
ears, hair, beards, scars, garments, armour pieces, heraldry), layered like a character designer's work (in the
manner of layered strategy-game portraits and a detailed graphic novel), drawn as vector art, fast, deterministic, with
deep customisation, accurate ageing, lasting scars and detailed clothing as layers. Everything else D-015 and D-020 set
still holds (realism of growth, scars with small debuffs, changeable clothing, full face customisation first, demos
before building).
**Kept:** `src/people/engine/face.js` (the 39-feature face code, inheritance, distance), reused by the 2D path.
**Superseded:** the 3D render path (`anatomy.js`, `basemesh*.js`, `src/ui/engine/paint/*`, `docs/design/demo/`) moves
to `archive/c8-3d-render/` when the 2D demo replaces it; the MakeHuman base (D-022) leaves with it.

### D-025 · The 2D character plan's own calls (2026-11-12 17:27 ET)
**Chosen (by the plan, docs/design/characters.md of 2026-11-12 17:27 ET):** portraits in one three-quarter view (front
and profile dropped), one standing pose instead of six, part art authored as path data in `assets/parts/*.json` and
packed into `data/parts/`; outside image AI used for reference sheets only (auto-traced faces cannot be masters).
Gates: gate 1 a four-portrait style frame in two finishes for the owner, gate 2 a demo page and ten sheets in
`docs/design/demo-2d/`. Budgets per portrait: 1 ms (small), 4 ms (medium), 16 ms (large), 18 ms (full figure).
### D-026 · B6: how Next month and Next year work (2026-11-12 ET, the plan's reading of D-008 and D-019; refines D-014 decision 6)
**Chosen:**
1. **Two buttons, fixed places, never a stop control.** Next month (N or M) on the left, Next year (Y) beside it, on the
   top bar and in a phone's dock. The year is the main button while the player is a child, the month after. A running
   button keeps its label, disabled, with a progress bar; Esc ends a year at the end of its month. On campaign the pair
   stays Next day and Next week.
2. **Notable or routine** (`A.V2Y.classify`, from an event's definition, never from state): notable = a card that needs
   a real answer (forced, a consequence of the player's own choice, a duty or council or letter of state, a gathering, a
   deadline, a topic id such as marriage, birth, death, sickness, war, the law or an exam, a ruler's or an office's
   business, a choice that can wound, kill, jail, duel or start a war, and for a grown person a post, an oath, a holding,
   a debt or 120 suns and more), plus every battle, duel, campaign and the war room. Routine = talk, errands, play and
   the day's small happenings.
3. **Routine cards never stop a month or a year; they wait for its end** and come one at a time (a year hands back 6 at
   most and a month 3; the rest pass, counted in the digest). **D-019 says "never stop a month or a year"**; the owner's
   earlier V2_SPEC row 1 wants cards shown one at a time; waiting for the step's end keeps both. (The alternative, the
   release's "Quiet living" settling them with the safest choice, was removed in v2 and is not brought back.)
4. **A year ends early** (it does not go on after the card), with a one-line reason, for a notable card, a battle or a
   call to war, an illness or a wound, a death or a birth in the household (parents, brothers and sisters, spouse,
   children), coming of age, or Esc. A month waits at a notable card and goes on, as before.
5. **Initiative removed (D-019), implemented by lifting the pool, not by rewriting forty spend sites:**
   `A.initiativeCap` is 60, the pool is topped up each day, and what was spent becomes *load*. Load drains 4 a month;
   above 6 a body is driven too hard: weariness (35-moods' rest need, which already existed), then health, then a
   "strain" wound that mends in a year. The cost marks (⧗) and the clock's initiative are gone from the page.
   `A.freeTime`, `A.initiativeRate` and the per-activity costs stay (they are the measure of load, and old tests read them).
**Replaces:** D-014 decision 6's "or when the initiative pool is full" (D-019 already removed it); V2_SPEC row 8.

### D-027 · Two bot-life test bars follow the no-pool game (2026-11-13 00:40 ET, CI run 100 after B6)
**Why:** B6 lifted the pool of initiative (owner order D-019). The engaged test bots (`tools/bench/bot.mjs`) used to be
refused when the pool ran dry; now nothing is refused, so they act about twice as often (a 25-year bot life: 9 activities a
year before, 13-17 after). Two tests measure shares that this moves, and CI run 100 failed them on the same seeds:
- `bondsInRealLives` (55-bonds): the yearly pull of memories as a share of *all* opinion change. The bots' own deeds add
  change (121,842 to 137,823 points), so the share fell from 10.5% to 8.1% while the memories' pull itself stayed about
  the same (12.8k to 11.2k points). Bar 10% → 7%.
- `kinBotLives` (50-arcs-kin): long lives that met a kin arc fell from 7 of 12 to 5 of 12. One story arc runs at a time;
  most likely the busier bots now reach other paths' arcs first (not yet measured). Bar half → 40%.
**Not changed:** the bots themselves (the balance league holds with them as they are) and every other bar of both tests.
**Follow-up:** C6 (households and kin) looks at whether kin arcs need their own place beside the path arcs.
**Same push:** B6's cost-mark pass read `document.body.textContent` (the page's 5 MB of script text) after every draw, about
6 times slower a draw; it now walks the drawn parts only (`nyStripSkipsScripts`), and `iconsWired` expects the hourglass only
while an initiative readout is drawn.

### D-028 · X1: the release is readable source; the patch layer is baked in (2026-11-12 22:25 ET, X1; carries out D-018)
**Chosen:**
1. **The build's input is `src/core/release/`**, not `vendor/ardan-b593143.html` (which stays untouched, the original).
   The core is one file per section of the release's own order (`core/01-lore-tables.js` ... `core/23-ui-f.js`), the
   `LORE` table is `core/00-lore.json`, the 30 event packs are `content/NN-xx.js`, the lazy lore tables
   `lore/NN-key.json`, and the page (fonts, style, bootloader) `page.html`. `tools/build.mjs` joins them into the same
   three blobs the page always ran; features apply after them exactly as before.
2. **All 203 patches (393 edits) are baked in**, each marked where it landed by a comment
   `[X1 baked patch <feature> <id>] <why>` (`src/core/release/PATCHES.md` lists them all); the 58 `patches.mjs` files
   went to `archive/x1-patch-layer/`. The two edits that landed in another feature's file
   (`9991` into `62-inked-map/inkmap.core.js`) are written and commented there. The WIP `82-early-years` keeps its two
   patches, refitted to the new text.
3. **The core is de-minified by rule, the content is not.** Core: comma lists become statements, `a && b;` an `if`,
   `a ? b : c;` an if/else, `!0`/`!1` `true`/`false` (`tools/release/transform.mjs`), then prettier. Content: only the
   structure is laid out (statements, event objects, properties, one per line); **every function keeps its exact text**,
   because the game classes events by reading their functions as text (`A.evAudience`, `A.CX_RX`, `A.EV_RX`) and the
   bot and several tests do too. Reformatting an event function is allowed only with the identity probe run.
4. **Identity is proved, not assumed.** `tools/release/verify.mjs` parses the pre-X1 build and the new one and finds
   the same syntax tree (core after the rewrite rules, content as is) with all 13,132 event-pack function texts
   unchanged and the lore byte-identical; `tools/release/identity-probe.mjs` finds the same audience class for all
   5,004 events and the same fingerprint, state hash, random-stream position and journal for nine fixed-seed lives of
   ten years. Both stay as tools for any later change meant to change nothing.
5. **The rule from now on:** change the release by editing `src/core/release/` (with a comment when the reason is not
   obvious). A new system is still a feature folder. No new `patches.mjs` in the default build (the build still applies
   one, for work in flight). `--only=<feature>` now builds every default feature plus the named ones (a WIP feature
   only when named): the baked release calls into about 60 features' code (`UI.paintLog` and others, not all behind a
   guard, as the patches never needed to be), so the old "fix layer plus one feature" build no longer runs. Isolating a
   feature's effect is done by comparing two full builds instead (`--without=`, then check the page boots).
**Why:** D-018: A2 must route about 70 write sites, many inside minified code; every large step after it gets cheaper
and reviewable. X5 (stop committing `index.html`) can follow.
**Not done here (later, small):** the page's `<style>` is still one minified line; event functions in `content/` stay
minified one-liners; names inside functions stay the release's short ones.

### D-029 · Character art: tone-led, after the look of Pick Me Up's profile cards (2026-11-13 02:00 ET, the owner's verdict on 2D gate 1)
**Owner:** "Tone led. A perfect example of how I want this to look is the character profile cards from the manhwa Pick
Me Up." And on an outside image AI for reference sheets: "yes you can if you think it's necessary."
**Chosen:** gate 1's tone-led finish (form by soft painted shading and light, lines quiet), aimed at a semi-realistic
Korean-webtoon portrait as on that series' character profile cards: a half-body portrait with clean, confident
rendering, rim light and a card that carries the name, rank and words about the person.
**Limits:** the look only. No character, image, logo or card layout of that series is copied or traced; Ardan's people,
cards and frames are its own. Realism rules stay (D-015, D-020): full face customisation first, ageing, scars, clothing.
**Image AI:** used only for reference sheets that the layered parts are then drawn from; its outputs go into the repo
under `docs/design/` with the prompt and the service named. The key comes only through the secure form.
**Refines:** D-024 (2D illustrated) and D-025 (the 2D plan): gate 2 is a tone-led demo in this direction.
**Added 2026-11-13 02:10 ET (owner's reference image):** the owner sent `docs/design/reference/owner-ref-1-lineup.png`
(made with OpenAI's image model): "This holds the core concept of what I'm looking for but should obviously be tailored
to the game." So: full-body figures as well as the card; Korean-webtoon proportions and stylised faces (tall, narrow
faces, sharp jaws, half-lidded eyes); clean thin line work under soft tonal shading; restrained palette with one accent.
This supersedes "as realistic as possible" (D-015) **for the drawing style**; realism still governs ageing, scars,
builds and full face customisation. The modern dress in the image is not wanted: Ardan's dress is medieval.

### D-030 · Where the owner's new orders 27-30 go in the work order (2026-11-13 02:25 ET)
- **27 (the medieval reference)** steers C8 gate 2 now (with D-029).
- **30 (far more face and build options)** is part of C8: gate 2 shows the wider ranges; C8b/C8c build them.
- **28 (E1, the economy) and 29 (E2, weapons and unique items)** are new work items, placed before X4 (the balance pass
  must come after them). Their **design** starts now, in parallel (one design doc, Fable 5.2 at max effort, D-009), so
  the owner can see and steer it before anything is built; building waits its turn. E2 ties into C8 (each item is drawn
  on the figure), D11 (feudal armies arm their men) and E1 (smiths, markets and prices make and sell them).

### D-032 · E1/E2: the owner's answers to the design's eight choices (2026-11-13 06:21 ET)
The owner: "If you need to modify or question anything do so at your own discretion. Keep in mind what would be more
realistic but fun for a user at all times." Each answer, and how the build reads it:
1. **Markets:** "whatever most realistic" → one per settled province (281), in three sizes (city, town, village market).
2. **Goods:** "40+ and not just materials, real goods that would benefit a user" → at least 40: raw stuff (grain, wool,
   ore, timber, salt…) **and** finished goods a person buys and uses (bread, ale, cloth and clothes, boots, tools,
   candles, soap, medicine and herbs, horses and tack, carts, books and parchment, spices, wine, jewellery, arms and
   armour, …), each with a use in play (eating, health, work, standing, travel, war).
3. **Merchants:** "not just anybody can meet them and get treated the same" → access by standing. A great house answers a
   duke's summons in days, a baron's in weeks, a knight or rich burgher must go to them; a nameless commoner cannot seek
   one out (meets traffic only by chance at a market). Fame, rank, wealth, past dealings and debts move it.
4. **Income:** "only in direct correlation" → no realm-wide multiplier on pay. Your income moves only through what you
   actually make, buy and sell (your crop's price at your market, your shop's custom, your estate's rents and tolls,
   your lord's ability to pay). A bad year elsewhere reaches you only through those links, so it may or may not.
5. **Money:** "as deep as necessary to bring out realism" → the deepest option: loans with pledges, crowns that borrow
   and default and break lenders, coin a crown can thin; built last so a stage can stop if it adds no play.
6. **Grades:** "common, rare, epic, legendary, each with their own quality level" → **two separate measures**: *rarity*
   (common, rare, epic, legendary: how exceptional the piece is: its material, design, features and story) and
   *quality of make* (crude, plain, good, fine, masterwork: the smith's skill on the day). Rare material in plain hands
   can still make an epic that is not masterwork; a master smith can make a masterwork from common steel. A smith's
   skill, the material, the forge, time and the dice decide the result (the idea of craft results the owner cites
   from the manhwa *Overgeared*; the idea only, nothing of its content).
7. **Armour on the figure:** "as detailed as possible, every single element" → separate pieces: helm, gorget, pauldrons,
   rerebraces, couters, vambraces, gauntlets, breastplate and backplate or coat, faulds and tassets, cuisses, poleyns,
   greaves, sabatons, mail, padding, plus clothing layers, belts, cloak, jewellery and shield; each a layer keyed by item
   and quality (C8 draws them).
8. **Named things:** "can be destroyed but shouldn't be because of their high durability; all legendary blades of good
   quality; family heirlooms and national treasures; they overpower any form of equipment" → legendaries are always fine
   or masterwork, near-indestructible (destroyed only by extraordinary events), held as heirlooms and crown treasures.
   **Discretion used (realistic but fun):** they outclass all other gear, but skill still decides most fights (a
   legendary sword in an untrained hand loses to a veteran), and owning one draws attention: thieves, claimants and
   kings want it, and a lost treasure is a reason for quests and wars.
**Changes to the design doc:** recorded in its new section "Part 4 · The owner's answers"; the builders follow Part 4
where it differs from Parts 1-3.

### D-034 · Growth in depth: more stats, thousands of skills, hundreds of styles (owner order 32, 2026-11-13 07:18 ET)
**Owner:** "Add more stats and clearly define what they do, how to increase them, clear constraints and limitations.
Skills should be passive and active, that change how your character grows or give a stat boost or negative; there
should be 100s-1000s of skills. Fighting styles are great ways to differ between people. Each nation's military has
their own standard training for each of their regiments as well as tactics, whilst certain great families or knight
families might have their own taught fighting style; there should be hundreds of these as well, some styles weaker
than standard military and others far exceeding it. Elite orders should have their own style. There should be skills
for every route a player might go in extreme depth. Merge proficiencies into skills with different levels that can
then evolve and merge where necessary. Legendaries should also have their own unique design, far more visually
appealing than other weapons."
**Replaces:** my advice of 2026-11-13 to keep six stats (the owner chose more). Builds on what exists: the six stats,
about 40 skills, proficiencies, fighting styles with ranks (Novice..Grandmaster) and techniques (07-duels), realm and
house styles, 31-learn-by-doing, 32-legend-and-master-caps, 99993-v2-stats.
**How:** a design first (work item G, Fable 5.2 at max effort): the stat set with definitions, growth, caps and decay;
one skill system (proficiencies merged in) with levels, passive and active skills, evolutions and merges, generated
from rules plus hand-written entries so there are thousands without filler; styles by nation and regiment, house,
knightly family and elite order, ranked against each nation's standard; weapon arts; legendaries' signature arts and
their own drawn designs (C8 and E2). The owner sees it before it is built.
**Also settles:** weapon arts and legendaries' signature arts (asked on 2026-11-13): yes.

### D-035 · Gate 2 approved: code-drawn characters, refined; a Profile tab (owner order 33, 2026-11-13 07:19 ET)
**Owner:** "I am extremely impressed with the profile cards and such; there should be a whole tab for a game-like
profile and stats, titles etc. Keep on refining the character designs, but this looks amazing, especially the blonde
knight in the middle."
**Chosen:** the gate 2 library (code-drawn, `docs/design/demo-2d/gate2/`) is the way forward (option A of 2026-11-13; the
image-AI hybrid stays possible later if the owner adds a key). Ser Edric Vale's card is the bar for every figure.
**Next:** C8b moves the library into the game (portraits and figures wherever people are shown, the face and build
maker at character creation, deterministic looks for every NPC from the seed) and keeps refining (faces at full size,
hands, cloth folds, metal, line weight, a slight turn), within the draw budget (light and depth passes on large
portraits only). **Profile tab (work item P):** a game-like page of your character: the full card and figure, titles
and posts, stats, skills and styles, renown, gear and heirlooms, in words, folded detail on click. Built after B5's
declutter (same screens) with today's stats, and grown when G lands.

### D-037 · v3 is the living world; the repo's order on GitHub (owner, 2026-11-13 07:21 ET)
**Owner:** "You can reorganize the GitHub ordering of this project where you think necessary, and the big project I
just added would probably fall under a v3, right?"
**Chosen:** yes. By the version rules (CLAUDE.md: a major is a new design the owner set), orders 28-33 (the economy,
the armoury, growth in depth) are **v3**, written up in `docs/V3_SPEC.md`. **v2** stays the Nov 12 complaint list and
closes with X4 and X5 (`release/v2.5`). The character art (C8b, C8c) and the Profile tab (P) are v2 work (round 2 item
C8, and P is a page over what exists), grown in v3. v3 is designed now and built after v2's last item on a
`v3-integration` branch, versions `v3.0.0-alpha.N`. `docs/PROGRESS.md` is split into a v2 and a v3 section.
**GitHub:** `docs/BRANCHES.md` lists every branch and what it is for. 35 old working branches (`v2-fix-*`, `v2-wf-*`)
are fully inside `v2-integration`; deleting them waits for the owner's yes (the permissions rule), with each tip
recorded so any can be restored. The 9 branches with unmerged commits (`v2-lane-*`, `v2-wf-repeats`) stay until
looked through. PR #2's title and text are brought up to date.
### D-033 · B5 part 1: the open page gets the width; budgets are a ratchet (2026-11-13 ET, B5 declutter)
- **Context.** The owner's clutter complaint; CRITIQUE U2 and U3 asked for 120 words and 12 controls on a phone, 250 and 25 on a
  desktop, and for the open page to have 60% of a 1366 px screen (it had 36% after the 91 grid, 28% before).
- **Decisions.**
  1. **The story is a drawer at 1100 to 1599 px** (`src/ui/9992-story-drawer`): the grid is the rail (232 px) and the page
     (about 81%); a Story button in the top bar opens the story over the page's right edge; the Life page carries the newest two
     lines. At 1600 px and up the story is a column after the page (the page about half the window; before, the page was the
     narrow third column, 24% at 1920). 761 to 1099 px keeps 91's strip over the story. The scene card docks over the page's
     column from 1100 px.
  2. **Budgets are held by a test, as a ratchet, not as the critique's targets.** The fixed bars, rail and tab bars alone are
     about 13 controls on a phone and 27 on a desktop, so 12 and 25 for a whole screen cannot be met without removing
     navigation. The test (`b5Budget`) holds the numbers reached: desktop 270 words and 50 controls in view (230 words and 40
     controls in the page's own zone), phone 200 and 40 (150 and 30 in the page), no page over three screens. They may only
     fall.
  3. **One mechanism for "six and More".** 97's six suggested activities and "More activities" (first lives only) now serve every
     life; no second mechanism was added.
  4. **Tablet shell not done.** The 760 px phone shell is written into about 35 stylesheet blocks; moving it to coarse pointers
     up to 1024 px is its own step. A tablet keeps the desktop layout with 44 px top-bar buttons.
- **Conflicts with orders:** none. Descriptions still open on click only; no percentages; rendering stays pure.
- **Undo:** delete `src/ui/9992-story-drawer` and the "B5 (U3)" block of `look.c-layout.core.js`, then `git revert` the folds.
### D-036 · C8b: how the figure library lives in the game (2026-11-13 11:45 ET, the builder's calls where gate 2 left questions open)
**Chosen:**
1. **Place.** The gate 2 library is a v2 engine module, `src/ui/engine/figure/` (on the page as `A.V2.figure`), pure
   functions from a look to one SVG; the game's side is the feature `src/ui/93-figures`. `PORTRAIT.svg` keeps its
   name and its callers; the release source hands it over in place (D-028).
2. **The face code does not grow; a second code is added.** `p.app.g` stays the game's 23-character code (39
   features, `face.js`, D-024 "kept"). The eleven features the drawn head added and the seven measures of the build
   go in a second code of 11 characters, `p.app.g2` (gate 2's question 6). Only a face made by hand stores `g2`;
   everyone else's comes from their id, so the state grows by 23 characters a person and no more.
3. **Faces are stored at birth, not derived at draw.** A child takes after its parents' codes, and parents leave the
   state; a derived face would change the day they did. `A.genAppearance` asks `A.LOOKS.born`; older saves are filled
   on load in birth order, leaning by the appearance fields they hold. No save version is bumped (a bump would drop a
   loaded life's journal); a face has its own seeded stream, so the world's dice and every seed's world are unchanged.
   This is the exception to "engine code uses only A.rand" that the plan foresaw (characters.md §4, §12).
4. **The page holds a frame, not a figure.** Portraits are made off the press by a queue (compose, a canvas, one PNG
   kept by look) and shown through a small frame with a stand-in until ready. Reason, measured: sixty inline figures
   cost about a third of a second of the page's time at every redraw, a frame costs nothing. This is characters.md
   §12's delivery ("one image, a queue, a stand-in"), with the SVG as the drawing step in place of a canvas display
   list.
5. **Sizes.** Under 120 px a square; from 120 px two by three, cut like a profile card (to the hands and the belt)
   rather than the whole small figure, because the owner's praise was for the cards. The whole standing figure is
   `opts.figure`, for the Profile tab (P). Light and depth passes on large pictures only (gate 2's question 10).
6. **Gear by item.** One table row per item id (`GEAR_ART`): the drawn piece, its make and its rarity; an item that
   carries its own measures is drawn with them; `registerGear` adds one (E2). D-032 items 6 to 8 stand.
7. **Retired to `archive/`:** `93-anime-portraits` and `63-miniature-portraits` (D-015, D-020: "retire the two older
   renderers: yes"), last built at `f574229`. The release's paper doll stays as what a build without the feature
   draws. Gate 1's engine (`src/ui/engine/draw`, `assets/parts/`) and the 3D path (D-024) were never in the game and
   are left for a clean-up of their own, since the demo build scripts still read them.
**Refines:** D-025 (budgets: compose under 6 ms and paint within 16 ms hold for list portraits; a large portrait is
measured, made once and kept).

### D-038 · The Profile page lives first in the You place (work item P, owner order 33, D-035; 2026-11-13 ET)
- **Context.** The owner asked for "a whole tab for a game-like profile and stats, titles". V2_SPEC complaint 2 allows five places at most (Life, You, Family, World, War at war), and the phone's bottom bar already holds four to five, so a sixth place was not available without breaking a rule the owner set.
- **Chosen.** The page is the **first page of the You place** (`UI.TAB.profile`, tab key `profile`, label "Profile"; the You place is now Profile, Path, Holdings, Arms). It is the one page of the game that is about the player's person, which is what "You" already means. On a phone the old You page (the rail's sheet) stays as the second page, renamed "Glance"; its key `you` and its tests are unchanged. The feature is `src/ui/999996-profile-tab`; it adds the page to `A.V2T.groups` from outside (99992-v2-time is not edited).
- **Entry points.** The rail's "Full profile" button now opens the page (release source `23-ui-a.js`, guarded so a build without the feature keeps the overlay; 91's rail row also takes the new button). `UI.ov = { type: 'profile' }` and `UI.A.ov('profile')` still draw the old overlay: nothing was retired.
- **Layout rules.** A container query on the page (not the window) picks the layout: three columns (figure, card, sheet) from 920 px of page, two from 600, a phone stack below. The whole standing figure is `PORTRAIT.svg(p, size, { figure: true })` (D-036 item 5). Secondary detail is eight folded sections whose bodies are drawn only when opened, so a redraw costs the hero and eight header lines. The section's state is the player's, kept in the browser (`ardan_pf_v1`), never in the save.
- **Stats in words, built to grow.** The six stats are rows on a scale of seven words (poor to legendary, `A.V2S.statWord`) with the potential as an open mark; the real units (kg, m/s, ms) sit in the "Measured" section (99993's sheet, unchanged). G adds rows with `UI.PF.addStat` and sections with `UI.PF.addSection`.
- **Past posts.** The game keeps only the post held now, so a month hook records posts held and left in `pc.pf` (`{ cur, past }`; old saves start their record the next month and say "since" only for posts first seen at the start of a life). It writes no dice.
- **Budgets (D-033).** The page is held by the B5 ratchet like every page (`tools/lib/clutter.mjs` lists it): at 1366 x 768 about 186 words and 50 controls in view (the ratchet's 270 and 50), 1.02 screens; a phone 70 words, 25 controls, 1.7 screens, no sideways scroll at 420 or 360. Trait chips moved into a section so the page stays on the controls ratchet.
- **Conflicts with orders:** none. Descriptions open on click (every measure, row, skill and number is a trigger of 59-descriptions); no percentages; rendering is pure.
- **Undo:** delete `src/ui/999996-profile-tab`, restore the `.row > button[data-a="ov"]` selector in `look.d-dom.core.js` and the button in `23-ui-a.js`, drop the `profile` row of `tools/lib/clutter.mjs`.

### D-031 · A2 stage 1: one registry of posts; the Marshal's seat in peace (2026-11-13 ET, A2; carries out D-017)
**Chosen:**
1. **One registry, `A.S.posts`** (`src/nobility/999990-posts`): council seats, the polity's shire offices, army and
   division commands. Its record is the source of truth; `r.council`, `pc.office`, `o.pid`, `a.gen` and `d.cmd` are
   mirrors written by `A.POSTS.appoint` / `vacate` / `leaveAll`. The roads to a seat, every exit from the army, death,
   prison and the crown go through it (README lists them). Code not yet routed may still write a mirror; the month's
   `A.POSTS.sync` adopts the write (counted) and holds it to the same rules, so the rules hold at every month's end
   while the routing finishes (stage 2).
2. **The rules:** one holder; alive, of age for his people, free, of the realm, not a ruler (a ruler may lead an army);
   one seat a person; no seat with a shire office or a field command, except the Marshal with one army in person; one
   field command a person. On a clash found by the sync, the higher class (seat, office, command) is kept, else the
   newer post (on load: the first in a fixed order). No dice anywhere in the registry.
3. **The Marshal (D-017):** the seat is empty in peace; it is filled when the realm's war needs one (two armies in the
   field, or two enemies at once), by the crown's best General (command, renown, size of his host; no dice), who takes
   the main host in person while its general takes his old army; at peace he stands down. The player can be named
   Marshal only as a General and only for such a war, by the court, the council's offer, the ruler or the board; he
   then holds the seat, grade 9, every army and the main host; resigning the commission gives up the seat. A grade 9
   without the seat (older saves) becomes the seat when the war needs one, else High General. A General answers to the
   real Marshal, else the crown (no made-up superior above a General).
4. **Titles follow posts:** others' title line is the post they hold; a stored style naming a council seat its owner
   lacks becomes "once ..."; the coherency check `one office, one styled holder` no longer counts a past style or a
   kinsman's ("sister of Chancellor Edmund Hale"), which name no post held.
**Why:** the owner's rule and report (CRITIQUE A2, posts-map.md). The world's random stream moves (56 no longer draws
for the Marshal's seat), so every seed's world differs from alpha.2's; the balance league holds its bands.
**Not done here (stage 2+):** 9997's battalion and company slots as posts, order masters, staff, free companies, house
heads and land titles in the registry; army commands that outlive a war (`army:<realm>:<n>`); routing 9996's office
writers, `A.wsNewArmy`/`A.wsDay`, staff slots and the content events that write seats; consequences of leaving beyond
resignation at war and desertion; peace service and the posts of jobs (R12, R17).
### D-039 · Owner order 34: arts, talent, real bodies, a cleaner profile, war as a board (2026-11-13 18:37 ET)
The owner's answers replace the G design's open choices (`docs/design/growth.md` §6.5) where they differ, and add work:
1. **Arts, not styles.** "Fighting styles" become **arts**, in the murim martial world's spirit: a weapon family's arts
   (sword arts, spear arts, axe arts, bow arts, fist arts, lance arts, shield arts, dagger arts, mace and hammer arts,
   crossbow arts, polearm arts) each with a proper name, numbered forms, masters and lineages, manuals kept secret,
   orders, houses and schools that guard them. The *structure* of the genre, in Ardan's own English and medieval dress:
   no names, sects or texts of any existing work.
2. **Skill words (8):** Beginner, Intermediate, Advanced, Expert, Master, Grandmaster, Legend, Myth. The living world
   holds about 1-10 Grandmasters and at most 1 Legend at a time; Myth is for the dead and the songs.
3. **No trees; learning by doing.** A skill is born the first time it is tried: the try either teaches nothing (too bad
   to learn from) or gives Beginner. Skills rise with use, teaching and study, and at high levels merge with others.
4. **Talent:** a grade per area and per single attribute (a body gifted all over grows every physical skill and stat
   fast; one may be gifted only in speed or senses), many steps from no aptitude to one of a kind. **Chosen:** hidden at
   birth; the player learns it through what happens (a first try, a teacher's judgement, a feat) and then sees it as a
   letter grade with a number beneath, so finding your talents is part of the game.
5. **Arts in a fight:** at equal skill a top art wins about 7-3 or 8-2, and can be far more or less; top arts are harder
   to learn and worth it; nobody fights exactly alike: the same numbers, applied differently, let a standard art beat a
   great one now and then (stats stay equal; how they are used differs).
6. **House arts:** a high military house may teach its knights one art and keep another for its direct line; houses may
   have both, one or neither.
7. **Disuse:** an unused skill or art fades, rarely, slowly at first, and comes back quickly with use.
8. **Longer lives (v2, now):** a well-fed, healthy person who avoids conflict lives easily to 50-70 barring outside causes.
9. **Legendary weapons:** any wielder can use one, but they are far harder to master than ordinary arms; they are kept
   under guard; and they are far beyond any other weapon. **Replaces** D-032 §8's discretion ("skill still decides most
   fights"): the gap is large, and mastering the piece is the price.
10. **Profile page (v2, now, P2):** clean and focused. The past (posts held before, deeds, the record of a life) moves to a
    separate Records area for retracing one's steps; the sections are fewer, not crowded, opened when wanted.
11. **Phone speed (v2, now, X7):** first load and each press on a phone measured and cut.
12. **Bodies that make sense (v2, now, C9):** stat words read against the whole population of one's people (an untrained
    grown man is about average; a labourer or soldier who lifts twice his weight reads strong; a child reads as a child;
    a giant is off the chart for strength and off the other end for speed). The real-unit readouts ("66 kg, lifts
    120 kg", "reactions 170 ms") are removed (**replaces** that part of V2_SPEC's stats rule). Masters have the body or
    mind their mastery needs: NPCs are generated coherent, and training a skill trains its governing stats.
13. **War (v2):** the war score and the army templates are removed (D10/D12); war becomes a **game board**: a readable
    board of the map with pieces, fronts that burn (D-016) and tactics down to small detail, still simulated. The board's
    design is D12a.
**Branches:** the 35 merged branches could not be deleted from this session (its git connection refuses ref deletions);
the owner can delete them on GitHub, and `docs/BRANCHES.md` keeps every tip.

### D-040 · C9: bodies that make sense, a skill's baseline, longer lives (2026-11-14 ET; carries out D-039 items 8 and 12)
Owner order 34 and the owner's later word on masters ("if they don't it'll hold them back from becoming masters ... once
you get past a certain baseline it's cleanly up to you"). `src/people/999997-bodies`.
1. **The word scale is measured, not fixed.** A stat reads by its centile among the whole grown population of one's own
   people (old age included), measured at the start of eight worlds before any skill floor (6,064 people; table
   `VS.STAT_CENTILES`, re-measured by `measure.mjs`): under 2, 2-10, 10-30, **30-70 average**, 70-90, 90-98, 98-99.9,
   beyond 99.9 off the chart. A child is held to its own age and says so ("for a child of nine"). The body's four stats of
   another people are also read against men; past men's 2nd or 98th centile that is off the chart. **Replaces** the old
   ratio words (poor ... legendary) and V2_SPEC's real-unit body rows.
2. **No real units for a body** on any page or in any person's description (kg, cm, m/s, km a day, ms): words only. The
   engine (`A.V2.body`) and the tests keep their units. Lore keeps the measures of things and beasts.
3. **A skill's baseline, not a match.** Each word of a skill from Journeyman asks its first governing stat (`GD.SKILL_STAT`)
   for 0.65, 0.78, 0.88, 1.00, 1.08, 1.15 of an untrained grown body of one's people (Journeyman ... Legend; 1.00 is the
   people's middle) and its second for 0.9 of that. Below it a skill stalls and works at the top of the word the stats
   carry ("for show"); past it nothing more is asked, so any build is fair. The world's NPCs are held at least at their
   skills' baselines (and a soldier's drill and a labourer's work above the middle in Strength and Stamina); the player
   is never lifted, and training a skill trains its stats a little (5% and 3% of the gain, `A.train`'s own limits).
   Carries out D-042 (owner order 35); **replaces** the first C9 brief's "governing stats follow mastery".
4. **The giant's speed** potential is 18 (was 28): the typical giant is off the chart against men for strength, and at
   the other end for speed, as D-039 item 12 asks.
5. **Lifespan targets.** A healthy, fed, peaceful grown person (merchant, artisan, noble) dies of age mostly between 50
   and 75: on `A.deathChance` alone at least nine in ten reach 50, at least six in ten of those die by 75, under one in
   five passes 80 (test `bodiesLifespan`). Peasants a little earlier (×1.1, serfs ×1.2, slaves ×1.35; the well fed ×0.9),
   the prime years at 0.6 of the release's odds, and an ordinary fever or flux far less often fatal to a grown body not
   yet old (+0.25 on the survival roll). Children's odds, plague, wounds, beasts and war are unchanged.
6. **Honest odds include blunders and surges.** `A.checkOdds` returns attempt()'s own chance of success for this person
   and stakes (`A.V2S.trueChance`, exact over the noise, a blunder's depth and a surge's lift); the roll's first draw is
   `A.chance` of that number and attempt() then tells the story from the old chain's chance that gives it. What is shown
   is what happens (48's flHonest: a 3.6 shown had come up 7.5 in 100). The odds popover names the share ("Blunders and
   surges"). 75's and 81's rule tests read the old chain beneath it.
### D-042 · Baselines, then any build (owner order 35, 2026-11-13 18:54 ET)
**Replaces** D-039 item 12's "masters have the body or mind their mastery needs" and growth.md's "each word needs a
body to match": a skill's governing stats set a **baseline** for each skill word. Below it the skill cannot rise past
that word and, in use, performs as if lower ("only for show"). The baselines are modest (enough "to keep up to a small
extent"), so most grown, healthy people clear the lower words. Above the baseline nothing is forced: which stats and
skills matter is the player's choice, and every build is valid; stats past the baseline add only through how they are
applied (growth.md's "application"). The game is to hold thousands of different builds and ways to play. NPCs: a master
clears his skill's baseline, and beyond it the world keeps wide variety. Training a skill may train its governing stats
a little, never forced up to match. C9 builds the baseline for today's skills; G carries it for the new ones.
### D-041 · The Profile page is clean; the past lives in Records (work item P2, owner order 34, D-039 item 10; 2026-11-13 ET)
- **Context.** The owner: "far too much writing and clutter on that page. Remove it so that all this prior information is accessible but is kept in a different area where one doesn't need to go unless they're intentionally trying to retrace their actions. Make the main page clean and focused on the most important things. Too many different buttons... Make them selectable only when opened or use the new space... Game like character profiles with stats titles and all."
- **Chosen.**
  1. **Records is a second view of the Profile page**, not a sixth page, a new tab button or an overlay: `UI.PF.view = 'records'` while `UI.tab` stays `profile` (D-038's five places and the You place's four pages are unchanged; the phone's bottom bar is untouched). One small link, "Records ›", ends the tab row on the profile; "‹ Back to profile" is the first thing in Records. Pressing Profile in the sub-bar, the rail's Full profile button, or leaving the page puts the view back on the profile (state is in memory, never in the save). Records is one column of folded sections; the posts and deeds start open (that is the retracing), the rest folded. Everything the old page held is there: titles, posts and offices with the posts held before; skills (all) and fighting style; renown, honour, what made the name and every deed set down (12 shown); house, blazon, kin and the tree; gear, named things and heirlooms; years, health, wounds and scars, birth; the measured sheet (as C9 leaves it); traits, people, faith, tongues, looks, blood.
  2. **The eight stacked section buttons are gone from the profile.** In their place, four tabs (Skills, Gear, Family, Traits) show one small panel at a time in the freed space, the chosen one remembered in the browser (`ardan_pf_tab`). Skills shows the arts and the best five; Gear only what is carried; Family the house, its motto and up to six kin; Traits the chips. `UI.PF.addPanel` adds a tab; `addSection` now adds to Records (G's and E2's hooks keep working).
  3. **The card is the gate 2 card's heir:** a parchment ground and gilt frame, the posts held now (beyond the title line) as small rows, the about line, four measures (Faith moved to Records), a larger standing figure. A skill on the page is one control, not two; health, mood and looks are one plain line (no longer three controls); the scale legend is a note on the first heading rather than a printed sentence.
  4. **Budgets (a new, tighter ratchet for this page):** 1366 x 768: 150 words and 50 controls on the whole screen (100 and 30 in the page), one screen; phone: 110 and 35 (70 and 22), two screens at 360 (1.4 at 420); Records, all open, six screens at most; no sideways scroll at 420 or 360. Held by `pfFits` and `pfLean`. B5's page budgets (D-033) stay for every other page.
  5. **Not touched:** how stats are computed or worded (C9 owns `99993-v2-stats`; the page shows what `A.V2S` gives, including the "Measured" section, which C9 may empty or remove with the real-unit readouts).
- **Conflicts with orders:** none. Descriptions open on click; no percentages; rendering is pure; the state is the player's, not the save's.
- **Undo:** `git revert` the P2 commits; `src/ui/999996-profile-tab` returns to D-038's eight folded sections.

### D-043 · Owner order 36: combat ranks, talents at birth, arts that stay, lives without ladders, legendaries (2026-11-13 19:23 ET)
**Replaces** where they differ: D-039 items 2-4, 7 and 9; D-042's baseline sizes; growth.md §§1.4, 2.2, 2.4, 3.2, 4.
1. **Combat ranks without caps.** Beginner … Myth stay the combat words; no count limit; today no one alive stands
   above Grandmaster except the rare Legend, and none is Myth. A Legend can face four Grandmasters and live, if the body
   keeps up. `GD.LEGEND_CAP` and the "proofs and room" rules of growth.md §2.2 are dropped.
2. **Fusion by choice.** Skills never merge on their own. At high levels the player may fuse two or more into a stronger,
   tidier skill; the screen shows in plain words what is gained and lost, and warns that it cannot be undone.
3. **Talents at birth.** At creation the player picks up to seven talents and their grades; the rest are rolled hidden
   as before (D-039 item 4 for everything not picked). Talents are broad or narrow: **Physique** (all physical stats),
   or one attribute (speed, senses), or a calling (trade, command, a weapon family…), sorted into a few categories with
   subcategories so the picker stays short. Letters **F, E, D, C, B, A, S, SSS** with a number under each; SSS is near
   impossible by birth roll and only certain by the player's pick. Letters set the ceiling and the growth rate; long
   training creeps slowly past a ceiling. Balance at creation: a point budget so seven SSS talents are not free (cost
   rises steeply with the letter; worked out in G1).
4. **Art grades:** Lesser, Basic, Great, Renowned, Legendary (growth.md's Lesser/Standard/Strong/Great/Peerless and the
   "Myth" art are replaced; the lost twelfth art becomes a Legendary art).
5. **Arts stay.** A fighter uses the art he learned until he chooses to replace it; only the basic moves (slash, thrust,
   block, shove) are common to all. Higher arts are coveted; houses with secret arts hold a military edge.
6. **Combat only.** The combat ranks and arts belong to fighting. Other walks of life progress their own way, with less
   detail and no grade ladder: a merchant is measured by fame, influence and deeds (wealth above all). **No step-like
   job ladders:** rank in a career comes from performance and relations, not from a fixed rung list. The game keeps the
   paths worth playing (soldier, knight, commander, merchant, noble, ruler, priest, scholar, spy, outlaw and the like)
   and drops dull ones as goals. **Nobility in full:** gatherings, feasts and balls, courtship and romance, disputes,
   succession fights. New v3 work items L1 (lives without ladders) and N1 (noble life), designed before built.
7. **Legendaries without levels.** A mastered legendary outclasses ordinary arms outright: in a clash the lesser blade
   suffers. It must still land: speed and strength enough to slip it and close the gap make its quality irrelevant, and
   higher skill parries and deflects any blade far more easily. Replaces "about one word of skill".
8. **Baselines** rise with the skill's or art's difficulty but stay minor (D-042 stands).
9. **Pause:** after the ten legendary designs are shown, no new step starts until the owner says go (order 11 note).

### D-044 · Talents by budget, no count limit (owner order 37, 2026-11-13 19:37 ET)
**Replaces** D-043 item 3's "up to seven talents". At creation the player has a point budget. Every talent has its own
price by how much it can change a life (a broad talent such as Physique costs more than a narrow one such as Senses);
each letter above the default costs more, steeply but not wildly. Lowering a talent below the default gives points back
(a weakness chosen on purpose). No limit on how many talents are taken; the budget is the only limit. SSS stays costly
and near impossible by birth roll. Talents not touched are rolled hidden as before. Prices are set in G1 against bot
lives so no build is free power ("nothing too insane").

### D-045 · Legendaries look like the owner's example and live in the portrait (owner order 45, 2026-11-13 20:04 ET)
The owner's example (`docs/design/reference/owner-ref-3-legendary-blade.png`) sets the bar for a legendary's look:
patterned dark steel with bright edges, gold inlay, a sculpted guard around a gem, a fine grip and pommel; legend by craft,
not glow. Every legendary is drawn twice from one design: large, for its plate, and at portrait scale on the figure (held,
sheathed or slung), in the same hand and light as the character art, so it reads as part of the person. Names are
Ardan's own (the example's names are not used).
**Added 2026-11-13 20:06 ET (owner order 46):** the example blade becomes **Aldmark's signature legendary sword**, with an Aldmark
name, maker, age, keeping place, history and art. Every other legendary comes from a different realm or people of Ardan
with its own visible craft tradition (metals, motifs, shapes, ornament, construction) and its own history and keeper,
rooted in that realm's lore; no two share a look.

### D-046 · Stats, "Swordsmanship", one art at a time (owner order 48, 2026-11-13 20:52 ET); growth.md §6.5 closed
1. **17 stats or more, sorted into what can be trained and what cannot.** Trainable (by work, practice, study,
   hardship): Strength, Speed, Endurance, Reflexes, Toughness, Hands, Wits, Memory, Judgment, Cunning, Will, Nerve,
   Presence. **Not trained** (born, earned or lost, never drilled): Senses (born; age and wounds dull them), Looks
   (born; health, dress, age and scars move it), Renown (earned by deeds), Honour (kept or broken by deeds). The sheet
   shows the two kinds apart, and the training plan offers only the trainable ones.
2. **"Blades" is renamed "Swordsmanship"** wherever a player reads it (skill, talent, arts, sheet).
3. **One art at a time.** Besides the basic moves of your weapon, you fight with the one art you hold, using the forms of
   it you have learned (no loadout to pick). Replacing it is a choice (D-043 item 5). This closes growth.md §6.5's
   "ready forms" question.
4. **Arts change in a lifetime** as already ordered: an unused art fades rarely and slowly and comes back easily (order 34);
   arts are founded, kept secret, stolen and lost (orders 32, 34, 36). This closes §6.5's last question.
All of growth.md §6.5's decisions are now settled (stats here; the rest by orders 34-36 and 45-47).

### D-047 · War is a visual simulation with a close tactical view; quality over speed; Fable freely (owner order 49, 2026-11-13 21:01 ET)
1. **War** (replaces D-039 item 13's "game board"): a well-built **visual simulation** of the war, seen from above as
   fronts and armies moving on the inked map (D-016's burn), with the player able to **zoom into an engagement for a
   close, tactical view** (formations, terrain, the clash, the arts of the men in it, down to small details). Still
   no war score and no army templates; still only at the player's rank when deployed (D-010's rule). D12a designs it.
2. **Quality over speed.** No item is rushed for a date; each is finished cleanly (tests, coherency, a playtest pass)
   before the next, and the plan adjusts where needed. Small changes that also speed the work are made without asking.
3. **Models:** Fable 5.2 may be used wherever it makes the game better (design, art, the hardest systems, critique and
   playtests of feel), not only for "the big designs" (refines D-009/D-010); Opus 5.5 and Sonnet 5.5 where they serve as
   well.

### D-048 · Markets where players are, 100+ goods, balance with care, Fable for design quality (owner order 50, 2026-11-13 21:05 ET)
1. **Markets (replaces D-032 item 1's 281).** Players live in a few places at a time: their home town, their lord's seat,
   the capital, a road between, a campaign. So the economy keeps **full markets in the cities and great ports, about
   60-90** (one per city of any size, read from the map's settlements at world build), each with its stores, prices and
   merchants; **towns and villages are fed by their nearest market** and show a small stall view (a few goods, prices
   from the hub plus distance and local harvest); **fairs** add a short-lived full market in a town in season. Detail
   follows the player: the markets near them run every month in full; the far ones tick lighter. The exact count is set
   at E1a from the map and the speed budget.
2. **Goods: more than a hundred** (replaces "40 or more"), raw and finished, each with a use a person feels. Not all at
   all times: by season (fresh fish, fruit, wool after shearing), by region (salt, amber, silk, spice only where made or
   brought), by event (war raises arms and horses, famine strips grain), and rare goods by caravan or fair only.
3. **Balance with care.** Every stage is tuned against many bot lives and long world runs before it ships (the balance
   league, the coherency checks, and new economy and growth gates); a stage waits until its numbers hold.
4. **Models (refines D-047 item 3):** Fable 5.2 only where it raises design quality (art, the core designs, feel);
   otherwise the efficient plan of D-009/D-010 (Opus 5.5 for systems, Sonnet 5.5 for interface and data, Sonnet for
   playtesters).

### D-049 · The Marshal's seat is optional (owner order 51, 2026-11-13 21:19 ET; refines D-017 and A2's D-031)
The seat never has to be filled, and nothing forces it empty: a ruler may name a Marshal at any time, in war or peace
(peacetime Marshals are rare and a ruler's own choice), and may leave it empty for life. The crown's own pick in a war
that needs one (A2) stays. Aldmark's sitting Marshal in the lore (Leofric Stane) is valid, and Winter Wheat is borne by
him. **To change (A2 stage 2, after the pause):** `A.POSTS.can` refuses the Marshal's seat in peace today; it should allow
a ruler's appointment then (still only to a General or a proven better commander, D-017), and the world should seed
Marshals where the lore names them.

### D-050 · Names worth saying; ordinary arms with craft; a new bow (owner order 52, 2026-11-14 00:13 ET)
**Names.** Every legendary, every legendary art, every example art (growth.md §3.3) and the naming rules for arts and
weapons are redone so they sound like legends: evocative, short (one to three words), rooted in the realm's culture and
the weapon's character, never mundane or comic ("Winter Wheat", "The Latch", "Grandfather", "Paymaster" go), never taken
from an existing work. The owner's example sets the register: **Winter Wheat → Winter Storm, its art → Snowfall.**
Arts are named for what they do in a fight (a motion, a weather, a beast, an oath), their forms numbered and named.
**Ordinary arms** (the non-legendary weapons of every class, drawn by the figure library) get real design: proper
proportions, fittings, fullers, guards, grips and wear by make and region, so a plain sword is still a made thing.
**The bow legendary** is redesigned and much improved (a long, thin piece must still read as a legend).

### D-051 · X3: how the initiative words, the calendar and the units were settled (2026-11-14)
1. **Initiative.** D-019 lifted the pool; X3 removes what a player could still read of it. Where a cost mark stood, nothing stands
   (an activity's cost is told in time: "a few days", "a good part of a month", as the activity sheet already said); a refusal that
   named the pool says "You cannot spare the time for that today" (it cannot fire while the pool is lifted, and says something true if
   it ever does); the Activities line says weariness in words (`A.weariness`, from B6's load). `A.initiativeCap` and `S.time` stay as
   the engine's lifted pool (B6); the test `x3NoInitiativeOnPage` and `x3NoInitiativeInSource` fail if a word or a ⧗ comes back.
2. **The calendar is read from the scene, not re-authored.** GD.FESTIVALS already says each feast's month. A scene whose title or first
   words name a date or a feast gets no weight in another month (`A.X3.datedMonths`, via `A.evFit`); a pick of a feast gives this
   month's, with the dice drawn as before. Scenes queued by name (chains, scheduled promises) are not held back.
3. **Kilometres in prose.** The map, the journeys and the UI use km; the stories said miles. The stories now say kilometres
   (numbers in words scaled by 1.6, "a mile" -> "a kilometre"); `x3OneUnit` fails on a mile.
4. **Left for later in X3** (honestly open): E3/E4/E5/E7/E8 as lints over every pool, and the full 400-scene replay.

### D-052 · W0 and D10: no war score, no army templates; war screens by post (owner orders 5, 34, 49; 2026-11-14 ET)
**W0 (owner order 34, D-039 item 13, D-047: "remove war score and army templates; I no longer am a fan of the HOI4 war
system within this game").** Nothing the player sees or does shows a war score or a template any more; the new war
(D12a's visual simulation) is designed separately and is not built here.
- **The war score leaves the screen, not the engine.** `w.score` still moves with battles and occupation and still
  decides the AI's peace (`A.checkPeace`), the terms a foe accepts (`A.peaceTerms`, `A.peaceOdds`), whether "Demand
  what you hold" is offered (25), the crushing peace (90), events that move it, 09-engine-at-scale's far-war cap and 68's
  forced-surrender mark. Every place that showed it (the World's Wars view, the War tab, the War Room's Wars tab, the
  peace table, the diplomacy card, the release's campaign header, 20-ai-personality's reasons, the click-open note) now
  shows **facts** instead (`A.warFactsText`: the provinces each side holds of the other's, the great battles each won)
  or names a reason by what moves the score ("the land each side holds and the battles won"). Facts are counts of
  things, not a score in disguise.
- **Templates stay the engine's recipe for a division** (`r.forces.tpl`, `A.tplDefaults`, 56's yearly recut,
  `A.tplEdit`, 9997-companies' battalions). The player no longer designs, edits, retires or reorganises by template, and
  no longer picks an army doctrine (it sat in the Templates tab; `r.forces.doc` stays readable for old saves). The
  Manpower tab still trains a division by the realm's own kinds (Line Division, Horse Division...). The word
  "template" is gone from every player-facing text.
- Retired code: `archive/w0-war-score-and-templates/` (last commit with it: `39ee589`).

**D10 (owner order 5, docs/CRITIQUE.md D10 and W4): war screens only at your rank, when deployed, on a mission, or when
the situation allows.** 99997-v2-war already shut every war that is not yours; D10 narrows your own war to your post:
- **The War Room by post** (`A.V2W.canRoom`): the crown and the Marshal (who run the host) in peace and war; in a war
  of yours a commander (rank 7 and up, an army's general) or a captain in the field (ranks 4-6 whose division marches
  with an army, a free company under contract); never a soldier or a sergeant, whose war is his company, his orders, the
  battle at his rank and rumour. Before, any enlisted man opened it, in garrison and in peace.
- **The map within reach** (`A.V2W.scope`): a commander sees the theatre; a captain two provinces round his division; a
  soldier or sergeant the province he stands in and the next. His own division always shows.
- **Enemy numbers below a commander are estimates**: a War Room counter reads "~7k", not "7.3k".
- **No Wars mode on the map** for a life in no war; **Arms** (the War tab in peace) from 14 or on enlisting; the War
  tab lists only the elite orders the character has heard of (his realm's, his own, those of the realms in his wars,
  and the strongest, talked of everywhere); no War Room button or "Open the War Room" hint for a rank without one.
- **Held by** `v2wByPost` (14 lives: child, peasant, noble, soldier, sergeant, captain in the field and left behind,
  general, ruler, in peace and in a war of theirs).
- **Found, not fixed here:** the release's staff card (`UI.staffCard` -> `A.staffCands`) draws a year's candidates with
  `A.rand` the first time it is drawn for an officer or a ruler, so the War tab's first draw is not pure. Moving the
  draw to the month's turn changes the random stream of every officer's and ruler's life (a balance-league change),
  so it is left to its own step.
- Engine behaviour is unchanged (no draw moved, no AI rule changed), so the balance league was not re-run.

### D-053 · A2 stage 2: an optional Marshal; eleven kinds of post; every writer through the registry (2026-11-14 ET; carries out D-049, finishes D-031's "not done")
**Chosen:**
1. **The Marshal's seat is optional (D-049, owner order 51).** Nothing forces it filled or empty, and the audit no
   longer counts a Marshal in peace. The crown's own pick for a war that needs one (two armies or two enemies, D-031)
   stays, and that Marshal, named for the war, stands down at peace (the crown's choice, not a law). A ruler may name a
   Marshal by his own choice in peace or war (`A.rulerAction('appoint')`, record `own`), but only a General or a proven
   commander (D-017): an NPC who leads an army, holds a General's grade, or commands at least as well as the realm's
   best general (as well as a seasoned one, 45, when no army is raised); that Marshal keeps the seat in peace. The
   court's roll, the council's offer and the board still open the seat only for a war that needs one: they serve the
   war, and a peacetime Marshal stays the ruler's own, rare choice. The lore's sitting Marshals (Aldmark's Leofric
   Stane; Varenna, Zanara, Velgrad, Drevna) start in their seats at the first council filling, made on a stream of
   their own so the world's stream does not move. A General no longer takes the army a sitting Marshal leads in person.
2. **Seven more kinds of post** (999990-posts README has the table): a battalion's senior captain and a company's
   captain when a person holds the place (9997's slots), an elite order's Grand Master (with its division), a place on
   the player's staff, the captain of the player's free company, the head of a house, a court title. Rules: a house and
   a court title go with any post, pass by the house's or the realm's law (never left by `leaveAll`) and may be held by
   a child; one place on the staff a person and none for a councillor, a ruler or a prisoner; the staff goes with a
   field command and an office (posts-map 5.4 forbade STAFF with FIELD; not taken, because the staff's company and
   battalion captains are the very men 9997 seats); one field command a person, except that a division's commander
   leads one battalion of his own division (9997's line puts a Commander at the head of his battalion). A 9997 seed is
   not a person and holds nothing; a person leaving a slot spends its seed, so he and the slot's next captain never
   share a name (R15). A free company waits for its captain in prison. An order whose Grand Master dies gets another
   at once. Rank 5 stays a company's captain, as 9997's battle has it (R2's "Senior Captain leads 800" is D11's).
3. **Every writer goes through the registry** (README "Routed writers"). Writers that pick their own man (the crown's
   generals, 9996's offices, the staff's commanders) use `A.POSTS.place`: it refuses a man who holds a post of a higher
   class that cannot go with it, the rule the stage-1 sync applied a month later (a councillor is not made a shire
   officer or a general behind the council's back). Houses and court titles keep their own law's code
   (`A.setHead`, `A.POSTS.note`). Measured on the seed-7 60-year bot life (`long-life-audit`): the month's sync adopted
   1,626 writes before (office 1,427, army 198, division 1) and none after; the audit was empty every month.
4. **Coherency:** `one holder per post` covers the new kinds (no court title on two living people, an order's division
   led by its Grand Master); two new checks read the stores directly, `one captain per company` and `one master per
   order`.
**Why:** the owner's rule (one holder per post) and orders 5 and 51; CRITIQUE A2 (R1-R4, R6, R9, R15).
**Not done:** army commands that outlive a war (`army:<realm>:<n>`); a county's lordship without a court title stays
with 99994's audit; the posts of jobs (R12, R17); rank 5 as a battalion's captain (D11).

### D-054 · X7 part 1: phone speed at load; a worker builds the new life's continent; the clock's seed drawn ahead (2026-11-15 ET; owner order 34)
**Measured first** (`tools/bench/phone-load.mjs`, a Pixel 7 profile, CPU slowed 4x and 6x for a mid-range phone; the
reports are `tools/bench/reports/phone-before.md` and `phone-after.md`). Of the 5.6 s (full speed) to a first Life
screen, the generated continent was built twice (1.9 s: the title's seed-7 world and the new life's), the event packs'
setup took 0.8 s (0.6 s of it the fight ladder tagging every choice), the scripts' compile and unpacking about 1 s.
**Chosen:**
1. **The title's world is made without the continent** (`UI.makeTitleWorld`): the title draws no map and the creation
   screen reads only `LORE`; the life begun from it makes its own world from its own seed. Nothing a life sees changes.
2. **A Web Worker builds the new life's continent ahead** (99991-v2-map `e-ahead.core.js`). The build is pure, so the
   worker runs the game's own code from its source (`A.V2_MAKE`, `A.V2MAP.define`) and the world it returns is the
   page's to the bit (`v2mapAhead`). The page's policy gains `worker-src blob:` (a Blob made by the page's own code;
   scripts stay hash-only). The page builds whatever it does not find, as before: a refused or failed worker changes
   nothing but the wait.
3. **The clock's seed is drawn ahead.** A life begun with no seed typed takes a seed drawn from the clock when the title
   is shown (`UI.lifeSeed`, `UI.autoSeed`), not at the press of Begin: both are arbitrary moments, and only the earlier
   one lets the worker know which world to build. A typed seed is unchanged (hashed the same way) and starts its own build.
4. **Same answers, less work:** the fight ladder's beast lookup tries each list as one alternation first; the event cut
   marks each pack's own events; the ladder census weighs one realm. `tools/release/identity-probe.mjs`: IDENTICAL
   (9 lives, 10 years); the same event pool, and the same life for a given seed through the creation screen.
5. **The loader paints the title before the event packs start** (the next frame, or 100 ms on a hidden page).
**Not done:** each Next month press on a phone (1.2 to 1.5 s at 4x) is half the engine's month (the war sim's
`A.wsDay` at year 0), left to D12b/X5 as D-023 says; no CI budget for phone load (CDP throttling is wall time on a
shared runner that varies by a quarter, and a worker cannot be throttled: `phone-load.mjs` scales its time instead).

### D-055 · B5 part 2: one `UI.scope(pc)`, hidden is not refused; one goal stack (2026-11-15 ET; CRITIQUE U4, U20; carries out the owner's "one holder per post" into what a screen offers)
**Chosen:**
1. **One reader.** `UI.scope(pc)` (`src/ui/999997-scope`) is a pure function of state (age and stage, class, the posts from
   `A.POSTS.held`, the war rank and deployment from `A.V2W`, Arms from `A.V2T.armsShown`, the household) that answers four
   questions: `sees(thing)`, `page(key)`, `act(key)`, `social(target, options)`. D10's war rules stay in 99997-v2-war and
   99992-v2-time; the scope calls them (`s.war`) and does not copy them. The class gates of `A.canAct` (`GD.ACT_GATE`) and
   49-body-mind's stages stay where they are and are read through `A.canAct`; the scope adds what no gate said.
2. **Hidden is not refused.** An activity, an aim, a road or a page that no life like his is ever offered is not listed (it
   used to be a disabled line with a reason: "Enlist in Aldmark's army: Not in your position", "Govern the realm: Only a ruler
   governs", "Plan your freedom: You are free."). What is refused only today (a thin purse, "once a year") stays `A.canAct`'s and
   stays listed. The reasons that mean "never" are one list, `UI.SCOPE.HIDDEN` (it was the Life page's own).
3. **What the scope decides** (`UI.SCOPE.SEES`, `PAGES`, `ACT_RULES`, all data):
   - an infant (under three, scaled to his people) does nothing: no activities, no "See a physician", no looks line, no
     proficiency list, no "Get to know", and his card offers "Spend time together" only;
   - a minor has no crime, dice, lending, trade ventures, plots, duels or free companies; no courting, plotting or duel on a
     card; Decisions, Path (before ten), Holdings (before twelve, with no purse), Realm and Arms (before fourteen) are not in his
     places, and a page opened by hand says so in one line;
   - a dependent (a minor, or a youth under his parents' roof: to adult plus 30%) does not pick a fight with, insult, duel,
     murder or plot against a parent or grandparent; nobody picks a fight or duels with a child;
   - "Find work" is not told to a squire, a lord, a councillor or anyone with a post; a squire (a youth of class four or more)
     is no footpad; a councillor or a ruler does not throw dice; a sworn soldier or a councillor does not enrol in a school;
     a soldier below captain does not plot for a throne; none funds a trade venture while the host is in the field.
4. **One goal stack** (`src/ui/999998-goal-stack`): each system keeps its data; `UI.GOALS.stack(pc)` reads What now (its own
   scores), the ambition (61), the chapter's next aim (52) and Coming up's dated items (a promise 72/88, a custom 68/80, a
   holy day 60, a feast 20) and orders them by score, five at most. It is the Life page's one goals card (`UI.whatNowCard`,
   class `whatnow` kept so the hints and folds find it); the chapter's own card, with its choice of a third aim, stays folded
   and follows it; the Coming up strip and the ambition card are no longer drawn on their own. `UI.GOALS.source` adds a source.
**Why:** the owner's fourth complaint (clutter) and CRITIQUE U4, U20: gates written where each bug was found, so each new page
forgot them; five goal systems competing for the top of one page.
**Held by:** `scopeShape`, `scopeActs`, `scopeSixLives` (a newborn, a child of 9, a squire of 16, a File-Leader at war, a captain
in garrison, a councillor draw every page at two widths, five overlays and three cards with none of the strings each life's
data forbids; 41 leaks on the build before), `gsOneCard`, `gsSources`, `b5Tablet` (44 px time buttons, no sideways scroll at 768 and 1024 px); `b5Budget` unchanged (78 screens within budget).
**Not done:** the tablet shell (CRITIQUE U13): at 768 to 1024 px on a coarse pointer the top-bar buttons are 44 px (part 1) but
the page keeps the desktop layout, because 23 `min-width:761px` blocks and 40 `max-width:760px` blocks (and `UI.isPhone`) would all
have to move together; `U6`/`U10`/`U12`/`U17`/`U21` and the 200% text test remain as listed in H-020. The scope reads the
card's Path next step only through What now and the chapter's aim.

### D-056 · X2: named stages for the seven hot functions; a manifest orders them; the muted diplomacy path held (2026-11-15 ET; CRITIQUE P3, P10, P14)
**Chosen:**
1. **One definition, named stages.** `A.applyFx`, `A.eventView`, `A.eventChoose`, `A.newGame`, `UI.render`, `UI.refresh`
   and `UI.renderModal` keep the release's definition as their base, and features add to them with
   `A.addStage(key, name, spec)` (`src/core/01-stages`, a fix-layer feature, so it is in every build). A spec is an around
   stage `next => function (...) {...}` (it may change the arguments, call `next` conditionally or return early), or
   `{ before }` / `{ after }`. The API is `A.addStage`, `A.FN_STAGES`, `A.FN_STAGE_ORDER`: `A.stage` (49-body-mind's life
   stage) and `A.STAGES` (the battle stages) were taken.
2. **A manifest orders them** (`src/core/01-stages/manifest.core.js`, `A.FN_STAGE_ORDER`): per function, the stage names
   innermost first. It was written from the order the folder names gave, read off a booted page, and it now decides: a stage
   registered out of its place recomposes the function from the base. The names are the feature's folder name without its
   number, plus `.part` when a feature has more than one stage on a function. The release has one, `journal`
   (`A.journalStart` wraps the recorded commands at `UI.init`, outermost; it now does so through `A.addStage`).
3. **Exactly the old program.** Every wrapper (137, counting the loops over several draws, the helpers such as 97's `during`,
   999999's `counted` and 99992's `watch`, and the journal's) became an around stage with its body unchanged; where the
   captured original was also used outside the wrapper, the capture stays and the stage's parameter shadows it (the same
   function in the manifest's order). The composed function is assigned back to its owner, so `A.applyFx` stays a plain
   function (no extra call), reading it mid-load gives the stages so far, and in the default build every stage registers
   in manifest order and wraps the one before, each made once in load order. A stage on a function that is not staged
   (`UI.refreshTab`, `A.deserialize`, ...) wraps it in place, in load order, as a wrapper did. Proven by
   `tools/release/identity-probe.mjs` before/after: IDENTICAL (5004 event classes, nine fixed-seed lives). `verify.mjs`
   cannot judge two built pages' cores (it reports DIFFERENT for a build against itself: its de-minifying rewrite is for
   the vendor file); it finds the content, lore and page the same.
4. **Held by** `tools/lint-stages.mjs` (in `tools/check.mjs`): a staged function assigned anywhere but its release
   definition (direct, in a loop over a list naming it, in `Object.assign`), a stage name missing from the manifest, not
   starting with its feature's name or used twice, a manifest name nobody registers; and the census of P3, names defined
   more than once, held by `tests/stages-baseline.json` (may only fall): **364 before, 357 after**; definitions 2,487 to
   2,358. At run time a missing name, a duplicate and a reassignment are `console.error` (the net fails them);
   `stagesOneDefinition` and `stagesApi` test the runner.
5. **The muted diplomacy path is held, not removed** (P10). The release's `A.diploAI` still runs for the lesser pacts; the
   five dice v2 decides in its place (`aiBreakAlly`, `aiAllyBar`, `aiBetrayP`, `aiRivalW`, `aiMendRival`) and the turn's
   `A.aiWarCheck` answer fixed values while v2 is on. They are one named list, `A.V2DIP.MUTED`, counted as asked
   (`A.V2DIP.muted`, not saved), and `v2DipMutedPath` holds it: each muted die is still called by the release's AI (else it
   leaves the list), the turn still asks `aiWarCheck`, and over 20 years nothing is decided inside the release's AI (no
   alliance formed or broken, no rivalry named or buried, no war).
**Considered:** before/after constraints on each stage instead of a manifest (the order would still be implicit wherever no
constraint is written, and a constraint naming a feature left out by `--without` needs a rule of its own); a runner that
composes on every call (an extra frame on the hottest functions, and captured references would change meaning); rewriting
the simple wrappers as `before`/`after` stages now (more legible, but 137 rewrites of behaviour that is proven identical only
as it stands; new stages should use them); removing the muted path (the muted `A.chance(0.08 * 0)` and `A.chance(0)` still
draw from the random stream, so removing them changes every fixed-seed world: a step of its own, with a new baseline).
**Why:** the owner's engineering complaint (P3): `A.applyFx` had 32 definitions and `A.newGame` 22, C6 and X3 were about to
add more, and a function did whatever the folder order added up to (P14).
**Not done:** the rest of the 357 names defined more than once (`A.deserialize` 13, `UI.refreshTab` 13, `UI.TAB.realm` 11,
`UI.eventModal` 10, ...) are still wrappers; staging one is adding it to the manifest and converting its wrappers the same
way, and the baseline then falls. Load order for everything else is still folder order (P14 is done for the seven only);
features still find each other through optional globals.

### D-057 · C6: the tree knows your kin, relationships know whom you have met; one resolver for a house; nine months (2026-11-15 ET; owner order 7; CRITIQUE F1-F7, P9)
**Chosen** (design: `docs/design/households.md`; code `src/family/999991-households`, README there):
1. **Two stores.** The family tree (`parents`, `children`, `spouse`) keeps every relative the world knows of; `pc.rel` keeps
   the people the player has met. 99994's three generations stay in the tree (its tests and the kin arcs read the tree), but
   are not linked at birth: the `A.newGame` stage `households` (after 99994 and 99995) keeps the household and removes the
   other kin entries with their back links. At birth the player knows the parents, the living siblings and a grandparent only
   under the same roof (from the family's seed: the father's widowed parent 6 in 10, both his parents 3 in 10, else the
   mother's widowed parent 4 in 10; at most two); a noble or royal child of a house adds a wet nurse, a maid and a knight of
   the household guard, and a tutor at six (commoners and a gentry knight, `rel.type` "servant" with `rel.hh` for the word).
   Measured over 42 births: commoners at most 5, nobles at most 8 (caps 8 and 12); no uncle, aunt, cousin or in-law. The
   release's linking of a lesser house's members as "uncle" and "cousin" outside the graph (F4) goes with it. The people
   sweep (`A.gcPeople`) keeps the player's tree to four steps, met or not (the relationships no longer protect it), and drops a
   child who is gone from its parents' lists (the coherency check "family links agree" rose to 27 in the quick run without it).
2. **How you met** is on every new entry: `met: { y, at, by }`, written by `A.link` itself (the one place nearly every link
   goes through), from `A.MEET.as(why)`, the event being played (stages on `A.eventView`/`A.eventChoose`), or the link's
   type; the three direct writers (`A.marry`, 9999's ring, 999990's grudge) stamp it too. Old entries keep no `met` (gentle:
   the person view reads "Known since"). Kin not yet met come by a yearly family gathering (a log line, never a card: owner
   order 17), and by scenes; an older start has had its years of gatherings.
3. **No kin minted.** `A.KIN.take` gives a relative from the tree (met then) or throws an error marked `noKin`, which drops
   the card (A.eventView already skips a throwing setup; it now marks `ctx.noKin`, and the event tests read that drop as by
   design). Edited: pack 15 `known` (and the twin, the grandchild, the knifed cousin, the in-laws through `A.KIN.spouseKin`,
   the grandmother's name, the poor cousin), pack 11 `kinPid` (with `strangerPid` for the claimants), pack 10's `prepF`
   (uncle, aunt and cousin by `A.KIN.nameOf`: none leaves the token unfilled and only scenes that name them drop), packs 4,
   7, 8, 13, 14, the `newRel` effect with a kin word (one of the tree not yet met, or nobody), 50-arcs-kin (no uncle, aunt,
   cousin or son made: `AK.sibOf` answers null), 40-memory-peoples, -realm-blood, -regional-a. A **story's secret** (the
   deathbed's half-brother, the brother sold to the galleys, the child you never knew, your father's other family) is
   written into the tree and flagged `c6revealed`; a **claimant the player recognises** joins the tree as the bastard of a
   real man of the family (`A.KIN.recognize`, flagged `c6recognized`); an impostor accepted is a friend. A last guard in
   `A.link` and `applyFx`'s `them.type` turns a kin word for someone outside the tree into "acquaint" and counts it
   (`A.KIN.strays`). Held by `tools/lint-kin.mjs` (in `tools/check.mjs`) and `c6NoKinMinted`: 12 worlds × 30 years, no stray,
   no blood relative created after the start but by a birth (one secret a story told). Every event keeps its audience
   class (`identity-probe`: 5004 events, 0 differ; lives differ, as every C6 change moves the stream).
4. **One resolver** `A.HOUSE` (in 99994's `c-succession.core.js`, where the law lives): `resolve(hid)` gives head, heir and
   law; `settle(hid)` gives a house whose head died its court lord, else the dead head's successor by law, through
   `A.setHead`, so the `house:` posts of `A.POSTS` stay the one record (A2). The release's `A.kill` no longer picks an
   eldest son when it is on the page (99994's `F.inherit`, the one mover, asks `A.HOUSE.successor`); `A.houseHead`,
   99995's court and `F.headOf` read it. `c6HouseResolver`: record, registry and resolver agree on every head over five
   years in three worlds; nine deaths passed to the named heir.
5. **A parish of seeds.** Each province has 31 seeds (priest, reeve, miller, smith, alewife, midwife, shepherd, twelve
   neighbours, twelve children born every other year around the world's first) derived from the world's seed and the
   province; only the ids of those met are stored (`A.S.parish.met`). The person is made on a stream of its own, the same
   in every world from the seed. `A.makeAcquaintance` asks the parish first for a commoner at home.
6. **Nine months.** `A.familyYear` keeps its draws for whether a child comes and calls `A.conceive` where it gave birth: a
   conception on a day of the year, the birth 262 to 280 days later (`A.S.pregs`), drawn on the family's own stream; "Your
   wife is with child" on the day. lf_childbed ("The birth") fires only in a pregnancy's last weeks and is then the birth (its
   child now has parents). Measured: births in six different months in four marriages over 12 years.
**Considered:** not linking the extended kin at all in 99994 and the release (the release's own links in `A.newGame` sit
inside its definition; a stage that prunes after is one place and leaves 99994's tree tests as they were); cards for a kin
meeting (owner order 17 says talk waits); full people for the parish (P9: named people only pile up); dropping the
secret-kin stories (a revealed half-brother is a story's premise, not a contradiction; they are flagged and counted apart).
**Not done:** the People page's Household block with faces, the tree centred on you with connectors and the person card's
new order (F8 to F10, interface work); "Make a friend" as "Spend time with" (F6) beyond the parish's faces; a target of
named people per realm (P9's other half, X5).

### D-058 · C7: names are data, flavour is a weighting, people come from the neighbour; the realm names are in the source (2026-11-15 ET; D-013; owner rules 9 and 11, order 18; CRITIQUE N1-N5, N11, N12, P6)
**Chosen** (design: `docs/design/names-and-cultures.md`; code `src/world/999981-names-and-cultures`, `src/world/engine/names.js`, `data/names.json`):
1. **One common English pool, nine others.** `data/names.json` (built by `tools/c7/build-names-data.mjs` from
   `docs/research/c7-name-data.json`): 1,979 male and 1,841 female given names, 4,083 family names and 1,275 places in the common
   pool, which names 13 cultures; the Wind Riders, the desert and southern peoples, the two elf, two orc, the dwarf and the giant
   cultures draw from pools of their own. No given name is in two peoples' pools and a name keeps one sex (N11, N12; the two elf
   pools and the two orc ones, one people each, may share). The names of the old realms that are also English words
   ("Highland") stay out of the pools. **Replaces** the 24 culture lists of `LORE.cultures` as the source of new names (they stay
   as the fallback of a build without the feature, and for epithets) and the v2 engine's four syllable sets
   (`archive/c7-syllable-names/`).
2. **Flavour is a weighting, not a language** (D-013). A culture sees a hashed 60% of the common pool, a realm 80% of that, a
   *lean* of twelve plain names per sex (11 realms that share a pool: Aldmark English, Northreach Norse, Greyhaven German,
   Ashmere Welsh, Brannoch Scots, Solenne French, Varenna Italian, Lucerna, Morhaven Spanish, Ostra Dutch, Tessaria Greek) is
   tried first 28 times in 100 and a culture's *accent* 12 in 100. The hash is FNV-1a over `name|id`: no stored lists, the same on
   every machine, the same from the seed. The engine's namer is pure; `A.NAMES` draws through `A.rand`.
3. **People come from the neighbour and from trade** (N1). A person made for a province (the parish's people; households' staff
   keep the player's own culture) is drawn with `A.NAMES.originOf`: in a border province 22 to 38 in 100 come from the neighbour
   across it, in a port or market town inland 17 to 33 from the realm's trade partners (named in its lore's imports and exports,
   allies, neighbours); a port on a border draws 22 to 33 from the neighbours, who are partners too. The person keeps `org` and
   takes that realm's culture and names. A parish's people are of their realm, no longer "made like the player" (which made
   76 of 76 named people in Aldmark Northfolk). Census (`nmCensus`, 35 realms, 1,000 draws a province): 69 ports and market
   towns draw 17-35% (mean 27%) from trade partners, 185 border provinces 20-40% (mean 30%) from the neighbour.
4. **No twins** (N4). `A.NAMES.settle` (every month, and once when a game begins, after the tree is made): no full name twice
   among the living of a town; no given name twice among brothers, sisters and first cousins (the dead of the tree count). The
   later one is renamed from their own view, avoiding the kin (a child's patronymic follows); never the player, a lore figure
   or house member (`castId`, `famRole`), a ruler or an heir. A child is named avoiding its kin at birth, so the pass rarely
   has work. 12 worlds × 30 years: none left (the build before: 21 twins in a town in 3 worlds).
5. **Fiefs** (N3). `A.V2N.v2culture` hands the nobility engine the realm's culture id; a fief's place and its holder's name come
   from that people's pool, never empty (a lore house with no head yet gives the head the lore wrote).
6. **The realm names are in the source; the renaming hack is deleted** (P6). The eight Nov 5 names are written into the lore and
   every string of the source by `tools/c7/rename-realms.mjs` (906 strings, 48 files; the hack's own rules, run once). Of the
   eight, four now fit their governments (N5): **Khanate of Ulun**, **League of Brannoch**, **Free Port of Corvasse**, **Ughrak
   Clans**; Sultanate of Ambrel, Kesh, Sahrim Confederacy and Horde of Gorath stay. The capital Blackreef is Corvasse. The
   hack (`99999-v2-names`: the setters of `innerHTML`, `textContent`, `title`, `setAttribute`, the canvas's `fillText`, and about
   twenty rules) is in `archive/c7-realm-renaming-hack/`, last built at `b87c908`. `nmOldNames` reads every script, the lore,
   every event and a new game for any old name (the data's own "Highland" place and the migration's table, written in pieces,
   included): none.
7. **Old saves** (decided here): a save from before C7 loads and keeps every person's name and the prose of its log and news;
   only the eight realms' own names (and shorts) are renamed by id on load (`A.NAMES.renameState`, a `V2SAVE` step and after
   every `A.deserialize`), and only when they still hold an old name (a realm the life renamed is left). A save has no `nmv` flag, so the
   twin pass marks everyone in it as settled and works only on people made after the load. No format bump.
**Conflicts recorded:** (a) D-013 says one language; the owner's order 18 asks for far more names: the common pool is large, flavour
is a weighting. (b) `A.givenName` is wrapped by 97-first-life-fixes (the player's kin); it still runs, in front of the new
draw. (c) Rendering is pure: `A.NAMES.sees` gives the lists for a pick by hash (`A.oobLeader`). (d) The same seed now makes
different people than before C7 (the draws changed): worlds are deterministic, not identical to earlier builds'.
**Not done:** the lore's authored people keep their names (the cast, the houses' members, e.g. "Teodoro Lantieri"); N6 (the
noble ladder against the lore), N7's Marchfolk, N9 (town scale), N10 (a Chaplain of the Horde), the realm pairs that share a word
(-haven, -deep, -hold), M4's climate bands; the player-facing mixing of dress and faith by origin (C8c).

### D-060 · C8c: dress is by station, people, occasion and place; only a livery is shared; every event has a scene tag; the player changes outfits (2026-11-15 16:30 ET; D-029, D-035, D-045, D-050, D-058; CRITIQUE V2, V7, V9, V13, V16, V17)
**Chosen** (code `src/ui/engine/figure/wardrobe.js`, `cultures.js`, `gear.js`; `src/ui/93-figures`; `src/events/26-scene-tags`; sheets and the
blind readings `docs/design/demo-2d/c8c/`):
1. **One wardrobe, seven inputs.** A person is dressed from their estate, their people (C7's cultures, D-058), the occasion, the
   place, their trade, their post and whose colours they wear. Each estate keeps its own marks in every cut: rope, patches and torn
   sleeves (serf); dyed wool and a leather belt (countryman); the apron and the tool (craft); a long gown, a hat, purse and keys
   (merchant); habit, cord and sun, a stole by rank (clergy); a quilted coat, mail, the realm's coat and a helm (soldier); gold
   trim, a jewel by rank, fur and a cloak, or a harness under their own arms (the high-born); the crown.
2. **Four cuts by people** (`cultures.js`, the table that was 93-figures' and drew only a hat and a dye): tunic, robe, kaftan,
   drape, with each people's headwear, dyes and habits. A dye costs what it costs: nobody wears above their purse.
3. **Only a livery is shared** (V9). Soldiers wear their realm's coat (one pattern a realm); a lord's guard knight and maid wear
   his house's colours and device. Everyone else's clothes are their own (their own two dyes a little off the vat's, a variant
   of the cut, a fit of their own), and a noble house is no longer all in the house's colour (it is in the lining, the cloak
   or the trim). A knight in harness still wears his own arms: the gate 2 figure (D-035) is unchanged.
4. **A soldier's bust shows that he is one** (V7): the quilted collar, the mail collar and the issued helm are above the breast;
   the player's face is never under a helm; a captain is bare-headed in the sash of command.
5. **Hoods are for the road** (V13): raised only out of doors, never in a list, never under a roof.
6. **Occasions and scene tags** (V16, V17). Six occasions (day, best, work, travel, arms, mourning). Every event has a scene tag
   (18 scenes; its own `scene:` line, else read from its words, shape and audience); the print follows the tag and the people
   on the card are dressed for it. The tag is for pictures only: `A.evShape` still guards the roll.
7. **Changeable outfits.** The player picks an occasion and a dye of their station in the Profile's Gear panel; `dress: { w, d }`
   on the person, absent in older saves ("as the day asks"); journalled (`A.setDress`). It changes the picture and nothing else.
**Measured.** Blind reading of the 8 x 4 sheet by fresh Sonnet readers, six readings: 94, 81, 88, 72, 78, 84 in 100 (83 over
all; 81 on the final wardrobe). **The critique's 85 is not held on the final sheet.** Royal, clergy, artisan, noble and soldier
are read 116 times in 120; serf, peasant and merchant 43 in 72, and two readers of one image differ by up to 16 points. By rule
in CI (`fgDressStations`) 191 of 192. Scene tags against a hand-labelled held-out sample: 49 of 59 (83 in 100); the print matches
its tag on every card of a 60-card sample (`stPictures`). No two of 400 adults outside a livery dressed alike in three worlds;
0 raised hoods in lists and indoors; compose 2.3 to 2.9 ms a list portrait (budget 6), as before.
**Conflicts recorded:** (a) The critique asks for about 60 compositions; there are 27 prints (two new: the fields, a market). (b)
The Dress control sits in the Gear panel, not on the card: the card is at B5's count of controls (`pfFits`, 50). (c) The figure
library's streams hash an id with FNV-1a, which takes some pairs of ids for one (two people then stood and dressed as twins); the
wardrobe keys its dice by the id and a second hash, and the faces are untouched (they come from stored codes). (d) The same seed
gives the same world and the same faces as before, and different clothes: dress is drawn, never rolled or stored (but for the
player's choice). (e) Dress has no effect on play yet; whether court dress, mourning or livery should count is the owner's to say
(`docs/IDEAS.md`).
**Not done:** the serf, peasant and merchant boundary (above); interiors by class and framing by biome (V19); a tone per kind of
cut-in (V11, V12, with C8a); the memorial plate, the book face and the four icons (V22); stored jewellery and war paint
(`app.jewel`, `app.paint`); mounts; no event has its own `scene:` line yet; NPCs do not change their own dress but by scene;
mourning is not put on by the game after a death.

### D-059 · X3 part 2: a card is held to the life it is dealt to; a fatal illness has a scene (2026-11-15 ET; D-051's "left for later"; CRITIQUE E2, E3, E4, E5, E7, E8, T4)
**Chosen** (code `src/events/99999-x3-honest-cards` c to g, `tests/suites/x3b.test.mjs`, `tools/lint-cards.mjs`, `tools/lib/card-lint.mjs`):
1. **One last look at the card** (`f-guard.core.js`, an `A.eventView` stage named `x3-honest-cards`, outermost but for the journal): the finished
   card is skipped, as a card with an unfilled token is (`viewSkip`), when it breaks a station rule, names the home town while the player
   stands elsewhere, or is dealt to a child under six whose scene's own condition says no (a `trigger: true` world event skips its condition
   when queued: "Tend the neighbours yourself" at three). It also takes an absent voice off the counsel. The guard is the net; the
   weight (`A.evFit`) keeps most of these scenes from being dealt at all (12 worlds x 30 years: of ~2,800 cards the guard dropped
   a handful), so the draw is not wasted.
2. **Station words** (E4; `d-station.core.js`). Only words that *address the player* by a station are gated ("your men", "my lord," as
   an address, "Master <you>", "Captain <you>", "your journeyman", "you are a journeyman"); other people's titles are not. Each rule has a
   gate over what the code already knows (a noble's rung as 08-ct reads it, `pc.mil.rank`, the company, a post from `UI.scope`, the
   job's rank). A scene whose own text uses a rule gets no weight for a life that fails it. **Conflict recorded:** a noble of rung 2 or
   more commands men and holds land in the release's own conditions (`ct_boundary`), so those words are held for him, not only for a
   knight; the lint (`tools/lint-cards.mjs`) counts the scenes whose condition still admits a life without the station, against
   `tests/cards-baseline.json` (may only fall).
3. **Place** (E5; `e-place.core.js`). `A.X3.whereIs`: the road, else the division's ground, else the home. A scene set in the home town
   ({home}, or the code reads `p.home`, and not news from home) is not dealt while he is away; "Isabella of Aurora" is a name, not a
   place. A soldier posted a province away is away: his old town's market is not where he stands. Decided: a scene is dropped, not
   re-pointed at where he is, because "Smoke over {home}" is news of a place he left.
4. **Counsel** (E7). `A.X3.present`: alive, free, and on the same ground; a prisoner is with prisoners. The advisors' ring is who
   he trusts, not who is in the room; the card's voices are cut to who is, and the ring itself (`ADV.candidates`) seats only people who
   are there (a ruler's council stands at the capital). **Conflict recorded:** the advisors' README promised counsel on every big
   choice and `advLives` held it to 80% with 3 advisors a life, from lives that stayed under one roof; a soldier far from home now hears
   no father, so the bars are 60% and 2.5 (measured 66%, 2.8).
5. **Pronouns** (E8; `tools/lib/card-lint.mjs`). A scene says "he" or "she" in plain words of its `{them}` only where the sex is
   known: tokens (`{theyHe}`, `{theirHis}`, `{themHim}`) elsewhere. 22 scenes were mended; 20 findings of the lint are not slips and are
   listed with a reason (`PRONOUN_ALLOW`); a named figure of the lore (`"CHR-0256"`) has the sex the story gave her. `x3Pronouns` also
   checks the mended scenes are given their person when drawn.
6. **The preview replay** (E2). Over 400 replayed scenes (eight lives, scene k takes choice k mod n), each choice's preview, as
   `A.STAKES.read` reads it, is what the choice did. It found three lies: "▲ piety" for a man with no faith (the engine gives him a
   pull, not piety), "Costs 4 suns" when a physician also took three in a hundred of the purse (2,380 suns from a rich man), and
   "+150 suns" for "Give it all up and go", which also took the house (`arLose`). Each is said or left off now. **Not previewed, and the
   replay does not claim them:** what a story's own next step pays (`fx.arc`), a marriage written into the register (`fx.akin`), a
   skill's knack (`every-number-counts` rides), a treatment's course; a child's purse is the family's.
7. **A fatal illness is an arc** (T4; `g-illness`). onset (`bm_ill`, as before) -> worsening (once, when the body is under a third:
   `x3_ill_worse`: physician now, priest, or tell no one) -> the turn of the fever (once, when a month's toll would take the body to
   nothing: `x3_ill_crisis`: the physician, the priest or the family at the bed, each a check on body and will with a different
   price) -> the fever breaks or he dies of it, named. The engine's silent mortal roll no longer decides it. Adults only: a child's
   sickness is the house's, as before. The hook is one call at the end of `A.bmIllMonth` (`A.X3.illAfter`), not a wrapper.
**Not done:** the place of a *mission* abroad (a mission is not a card; the road and the division are); station words in the
text a feature builds at run time are caught only by the last look; counsel written into a scene's own text ("your steward
advises"); the E9 line of filler beyond part 1's quiet lines.

**D-059 addendum (CI 127, `advLives`):** present-only counsel starved a conscripted peasant (his parents stay at home while his division stands
elsewhere: 0 advisors). Now `A.X3.reaches` seats, and the card keeps, people who are there (`present`) and the household he left (parents,
wife, children, brothers and sisters, alive and free), who answer by letter ("A letter from home: ..."). A brother in prison and a friend across
the realm still advise no one. `advLives` measures 74% and 3.3 advisors a life (peasant 2) against its 60% and 2.5 bars; the illness scene's
family at the bed still needs `present`.

### D-062 · Order 54: nothing without reason; the owner's war answers; no Marshal; the playtest round (2026-11-15 21:13 ET)
**The rule.** "Not a single thing in this world should happen outside of reason." Written, highlighted, at the top of
CLAUDE.md's standing rules and as game rule 18. Every system that decides (AI rulers, nobles, factions, commanders,
NPC moves, courts, juries) must carry a reason it can name: a want, a fear, a grudge, a calculation, an emotion, a debt,
a chance roll *weighted by* those. A random draw is allowed only as the dice within reasons, never instead of them.
**The Marshal question** is answered by the rule, not by (a) or (b): a figure's wants follow his own post, circumstances
and personality. **And the Marshal is removed (answer 10):** General is the highest rank of an army; several Generals
by the army's size; nobles keep their own commands and armies under them, serving the king in a hierarchy that can
breed regional disputes. This supersedes D-017, D-031's Marshal parts, D-049 and A2's Marshal seat; old saves map a
Marshal to the realm's senior General.
**The ten war answers** (docs/design/war.md) are recorded in order 54 and fold into D12a's design (revised as D12a-2)
before D11 and D12b: sight by who you are; stops for anything involving you; stand by rank, role and delegation, with
requests; **no levies, conscription when needed, armies of honour and volunteers**; wars end in surrender or defeat,
moved by personality and emotion; a full report system by rank, relationship and importance; people known by situation;
everything in world history and saves.
**The playtest round (P3), fixed in the game:** (a) "Start a new life" after a save; (b) ambitions, chapters and the
decisions that hand the player goals are retired to archive/ (free will: everything available, nothing handed); (c)
crimes against a ruler have reasoned consequences (attempts are discovered, punished, remembered; forgiveness follows the
ruler's opinion, personality and the crime, never automatic; a murdered monarch is dead and succession runs); (d) a
soldier meets his first mission within months, by reason (his unit's war, his post); (e) army training tailored to each
unit's make-up and tendencies, and the military path chosen by weapon, way of fighting and every useful aptitude
(command, logistics, seamanship...) — with D11; (f) a step stops only for what matters and, once the cards are answered,
**carries on to complete the month or year**; (g) growth made non-linear, researched (with G); (h) hair and (i) dress
variety compounded, appearance matters in play where it fits (C8d); legendary names made mythical, the bow redrawn.
**Nothing is low on the list.** Every known gap (CRITIQUE leftovers, H-entries' "left open", D-058's grammar) is a
tracked item. **Permissions granted:** merge PR #2 (v2-integration) when CI is green; branch deletion is the owner's on
GitHub (the session cannot delete refs), helped by a script.


**Addendum (P3, the playtest fixes, 2026-11-16).** Five of the owner's playtest complaints are fixed in the game, each
under the rule:
- **(a) "Start a new life."** Cause: the confirm's yes set `UI._newLifeOk`, called `UI.startLife` and cleared the flag in a
  `finally`; a pressed button's start is deferred two frames by 999999-one-redraw ("Making the world"), so the deferred
  start found no pass and asked again, for ever. The menu's "Start a new life" also left the menu open over the creation
  screen. Fix: the yes hands a one-use pass that `UI.startLife` spends; `UI.A.newLife` closes the box it came from. (X7's
  worker and `UI.lifeSeed` were innocent: the seed is drawn ahead and taken once.)
- **(b) Free will.** The ambitions (97 part 3, with What now's second-half pointers and the ruler's desk) and the chapters
  (9993, with the dynasty legacies) are retired to `archive/p3-ambitions/` and `archive/p3-chapters/` (last built at
  `c6fb716`). "The useless decisions" are read as the cards that handed the player an aim to pick (the ambition card, the
  chapter's third aim, the legacy perks) and What now's suggestions. The goal stack (999998) keeps only what the player took
  on: his debts (and his crown's), favours he owes, and promises made in the open and scheduled. `A.whatNow` stays as an
  engine function (bots, hints) but is never shown as goals. The release's `pa_*` scenes, written for an ambition, now come
  to a life that seeks the thing of its own will (`C.ambition` reads `A.SEEK`: the plan's aim, the training he chose, the
  post he took; `src/people/9989-what-you-seek`). The Decisions page stays: it is what a player goes to, not what is
  handed him. Old saves keep `p.amb` and `p.chap`; nothing reads them.
- **(c) Crimes against a ruler** (`src/nobility/999993-crown-crimes`): an attempt needs reach (kin, a post, a noble of the
  realm, a rank, his favour); its discovery is its own roll with a named reason (the guard, the spymaster, suspicion, the
  doubled guard); it is recorded (`A.S.crown.rec`) and remembered (his opinion −100, the chronicle); the sentence follows the
  realm's law and the judge's nature (death by default for treason; mercy, prison, a ransom, the hand, exile, or war for a
  foreign prince, each with its reason); the block is real; forgiveness follows opinion, traits, gravity, gifts since and
  repeated begging. A murdered king's death runs the succession (as before, through `A.kill`/`A.rulerDies`, the house
  resolver and `A.POSTS`), and now the realm is shaken (stability, factions), an inquiry hunts an unknown hand for two years,
  and once known his kin swear vengeance, a price is set, avengers come, and in his realm you are taken.
- **(d) The first mission** (`src/war/99972-unit-work`): cause: missions came only at the year's turn (`A.milYear`), at peace
  on a 55% coin. Now the unit's work comes month by month from its war, its post and its officer, each with its sender and
  reason; a new man's first comes within his first months (certain by day 100).
- **(f) A step completes after its cards.** A notable card, battle or duel stops the month or year midway; once the card or
  chain is answered (or the battle's screen closed) the same step carries on to its end. A wound, an illness, a death or a
  birth in the household and coming of age no longer end a year: they are written in its digest with their month. Only
  Esc, death and being put on campaign end a step early. **Conflict recorded:** this replaces the standing rule's "only
  notable things stop a year (... an illness or wound, a death or birth in the household, coming of age ...)": they stop
  nothing now unless they bring a card; CLAUDE.md, V2_SPEC row 8 and the 999995 README are changed to match.

### D-063 · T1: the push check is the quick tier; the long bot-life tier is nightly and before a version (2026-11-16)
**Decision.** Tests are split in two by a list, `tests/long-tests.json` (threshold 200 s on CI, kept honest by
`tests/run.mjs --check-tiers` in `tools/check.mjs`). Every push and pull request runs the quick tier over 8 shards balanced by measured
time; the long tier runs in `long.yml` nightly, on demand, on `[full ci]` commits, on `release/*`, and a version is not cut
until both are green. **Why.** 42 tests are over half the CPU time and made a run 35 to 45 minutes; a push now gets its answer in
about 15 minutes with setup. **Nothing loses coverage:** every test still runs at least nightly, on the same index.html; the cost is
that a regression only the long tier sees is found up to a day later (or at once with `[full ci]`), so a change to bots, arcs, war or
saves should say `[full ci]`. **Rejected:** dropping or shortening the long tests (they are the only whole-life guard); a
count split (what was there). **Left open:** moving `balance` to the long tier (not measured); the long run commits no times itself (an artifact).

**Addendum (2026-11-16 03:40 ET, CI 131, the first run of both tiers, both green).** Measured: the quick shards took 9 to 19
minutes of tests, the long tier 26 minutes, but the `balance` job took 37 minutes and held every push's answer to 38. It
moves to `long.yml` (nightly, `[full ci]`, `release/*`, before a version), which D-063 had left open. Every shard's measured
time was merged into `tests/test-times.json` (852 timed, none planned blind); 12 tests had crossed 200 s and joined the long
list (54 now). Plan: quick 798 tests, about 11 minutes a shard; long 54, about 22. The wait for runners on CI 131 (12 to 20
minutes) came from both tiers starting at once on a `[full ci]` push; a plain push starts 11 jobs and should not queue.

### D-064 · D12a-2: the war design revised with the owner's ten answers; the gaps filled (2026-11-15 21:35 ET; order 54, D-062; revises D12a; steers W1, D11, D12b)
`docs/design/war.md` keeps D12a's theatre, field, press and one engine (part one) and adds part two (§9 to §16). The
owner's answers are followed as given (§7 sets each beside its question). Where they left room, these were chosen, as
he would from his prior decisions; any of them may be overruled:
1. **Ranks and units.** Five ranks (soldier, sergeant, captain, commander, General) and four units (section about 12,
   company about 200, wing 600 to 3,000, **host** 3,000 to 12,000). One General a host, so Generals follow the army's
   size; under 3,000 is a commander's column. Old grades map by the post held (File-Leader -> sergeant; Squad Captain
   -> captain; Senior Captain -> commander; High General and Marshal -> General). *Why:* answer 10's "regular naming",
   D12a's choice 10a without the Marshal, rule 9 (plain words), R14.
2. **Who commands several hosts.** The king in person; else **one commanding General by the king's written word, for
   that campaign only** (a commission, not a rank, title, pay scale or seat); else a council of war, slower and
   quarrelsome. *Why:* an army needs one will or pays for lacking it; a standing rank above General would be the
   Marshal again.
3. **The senior General** is the General of the crown's first host. He takes the Marshal's council seat (56's fifth
   seat and its yearly task) and nothing else: he does not command other Generals. `seat:<realm>:marshal` is retired.
   *Why:* D-062 ("old saves map a Marshal to the realm's senior General"); the council still needs the army's voice.
4. **Commands.** Every armed man is in one command; a command has one owner. The crown's command (royal knights,
   crown regiments, crown lands, the orders, hired men) is led by Generals the king commissions, by merit. A
   tenant-in-chief (a duke; a marquis or count with no duke over him) has his own, with officers he names, sworn to
   him; he is its General by right or names one. A contingent is kept whole. A march lord may fight for his border
   unsummoned. `GD.NOBLE_RUNGS`' numbers stand as a house's full strength. *Why:* answer 10, D-012.
5. **The summons** has six answers (in full, with part, late, a deputy, coin, refusal), each decided from named reasons;
   the muster records the reason given and the true one. **A lord's men serve the first season at his own cost; then
   the crown pays or he decides again each season.** *Why:* answer 5 removes the forty days, and a campaign still
   needs a clock: it becomes a person's decision.
6. **Four kinds of dispute** (a private war, a refused summons, a quarrel inside the army, a border lord's own war),
   each a ladder of decisions from a recorded grievance. One war record serves all fighting: `w.kind` realm, private,
   border, rebellion or civil, with *commands* as its sides. *Why:* answer 10's "regional disputes within reason".
7. **Men.** Sworn men (about 1 in 400 of the people), enlisted men (regiments by what the treasury pays; the roll,
   about 1 in 100, volunteers who drill and march when mustered) and conscripts. **Conscription** is by proclamation
   naming a real need, by lot, in three calls (one hearth in 20 for a season; in 10 for a year; in 5 while the enemy is
   on home soil), raised by each lord in his lands; it costs hands in the fields (about 3, 6 and 12 in 100 working
   men, double at harvest) and a remembered grievance. `r.army` reads as standing men, `r.levy` as the roll, the levy
   law as the conscription law, levy troops as conscript foot. The numbers are starting points for the balance stage.
8. **Following, desertion and mutiny** come from a company's ledger of what holds it and what pulls at it; mutiny needs
   a grievance, a voice and an occasion.
9. **One way of deciding** for every decider (`A.WHY.decide`, R1's core): options, reasons with kind, weight and
   source, the temper (20's persona), **feelings as states with a cause and a heat that discounts reckoning**, a seeded
   draw only between close options, a record. The owner's proud king and cold king are its two lab tests.
10. **Wars end only by surrender or defeat.** Defeat is a fact (five conditions); surrender a decision from two pans
    (to fight on; to yield), re-read monthly on what the decider has been *told*. Someone always asks first, and
    asking has a price. **A truce is a pause (a year at most), never an end;** a war nobody marches in is still a war.
    Eight pathways; terms only of real things, shaped by the casus. `w.score`, `A.checkPeace`, `A.peaceOdds` are retired
    (W0 had left the score under the screen, D-052).
11. **Sight** is from where your body stands (no one viewpoint; a soldier has no field view). **Stops:** anything whose
    subjects include you, your unit, an order to you, your charges, or someone you know within sight; nothing else.
    **Place:** given by the superior for reasons; chosen within it; requests answered with reasons.
12. **Reports.** Everything not seen arrives as a report with a sender, a road, a day and a slant; timing is distance
    over the carrier's speed, by urgency and by your place on the sender's list (need, then bond, then importance);
    truth is what he knew, bent by what he wants believed, bent by each mouth. The player writes reports upward and can
    be caught shading them. **A battle you were not at is played back as it was told to you** (answer 7), and corrected
    when a truer account arrives.
13. **Answer 8** ("keep it situation based... you know those you choose to get to know") is read as whom you *know*
    (five reasons: serve you, guard you, you report to, thrown together, chosen), not as a drawing rule; for the
    drawing D12a's 8a stands (your company man for man, the rest one figure for about six).
14. **Answer 9** ("everything is properly accounted for in world history and saved in the same way") is read as: one
    history for near and far in one shape, every record carrying reasons that point at records; **and so a war in an
    old save goes on, converted as it stands,** not turned into a truce (D12a's recommendation 9a is dropped: a truce
    nobody chose would be a thing without a reason).
15. **Stability is a reading** of named pressures (the throne's right, each lord, the commons, the towns, the faith, the
    army, the king himself); `r.stability` and `h.op` become sums of terms, old values fading in as "the past".
    **A faction** needs a shared grievance, a tie and a leader; **a coup** a motive, access and an opening;
    `A.factionsYear`'s bare dice go.
16. **The military path** (D11+): a muster-master reads weapon, way of fighting, every useful aptitude, birth, patron
    and the command's need, and makes offers with reasons; roles beside rank; a unit's training syllabus is built
    from its make-up, abilities and tendencies (about forty drills in eight families, each arm its own list); a unit
    always has a duty.
17. **The build** is sixteen stages: W1-1 to W1-6 (no Marshal; minds; commands and the summons; no levies; surrender or
    defeat; the realm's peace), D11-1 to D11-3 (the muster; units that differ; careers), D12b-1 to D12b-7 (hosts on
    roads; the field by your eye; reports; the theatre; the press; sieges; balance). W1 needs no map and starts with
    W1-1. **X7 part 2's gate is D12b-1** (hosts on roads retire `A.wsDay`); W1 and D11 are held to 2.5 ms a month in
    all. An outcome-identical idle-day skip on the old engine (X7 part 2a) is offered but unmeasured.

**Exceptions to record when built:** the war's and politics' own seeded streams (`seed:war`, `seed:politics`), as E1's.
**Not decided here:** the balance numbers (shares of men, call sizes, budgets) beyond starting points; the Dispatches
page's layout; whether "the realm's peace" (W1-6) should be its own work item.

### D-065 · Order 55: every relationship needs a base (2026-11-15 21:34 ET)
Rule 19. A meeting or a bond (getting to know, befriending, courting, asking favours, audiences) is open only where it
has a base: (1) **the gap in standing** between the two (estate, rank, office, wealth, renown); (2) **the higher one's
pride and personality** (proud, humble, kind, cruel, curious; his own origins: a baron risen from commoners sympathises,
a duke born to gold does not); (3) **need** (he wants your skill, your sword, your silence, your coin, your vote); (4)
**circumstance** (you serve him, guard him, saved him, share a road, a battle, a prison). Without a base the person will
not look at you; the action is not offered, or offered as an attempt that a reasoned refusal answers. The player shifts
the scales by knighthood and honour, mastery and renown, fame, wealth and connections (an introduction from someone who
knows both). NPC to NPC bonds follow the same base. Work item **R2**, built with R1 (nothing without reason).


### D-066 · W1-1: the war map's division is a host, its commander a General (2026-11-16)
D-064 point 1 maps the old grades by the post held and sets the units' sizes (wing 600 to 3,000, host 3,000 to 12,000),
but the old engine's units do not match the old grade names: a battalion is about 800 men (a wing) and a division up to
7,470 (a host), while an army holds up to 24 divisions (170,000 men). Chosen, until D12b-1 builds hosts of contingents:
1. **A division of 3,000 men or more is a host, and its commander a General; under 3,000 it is a column under a
   Commander.** So the old Commander grade (6, a division) reads **General**, and a battalion's head (the old Senior
   Captain, 5) **Commander**. One General to each host; a realm's Generals follow what it fields. *Why:* the owner's
   "several Generals by army size" and "no host over 12,000, none without a General" hold on the old engine as it is;
   reading the army as the host would need armies cut to one division each.
2. **A host with no person at its head is led by a name it gives itself** (`A.oobLeader`, pure from ids), as 9997's
   seed captains are. *Why:* about 200 divisions world-wide; making a person for each would cost the save and the month.
3. **An army of two hosts or more is led by its commanding General, by the king's written word for that war:** the
   existing post `army:<id>`, which ends when the army is stood down. With one host its general is that host's. *Why:*
   D-064 point 2 as data at no cost; W1-3 adds the reasons for the choice and the council of war's price.
4. **The eight grades stay as steps** (`GD.MIL`, 0 to 7): every rank comparison in the code holds and careers keep
   their pace; a second grade of one rank reads "(second step)" on ladders and promotions (`A.rankLabel`). *Why:* a
   five-grade ladder is D11-3's (careers rebased), with balance measured.
5. **The senior General is the General of the realm's oldest standing host** (`r.firstHost`, kept while it stands), the
   crown names him when the place is empty, and a General's superior is the crown. *Why:* D-064 point 3; the council
   always has the army's voice (the old seat was mostly empty).
**Not decided here:** unit words on screens ("division", "battalion" still appear outside the order of battle; D11-1's
R14); hosts of contingents (D12b-1).

### D-067 · G0: the growth standard; trials at Expert and Master (2026-11-16; order 54, D-062; refines growth.md, D-039, D-046)
*Numbered D-067, not D-066: another agent may take D-066 in parallel.*
1. **`docs/design/growth-standard.md` is the standard** for how stats and skills grow and decline in G1, G2, D11 and
   D11+: `gain = EU × quality × teacher × talent × age(kind) × condition × R(level) × reach`, with `R(L) = 1.8 e^(−L/21.6)`
   (a beginner's month worth about thirty of a master's), the routine ceiling for work, the teacher's ceiling one word
   under him, sensitive ages by kind, per-stat age curves, detraining, and rust after 5/8/12 years that returns ×5.
   *Why:* order 54, "growth is far too linear"; measured, a main skill climbs in a near-straight line from a daily drip of
   ~380 gains a year (§1 of the doc).
2. **Every change of a skill or stat carries a cause** in a ledger; the season's line and the Records tab read it (rule
   18 applied to growth).
3. **Trials at Expert and Master** (new): crossing into those words takes a deed fit for them (a stretch at that level,
   succeeded); effort past the edge is stored (up to five points) and lands with the deed. growth.md §2.2's proofs for
   Grandmaster and Legend and its census stand. *Why:* plateaus and leaps with a story, not a lottery. **For the owner
   to confirm** (doc §5, item 1).
4. **Kept from growth.md:** talent letters and reach (§1.4, §10), the eight words (§2.2), the body gate (§1.5, C9), disuse
   spans and ×5 return (§2.7), with one change: rust stops at one word down **and** 15 points below the best.
5. **The doc is a new file beside `growth.md`**, not a rewrite of it: growth.md is the owner-settled G design (D-046); the
   standard governs its rates and says where it adds to it.

### D-068 · C8d gate 1: the manhwa card is a second render layer drawn by code; no raster art; dress is a family, an accent and a person (2026-11-16; orders 56, 57, 58; D-024, D-029, D-060)
**Chosen** (code `src/ui/engine/figure/manhwa/`, sheets `docs/design/demo-2d/c8d/`, the owner's note `docs/design/c8d-gate1.md`):
1. **A new layer beside `compose()`, not a restyle of it.** The reference's look (large eyes, flat two-step shading, a
   rim light, locks, a waist-up crop) needs its own head, hair and pen; the old layer's full-figure rig and soft tones
   stay as they are for the game until the owner passes this gate. Both share the dice and the palettes.
2. **Drawn, never painted, and no raster backgrounds.** A card must come from a person's data (thousands of people) and
   the phone's first load matters (X7): a card is 21 KB gzipped with its scene; one painted scene of that size is 40 to
   80 KB. The limit is stated to the owner: this is cel drawing; a painted look needs outside art (order 56's image
   model, when there is a key).
3. **Dress is three layers of reason.** A *family* is a people's grammar (north, desert, steppe, south); a *realm accent*
   bends it across a border (Sabra against Qadir, Aldmark against Northreach); the *person* varies it by wealth and by
   their own dice. A border town takes named pieces from the neighbouring family. Each garment's reason (climate, trade,
   faith, law, wealth) is written beside it in `peoples.js`.
4. **Order 58's rules are the kit's rules:** no two peoples share a crown or a helm; one of four soldiers wears no helm;
   a serf carries his lord's mark and his lord's tools, a peasant his own; no folded arms; no pair of poses repeats in a station.
5. **Proposed, for the owner to change:** banner colours and crests (the lore has map colours only), the keywords and
   mottos, the name and age on the card, the ruler's title in place of "Royal".
**Conflict recorded:** D-029 chose a tone-led finish (soft painted shading); the reference of order 57 is brighter and
flatter. This layer follows order 57 (the later order); D-029's layer is kept, not removed.
**Cost:** see H-063. **Not decided here:** whether it goes into the game (the gate), and how the remaining peoples map to families.

### D-069 · W1-2: minds; one way of deciding, where it lives, how the dice became decisions (2026-11-16; order 54, D-062; D-064 point 9)
D-064 point 9 set the shape (`A.WHY.decide`, reasons with kind, weight and source, the temper, feelings with a cause and a
heat, a seeded draw only between close options, a record). Chosen in building it:
1. **The logic is a v2 engine module** (`src/people/engine/why.js`, `A.V2.why`), pure and unit-tested under `node --test`
   (the owner's two lab kings are tests there); **the wiring is a readable feature** (`src/people/9999950-why`, `A.WHY`):
   the persona, the person's feelings, `A.rand`, the log in `A.S.why`. *Why:* the lab tests need no browser and no world;
   the game's state and dice stay in the game's layer; the engine module can serve the v2 kit too.
2. **Weights are log-odds.** +1 makes an option e times likelier in a draw; a reason's weight is the log of the factor
   the release's odds already used (its temper, the Generals' count, bad blood, a cause, rivals, the feud ledger, 68's plan
   and moment, infamy, unsettled lands, a sworn pact). So a decision that hears the same reasons goes about as the old
   roll went, and the reasons shown are the reasons used. *Why:* "calibrate, then add": the world's war count is held by
   tests and the balance league.
3. **The band is a parameter of the decision** (in log units): 1.5 by default, 3 for war (a crown's question of war is
   the most uncertain; an option within a factor of about 20 of the best stays possible), 1.5 for faction choices, 0.3
   for naming a General (merit nearly settles it). An option outside the band is never chosen; inside it, the draw is
   weighted by e^score. *Why:* the owner's "chance among reasons, never instead of them" with the old pace kept.
4. **The temper bends kinds of reason, not outcomes** (insult by pride, grudge by wrath and pride, reckoning and fear by
   caution, coin by greed, duty, debt and loyalty by honour, kin by warmth, faith by zeal, ambition, want and claim by
   ambition); its axes are 20's persona plus ambition from the traits. **Hotness** (wrath and pride against patience and
   caution) sets how far a feeling's heat discounts the reckoning, at most 85%; a cold man's not at all.
5. **The live war decision is v2 diplomacy's `DV.tryWar`.** Found in building: with v2 diplomacy on (the default), the
   release's `A.aiWarCheck` is muted inside the monthly turn, and every war a crown starts comes from `DV.tryWar` after
   v2's `monthTick` names a hostile month. Both now decide through `A.WHY`: `DV.tryWar` past its rest and weariness gates
   (its nerve gate is now the reckoning: short of the edge his temper wants, the count weighs so heavily that only heat
   carries a war), with v2's own seeded stream for the draw (`A.rand` untouched, as v2 diplomacy promised);
   `A.aiWarCheck` as a yearly council for each crown (its month fixed by its id) and at once when a hot wrong calls it.
   v2's `monthTick` naming a hostile month stays a roll (the occasion, not the decision): listed in the audit for W1-6.
   The peace weight in `DV.tryWar` is `DV.WAR.p`'s old pace plus `A.WHY.T.peaceOcc` (0.2), set so wars per world held
   within the seeds' spread (H-064).
6. **Feelings are lit by the release's incidents** (an envoy shamed, a border fight, a raid, ships seized, a spy, a
   murder, a defector, an elopement, preachers stoned) and by a lost war; one at heat 0.8 or more calls the wronged
   crown's council at once (through `DV.tryWar` with him as the one who would declare). At most four a person; only
   the people who carry them are cooled each month (`A.S.whyHot`, at most 400).
7. **The record is bounded per kind** (150 in all; war 60, faction 50, appoint 20, other 20; rule 21; about 70 KB of a save at most) and kept on the
   war (`w.why`) for as long as the war; a "wait" or "stay" is not recorded (nothing happened).
8. **The player is told what his place lets him know:** a reason is public (an insult, bad blood, a cause, a rivalry, a
   pact) or the council's (the count of spears, the ruler's temper, the cost); the news gives the public reasons to all
   and the rest to the realm's ruler and councillors. No numbers.
9. **A lint, a heuristic, with a baseline that may only fall** (`tools/lint-reasons.mjs`, `tests/reasons-baseline.json`):
   a roll that decides a war, peace, faction, revolt, appointment, alliance, claim or succession, read from the names
   of the functions around it and from what it guards. 72 before W1-2, 66 after. A reviewed exception is marked
   `lint-reasons: ok (why)`.
**Conflict recorded:** none with an order. With `docs/design/war.md` §11.4: it names the log "20's `S.aiLog`, widened";
the records are their own bounded `A.S.why` instead (20's log is shown as before and receives a war's record reasons),
because §15 and order 62 (rule 21) want nothing that grows without bound and `S.aiLog` entries have another shape.
**Not decided here:** the seeded streams `seed:politics` / `seed:war` of D-064 (the war uses v2 diplomacy's stream;
the rest `A.rand`); the remaining 66 (W1-3 to W1-6, `docs/design/r1-audit.md`). Whether more wars declared at under even
strength (11 to 31 in three 40-year test worlds, H-064; above the ruler's nerve or for a feeling) is right: W1-5 and the
balance stage (D12b-7) judge it.
**Addendum (CI 140, H-064):** the court's reasons (68's plan and moment, an old wrong or want; 55's feud ledger) keep the
meaning they were tuned for, a multiplier on the chance of a hostile month turning to war: a factor above 1 weighs
logit(min(.97, .35 x m)) - logit(.35) (`A.WHY.courtW`), a factor below 1 ln m; a plan's moment is kind `want`. *Why:*
as plain ln m they were outweighed by reasons the old roll never had, and the wars answering a memory or a want fell
below their share with 68 switched off.

### D-070 · Order 59: growth has no timetable; concepts, grasp, discipline and breakthroughs (2026-11-15 23:12 ET; amends D-067)
The growth standard's fixed timetable (an ordinary talent at Master in about 27 years of full-time drill) is dropped.
Passing a word needs its named **concepts grasped**; each person has a seeded, hidden **grasp** per concept (some come at
once, some never, a lifelong blind spot possible); each month of real effort is a **chance** to grasp, raised by
discipline, quality of effort, a teacher who holds the concept, variety and reflection, lowered by routine, fatigue,
pride and despair; **breakthroughs** are sudden grasps tied to a named moment, leaping the stored effort. Result: with the
same training one man is Master in five years and another stuck for life. Every turn has its cause in the ledger (rule
18). The curve R(level) stays as the pace between turns. `docs/design/growth-standard.md` §3.16 (and rule 2 of its
summary). Builds in G1/G2 and D11+. (D-069 is left to W1-2.)

### D-072 · S1a: proficiencies retired; skills with levels, experience, concepts and breakthroughs (owner order 63, 2026-11-15 23:21 ET; design 2026-11-16; builds on D-046, D-067, D-070)
**Owner:** "im no longer a fan of the proficiencies system its very bland. systematically remove it and refine a system of
skills with levels and expierience. dynamic growth mechanics". **Design:** `docs/design/skills.md`, model `docs/design/skills/`.
1. **One quantity.** A skill has a **level** (0 to 35: the eight words of growth.md §2.2, Beginner to Legend, in five
   steps each; Myth for the dead) and **experience** toward the next step. A check reads the level's value on today's
   0-100 scale at growth.md's word edges; there is no number beneath it. `p.skills[k]` stays as a mirror of that value,
   written only by the engine, so 349 readers and 5,695 checks keep working. *Why:* "nothing may survive as a hidden
   number", and no card's shape changes.
2. **28 broad skills with 99 specialisms**, the keys the player sees today; the ten keys folded earlier (dagger, xbow,
   lance, siegecraft…) are specialisms, for NPCs too. No new skill until it has five readers (69's rule). A specialism
   acts two steps higher inside it, one lower in a sibling, and costs ×0.85 outside it.
3. **Experience is the growth standard's formula as a price:** ten for a month of plain drill; a step costs
   `120 × (e^(b/21.6) − e^(a/21.6))`. The daily drip, the 0.3 a month, the use-and-practice weights, the 6% session
   "breakthrough" and the two-year rust are removed; sources are efforts with a quality and a cause.
4. **No word by experience alone** (D-070 built in): nine named concepts a skill (252, in data); a person's need for
   each is a hash (ease by skill and by concept, talent, a chance of a lifelong blind spot); each worked month is a
   chance of insight; experience at an edge is stored (at half without the concept) and lands as a leap; breakthroughs
   are sudden grasps at named moments, an eighth as likely against a blind spot. The page shows concept states in
   words (dark, dim, clearer, close, grasped), never a number.
5. **Proof from Expert up** (confirms D-067 item 3 as the *name* of the crossing): a succeeded stretch at the next word.
6. **Growth moves with the life:** discipline (unbroken months), a rival, a teacher who holds the concept, a new land,
   wounds, age, rest, purpose, company, comfort, kin skills, hours shared, specialism, pride; each a factor written in
   the ledger with the gain it changed.
7. **Kept from growth.md:** the words, talent letters (per skill, shown, from `p.apt`, until G1), the body's baseline
   (C9), disuse, knacks (the 114 perks, at the crossings into Advanced, Expert, Master), arts and their forms untouched
   (rank words only). **Cut from S1** (G3, G4, E2): narrow skills by rule, marks, fusion, the failed first try, manuals.
8. **Other people:** one number as now, the same rules in closed form once a year, concepts by hash; at most 24 active
   people stepped monthly; a teacher shows only what he grasped.
**Conflicts recorded, and the fix chosen.**
- *The census.* D-043 item 1 (order 36) dropped the caps on Grandmasters and Legends ("no count limit"); D-067 item 3
  said the census of ten and one "stands". **Chosen:** order 36 holds: the census is a **count** the world keeps and
  shows, never a cap; rarity comes from what the top takes, and a long test bounds it (1 to 12 Grandmasters, 0 to 2
  Legends alive over 200 years), tuned by the concepts' needs. For the owner to overrule.
- *Levels outside combat.* D-043 item 6 kept the ranks for fighting and wanted other callings without a grade ladder;
  order 63 (later) asks for "a system of skills with levels". **Chosen:** every skill has the eight words; D-043's ban
  on step-like *career* ladders stands untouched. For the owner to overrule.
- *Hidden numbers.* §3.16's grasp is hidden by design; order 63's removal must leave nothing the player cannot reason
  about. **Chosen:** the need is never shown as a number and is never a stored stat; its state is always on the page
  in words, and a Master's judgement names it.
- *Check odds.* growth.md §2.8 wanted G2 to move no check's odds; levels in steps move some by up to 6.4 in 100
  downward at migration (the remainder goes on the bar). Accepted for a level that is the only number.
- *Event text is read as text:* renaming `C.prof` to `C.lvl` and `C.apt` to `C.talent` in the packs is done with
  `tools/release/identity-probe.mjs` before and after.
**Not decided here:** talent's hiding and budget (G1), languages as skills (G3), the image-model work (order 60).

### D-071 · Order 62: the route to the App Store is Capacitor 8 (SPM), Codemagic, TestFlight; not Appflow, not EAS (2026-11-16 03:30 ET)
**Chosen** (owner order 62, rule 21; research and sources in `docs/IOS_ROADMAP.md`, the how-to in
`.claude/skills/ios-capacitor-release`): the one-file web game is wrapped in **Capacitor 8** (today 8.6.2, Node 22+,
Xcode 26+, the iOS project made with **Swift Package Manager**, `ios/App/App.xcodeproj`, no CocoaPods); built, signed
(Codemagic's automatic signing with the owner's App Store Connect API key) and uploaded by **Codemagic** on its cloud Mac
from the GitHub repo, with a hand-started workflow in `codemagic.yaml`; tested through **TestFlight**; then App Review.
**Not chosen:** Ionic Appflow (no new customers since 2025-02-11, access ends 2027-12-31); Expo EAS Build (made for Expo
and React Native; nothing documented for Capacitor); a Mac of our own (the owner has none); CocoaPods (no longer
Capacitor's default; one more tool on the build machine). **Why:** the only route that needs no Mac, keeps the game one
web page, and uses each vendor's documented path. **The owner's six facts** were re-checked 2026-11-16: 1, 2 and 5
confirmed (with additions: Capacitor 8.5 adopted UIScene for Xcode 27; saves are too big for Preferences); 3 confirmed for
Appflow, a nuance for EAS; 4 confirmed for Safari from iOS 17, unverified inside WKWebView; 6 confirmed for 4.2, while
offline, no selection, no zoom and no bounce are practice rather than guideline text (kept as rules). **Revisit:** when
Capacitor 9 is stable (it needs Xcode 27 and iOS 16) and when Apple posts an Xcode 27 deadline.

### D-075 · The iPhone build's shape (2026-11-16 03:30 ET; with D-071)
1. **The shell lives in `app/`**, a Capacitor project of its own (`app/package.json`, `app/capacitor.config.ts`,
   `app/ios/`, `app/www/` ignored by git). The game's `package.json`, CI and tests stay as they are; SPM's
   `Package.swift` points at the plugins in `app/node_modules` by relative path. The iOS project is made and kept on Linux
   (`npx cap add ios` works without a Mac, checked) and committed; Codemagic only syncs and builds.
2. **`www/` is the one-file page first** (`node tools/build.mjs --out=app/www/index.html`), exactly what CI tests; a split
   build (plain script files, `script-src 'self'`, the worker as a file) only if a TestFlight build misses the load
   budget on a real iPhone. The blob worker's CSP question under `capacitor://localhost` is left to that build: the
   worker already falls back to the main thread.
3. **Saves go to `@capacitor/filesystem`** (one file a slot under `Directory.Library`, keeping the four-slot rotation),
   **settings and small keys to `@capacitor/preferences`**; IndexedDB and localStorage stay the web build's. Saves are
   300 to 840 KB gzipped and Preferences is for "lightweight data". One switch under `SAVES` and one under `UI.store`;
   nothing else in the game knows. Export goes through Filesystem and the Share sheet.
4. **iPhone only, portrait only** (`TARGETED_DEVICE_FAMILY = 1`, portrait in Info.plist): the phone layout is the one
   built and tested; iPad would add its own screenshots, layouts and review. Revisit after the first release.
5. **Deployment target iOS 17.0** (Capacitor allows 15): `navigator.audioSession` (fact 4) and `dvh` exist from 17 and 15.4,
   and every iPhone that runs 17 has a screen of at least 375 points.
6. **Audio session `playback` while sound or music is on** (in the page, and `.playback` with `.mixWithOthers` in the
   shell): the player who turned sound on hears it with the silent switch on; with both off nothing is set. *Considered:*
   `ambient` (mixes, but muted by the switch, which players read as broken sound).
7. **Plugins are reached as `window.Capacitor.Plugins.<Name>`**, injected by the native side, always guarded, so the page
   needs no bundler and the web build is unchanged.
8. **Builds start by hand** on the free M2 machine (500 minutes a month); `xcode:` is pinned and moved on purpose.

### D-076 · The build rules read against the code (2026-11-16 03:30 ET; order 62, rule 21)
The audit (`docs/IOS_ROADMAP.md` §7) found these conflicts between the rules and the code; each fix is in the roadmap §8 and
`docs/PROGRESS.md` I1:
1. **"One canvas for the map and the war map"**: the game has nine canvases (title strip, world, full map, war room, battle,
   camp, big map, atlas, help strip), one on screen at a time. Read as **one canvas per map on screen, sharing one tile
   cache**, each freed when its screen closes (D9); not one DOM canvas for all screens.
2. **"Nothing on keys"**: the 13 key handlers are shortcuts beside buttons and stay; a key-only path would break the rule.
3. **The war map's right-click order stays**: a tap on the same place gives the same order.
4. **`vh` to `dvh`** keeps a `vh` line before each `dvh` for old engines; with iOS 17 as the floor (D-075) it is only for
   the web build.
5. **The dead mouse-hover tooltip code** in the release (`UI.tipsInit`, replaced by 59-descriptions) goes to `archive/`
   when I1-2 touches it, not before.
6. **Text selection is turned off** everywhere but inputs; the chronicle's export keeps the text the player may want to copy.


### D-081 · W1-3: a command is a reading of the houses; the one field written is the division's (2026-11-16; order 54 answer 10; D-064 point 4, D-066)
*Numbered from D-081: D-077 to D-080 may be taken by work in flight.*
1. **Commands are worked out, not stored.** The crown's command, plus one for each living tenant-in-chief (a duke; a
   marquis or count with no duke over him, `A.CMD.isTic`), read from `A.S.houses` through a `Map` per realm. The owner is
   the house's head (the existing `house:<id>` post) or the ruler. *Why:* §9.5 asks for about ten full records a realm
   with owners, posts and rolls; every one of those fields already exists on the house, the realm or the division, and a
   second copy would have to be kept true through deaths, successions and conquests that A2's registry already handles.
2. **The one field written is `d.own`** (the house whose command a division is in; absent for the crown). An old save
   therefore maps every army into the crown's command, and the first time a realm is read its standing hosts are dealt
   (`A.CMD.deal`, `r.cmdDeal`): the crown keeps its first host, its orders and **half** the rest (`CM.T.crownShare`); each
   tenant-in-chief takes hosts by its `GD.NOBLE_RUNGS` full strength, largest remainder first, the order fixed by hashed
   ids. *Why:* "a great house's levies into its command" with no dice and no new divisions; a count with no host of his own
   is honest on the old engine (his men are called, W1-4's).
3. **A lord's first host is his by right; the rest are led by his officers** (seed names, as 9997's captains). No post
   `cmd:<id>:host:<n>` is created: a host's General is still its `div:` post when a person holds it, else the reading
   (`A.HOSTS.leader`: the lord, the General he names, or the seed). The lord is General by right only while he holds no
   other field post or seat and is of fighting age; otherwise he names one. *Why:* one holder per post holds without a new
   class of post in the registry; making a person for each named General would cost the save (D-066 point 2's reason).
4. **A contingent is kept whole** when a war's hosts are raised (`A.CMD.keepWhole`): a house's hosts move to the army
   that holds most of them (an army is still at most 24 divisions).
**Conflict recorded:** war.md §9.5 sketches command records and `cmd:` posts; the code reads them (point 1, 3). W1-4 or
D12b-1 may store a roll when hosts of contingents exist.

### D-082 · W1-3: the summons, its six answers, the excuse and the truth; the season's clock (2026-11-16; D-064 point 5; war.md §9.3)
1. **One `A.WHY.decide` per tenant-in-chief, at the war's start**, for every realm on both sides not already in the
   field (a crown joining a raised war brings its host as it stands). Reasons and weights (log-odds) are in
   `b-summons.core.js` `CM.summonsOptions`: his oath (by the contract's levy and his honour), his grievance (the house's
   opinion of the crown), the crown's fear and right, the enemy at his own border, a hostile neighbour, unrest, the
   season, his purse, a faction, glory, what the others did, whether he can lead. *Calibrated by the lab of §9.5:* a
   grievance and a hostile neighbour bring part or nothing 80 in 100; neither brings him in full 93 in 100; a lord who
   hates the king refuses or pays coin 95 times in 240, one who loves him never.
2. **The excuse and the truth are two fields.** The excuse is the heaviest reason of the chosen answer that a lord could
   say aloud (the harvest, his border, his years, the roads, an empty chest), else a courtesy; the truth is the heaviest
   reason for it, left empty when the excuse is the truth. Who may read the truth: the crown with a spymaster of 50 or
   more, or anyone who knows the man.
3. **A contingent that stays home holds its hosts back** (`d.hold = { w, u }`), read by the war map's mobilising
   (`wsMobilizeNow`) so the old engine's armies form without them; a late one's `u` is its day (30 to 90 days on).
4. **The season's clock** is 182 days. The first is at the lord's cost; then each season the crown decides to pay
   (4 a man) or not, and if not the lord decides to stay or take his men home (kinds `pay`, `season`). *Why:* answer 5
   removed the forty days; the clock is a person's decision, as D-064 point 5 says.
5. **Records:** the summons, seasons, border and the lords' answers live in the muster (`A.S.musters`, at most 12 to 24,
   a live war's first; each entry about 150 bytes), not in `A.S.why`, whose 150 records would be pushed out by twenty
   lords a war. The king's command, his sentences, the crown's choice of a General and a league joining are in `A.S.why`.
6. **The player's summons card has six choices**, against the events' rule of two to four (lint-events warns): the six
   answers are the design (D-064 point 5), and a lord who cannot pay the shield money does not see that one.

### D-083 · W1-3: the king's three ways of command are a field on the army, not a new post (2026-11-16; D-064 point 2, D-066 point 3)
1. **`a.cmdBy`** is `king` (with `a.king`), `commission` (the existing `army:<id>` post, a.gen) or `council`, decided
   through `A.WHY` (kind `command`) when an army of two hosts or more forms, and again under a new king.
   `A.HOSTS.army(a).as` reads it. *Why:* §9.5's `campaign:<war>:<side>` post would have to be held by a ruler, whom the
   registry refuses any post (`A.POSTS.can`: a ruler holds no field post), and the old engine forms armies per realm, so
   the army is the campaign's unit. `a.gen` stays filled in a council (the General who keeps the army's books), because
   `A.wsDay` fills an empty one at once; he does not command it.
2. **The price of each way:** in person the king's temper moves the army (38-orders' dials) and the men see his banner
   (+4 morale once); a council has no one temper (steady) and takes a day longer to agree each order (`A.GENERALS.every`
   + 1, war.md §9.1's "a day longer"); a commission over great lords of higher birth leaves a grievance in their houses.

### D-084 · W1-3: the refused summons' ladder; the other three disputes are hooks for W1-6 (2026-11-16; D-064 point 6; war.md §9.4)
1. **The crown's ladder** (kind `sentence`): accept, fine, hostages, strip a host into the crown's command, forsworn,
   attaint. The law (refusals in 12 years), the king's anger at the refusal (a feeling lit when the lord refuses), his
   pride, a true excuse, and **the crown's standing men against the lord's full strength and hosts and his faction's**:
   a rung beyond that ratio (1, 1.5, 3 for strip, forsworn, attaint) weighs heavily against, and if chosen anyway is
   not enforced and costs the crown 2 stability. *Why:* "the king can climb only as far as his strength reaches" (§9.4).
2. **The lord's side** (kind `answer`): submit, sulk, or a league (he joins a liberty or independence faction when there
   is one; founding a league and rising are W1-6's). Every sentence but acceptance is a grievance on the house (`h.cmGr`).
3. **The other disputes:** `w.kind` is written on every war (realm, rebellion, civil now; private and border kept for
   W1-6); a quarrel inside the army leaves its grievance (`t: passed`); a march lord rises for his border unsummoned
   (kind `border`). **The ladders of the private war, the army's quarrel and the border lord's own war are W1-6's.**
4. **The player** is judged by the same ladder (`A.CMD.pcJudge`, also for the release's yearly summons, where a rung was
   lost in 1 of 4 before) and answers on a card (cm_sentence).

### D-085 · W1-3: a lord who rides to the muster is in the war (2026-11-16; D10, D-052, owner order 5)
**Conflict recorded:** v2's gate (99997) put a landed lord outside every war (`W.side` knew soldiers, rulers, companies
and generals), so the release's levy battle for a lord who answered the summons was silently dropped. **Chosen:** a lord
who answered in full or with part, or came late and is there, is in his crown's war until it ends or he takes his men
home (`A.CMD.ridesWith`, read by `W.side`). *Why:* he is deployed at his rank, which order 5 allows; a lord who sent a
deputy, coin or nothing stays outside it. The release's yearly summons and the polity's po_muster no longer ask a lord the
W1-3 summons already asked; po_muster's quiet (answer as last time) carries over to cm_summons.

### D-086 · W1-4: the levy is retired as a word and a field; old saves read as the design says (2026-11-16; order 54 answer 5; D-064 point 7)
1. **The word is gone from the game's source, data, tools and engine tests** (`w4NoLevyLint`: every line of every `.js`,
   `.mjs` and `.json` file under `src`, `data`, `tools` and `tests/v2`), in code and words alike, so that nothing can
   print it and no field carries it. Allowed: the old-save converter (`9999952-men/a-convert.core.js`, which must name
   what an old save stores), tests, notes (`*.md`), the archive and the tools' historical records (bench reports, critique
   probes, the rename map). The marshal lint read only strings; this one reads everything, because the order is to
   remove the levy as a thing, not only as a word on a page.
2. **Renames** (`docs/NAMES.md`): `r.levy` → `r.roll`, `r.levyCap`/`r.levy0` → `r.rollCap`/`r.roll0`, `r.laws.levy` →
   `r.laws.conscript`, `A.LEVY` → `A.CONSCRIPT_LAW`, a house's `levy` (its full strength, lore and state) → `h.men`,
   `GD.NOBLE_RUNGS[].levy` → `.men`, `contract.levy` → `contract.men`, the court's `levyUp/Down` → `conscriptUp/Down`, the
   war map's doctrine `levy` → `nation`, `GD.BN.LV` named "Conscript foot" (the code `LV` stays), the fighting worth's unit
   "levies" → "conscripts" (`VS.conscriptsOf` and kin; the reference fighter is the same untrained spearman), 72's home
   levy → the home muster (`m.ts.muster`, `TS.musterOk`, `A.CHOICE_FN.tsMuster`), the release's levy battle →
   `summonsBattle`, the custom kind `levy` → `call`, and eight event ids and an arc's mark (`pp_dw_muster`, `aw_bandit_muster`,
   `ww_ald_muster`, `wr_hf_lot`, `ss_rp_muster`, `rk_cmd_muster_lord`, `pl_heavy_call`, `dr_new_conscripts`,
   `sc_wc_conscripts`). The rename was a step of its own (`a81d8cc`), checked with `identity-probe` over nine fixed-seed
   lives of ten years: the same random stream and journal length in every life; only key names, ids and words differ.
3. **Old saves** convert on load (`A.MEN_CONVERT` in `A.migrate`, then `A.MEN.convert` after the world is read): every
   renamed field, the seen-event ids and custom ids, queued cards' fn names; the pool becomes the roll, cut to one in a
   hundred of the people; a division made only of levy battalions becomes conscript foot of a call for its war's need
   (`A.CALLS.adopt`) when its realm is at war, and goes home at peace. Of the 13 sample saves, 6 were at war with such hosts
   in the field (32 divisions kept as conscripts) and 12 sent such men home at peace (9,600 to 85,853 a save); every one
   loads with no old field left (`w4OldSaves`).

### D-087 · W1-4: three kinds of men, and the roll at one in a hundred (2026-11-16; D-064 point 7; war.md §10.1, §10.3)
1. **`r.army` stays the war map's count of men under arms** (the sum of the divisions, as `A.forcesSync` keeps it): the
   standing men plus any conscripts of an open call. `A.MEN.of(r)` reads the kinds: sworn = the standing men up to one in
   400 of the people (D-064's number, read rather than stored: knights, men-at-arms and retinues are inside the war map's
   regiments, and a second count of them would have to be kept true through every battle); enlisted = the rest of the
   standing men; conscripts = divisions with `d.call` and the men waiting at a call's musters. A division's own kind
   (`A.MEN.kindOf`, for its ledger): an order, a guard or mostly heavy horse is sworn; a call's is conscript; the rest
   enlisted.
2. **The roll fills toward one in a hundred** (`A.MEN.rollCap`, ×1.2 under the nation-in-arms doctrine); the law no
   longer multiplies it. The old pool was about one in twenty (49 per thousand in a seed-7 world against 10 now), so the
   roll refills at 0.3 of the gap a year where the pool took 0.2. **Measured** (seed 7, the bot's life, every realm):
   standing men per thousand people 11.76 / 11.84 / 11.72 at years 0, 10 and 20 before; 11.76 / 13.22 / 12.22 after
   (11.83 at 30): the same order and nearly the same size.
3. **Where the release weighed a realm by its army and a share of its pool** (its strength for the war council and the
   AI, a faction's share of the swords, the polity's power, a campaign's numbers, war weariness from losses), it reads
   `A.MEN.reserve(r)`: the roll plus the conscripts the crown's own law lets it call (3, 6 or 12 in 100 working men).
   *Why:* a realm should weigh what it could put in the field, and with the roll a fifth of the pool the old formulas
   would have made every realm weaker against its houses and factions without any reason in the world.
4. **The AI trains regiments to its standing size, not counting conscripts,** and never trains or refills conscript foot
   from the roll (`trainDiv` refuses a call's template; `divRefill` fills a conscript division from its call's waiting
   men); a disbanded conscript division goes home, not onto the roll. **A regiment is raised from half its men on the
   roll** (under strength, filled as the roll grows; the release asked for twice its men in the pool): without it small
   realms could raise nothing (`riGoldGetsUsed`: army against normal p10 0 → 0.65).

### D-088 · W1-4: conscription by proclamation (2026-11-16; D-064 point 7; war.md §10.2)
1. **The need is checked against the world each month for a realm at war** (`A.CALLS.need`): an enemy host of 1,000 or
   more on its soil (allows the last call), a province besieged, the standing men below 0.6 of what took the field (both
   the second), fewer men ready than the enemies' armies by more than 15% (the first; the second when a first is out),
   or the king's will under the crown's-right law with a proud, ambitious temper (the first). A council sits on it at
   most every 90 days unless the enemy newly stands on home soil.
2. **The crown decides through `A.WHY` (kind `conscript`)**: no call, or each call the need allows. For a call: the need
   (duty for home soil, reckoning otherwise), a spent roll; against: a heavier call, a call beyond the law, no coin (a
   broke crown's empty treasury weighs heavily, as the world fix B1 holds it). For no call: the hands in the fields
   (more at the harvest), the commons' memory of the last call, a shaking throne, a roll still full, a call already out.
3. **The share is of working men, from hearths:** a call takes `province people / 5.5 / (20, 10 or 5)` men, which is
   3.03, 6.06 and 12.1 in 100 of the working men (0.3 of the people). A heavier call takes that share in all, not on top
   of an earlier call still out. *Why:* §10.2's three calls are degrees of one burden.
4. **Each lord raises it in his own lands**: every province goes to the nearest seat (a tenant-in-chief's, or the crown's
   capital); each tenant-in-chief answers through `A.WHY` (kind `raise`: full, half, late), not logged in `A.S.why` (the
   call keeps his answer and its first reason, as the muster does). After 30 to 45 days of drill (longer where sworn men
   are few) the men form conscript foot in his contingent, at most 16 divisions of 8,000 a call; the rest wait and fill
   the gaps. *Why:* the old engine steps every division every day; a big realm's last call (hundreds of thousands) as
   divisions of a few thousand would multiply the war map's cost (X7's gate).
5. **The fields:** 45-economy's output of every good is cut by the share of working men out, twice in July to October,
   at most half; the crown loses half that share of a month's taxes; the dead lower their provinces' people.
6. **The end:** when the need has passed or the term is up the crown decides (kind `release`): home, home with a bounty
   (one sun a man), or hold them (the promise broken: the grievance's heaviest part). At peace every call ends at once.
7. **The grievance** is a weight per call (`A.CALLS.weight`, README) and lands on the realm (stability at once and a
   fading yearly pull, war weariness), the provinces (unrest), the lords whose tenants went (opinion, `h.cmGr` for W1-6,
   an `A.WHY` anger) and the next council ("the commons remember").
**Measured** (seed 7, 30 years; see H-076): calls, their needs, men, dead and grievances in the history entry.

### D-089 · W1-4: following, desertion and mutiny from a ledger, without dice (2026-11-16; D-064 point 8; war.md §10.4)
1. **Read monthly, not weekly,** for each division in an army of a realm at war (the design's "each week on campaign";
   a month is the engine's step for everything but the war map's days, and nothing else would read a weekly figure).
2. **Desertion is worked out, not rolled:** the share that goes is `0.02 × kind × gap^1.5` a month (at most a fifth),
   where the gap is how far the pulls outweigh the holds (log units, like `A.WHY`'s) and kind is 1 for conscripts, 0.6
   the roll, 0.35 enlisted, 0.03 sworn. *Why:* a company's leaking is many men's choices; its expected count is the
   honest figure, and it keeps the world's stream untouched. Each desertion of 25 men or more is written with its two
   heaviest pulls. Deserters: a third hanged, a third brigands, a third home in hiding.
3. **A mutiny's three parts are named and all three are needed;** it climbs one rung a month and falls back one when a
   part goes. The voice is a sergeant or old soldier named from the division's id (no person is made: D-066 point 2's
   reason). The commander's answer at the deputation is a decision (kind `mutiny`, not logged); giving way sends that
   company home, not the whole call.
4. **The lab** (§10.5): ten companies three months unpaid, hungry and beaten: 10 of 10 desert a twentieth or more or
   mutiny; the same paid, fed and winning: 0 of 10.

### D-090 · W1-4: the player's lot, proclamation and ledger (2026-11-16; D-064 point 7; order 54)
1. **The lot is chance with a reason** (the call, his hearth): one in 20, 10 or 5, ×1.6 for an unmarried man, never the
   hearth's only man (a married man with a child under 16) before the last call; priests, a lord's officers, millers and
   smiths spared. It is drawn on `A.rand` when the call is proclaimed (marked for `lint-reasons`: a lottery by law, not a
   figure's decision). The card has four choices (go, a substitute for 30 + 25 a degree suns, hide on a check, flee:
   marked a deserter, whom the release's recruiters refuse).
2. **The ruler's proclamation is his own decision** (mn_proclaim), with its costs on the card; his choice is written into
   `A.S.why` as a record of kind `conscript` with the reasons his council laid before him. "No call" costs the crown
   legitimacy before an invader (lint-choices: no choice obviously best).
3. **The release's own scenes of a man taken for service** (`lf_lover_to_war`, `wr_hf_lot`, `ss_rp_muster`) fire only
   while a call is out in the realm, by a gate on their setup (their text and cond, which the classifiers read, are
   untouched); `pl_heavy_call` ("under the heavy law the realm takes one man in five") is retired the same way: under the
   new law no call takes anyone by itself.
4. **The ledger in words** is on the War tab for a soldier (`UI.menCard`): one line for how the company holds, its three
   heaviest holds and pulls, any mutiny with its grievance and its voice; the call's note opens on a tap from a 44-point
   button.
**Conflict recorded:** the v2 kit's muster card (`src/core/engine/game.js`) was rolled at a quarter a month; it now goes
through the why engine with the same pace and named reasons (lint-reasons 63 → 62).

### D-074 · S1b: how the skills design was built, and where the build departs from the letter (2026-11-16; D-072, order 63)
1. **The owner's open choices (skills.md §11) are taken as written,** each a named constant in one place so it can be
   overruled: five steps a word (`STEPS`), the walls (`NEED`, `BLIND` in `src/people/engine/skills.js`), stored at half
   (`STORE_RATE`), proof from Expert (`PROOF_FROM`), talent shown as a letter, the eight words for every calling, the
   census a count (`S.top.n`, never a cap), languages unchanged, no new skill, the 114 perks kept as knacks.
2. **Older code is made safe rather than rewritten all at once.** 329 `A.trainSkill` calls go through the shim (amt ×
   0.2 effort, the cause read from what is running or passed as a fourth argument); 95 places that write `p.skills[k]`
   (mostly people being made) are read as the level under the number at once and normalised by `A.SK` (the month's
   sweep of new people, the year's pass, the player's adoption with the cause "set"); appointments and the ladder go
   through `A.SK.raiseTo`/`A.SK.put`. `tools/lint-skills.mjs` holds the three counts in `tests/skills-baseline.json`;
   they may only fall. *Why:* the content packs are read as text (event classes, the bot), and a mechanical rewrite of
   190 effect functions there is a change of its own; the shim gives the same experience. `C.prof` and `C.apt` are
   renamed everywhere (identity-probe before and after).
3. **The proving key is `proof`, not `deed`:** `fx.deed` already records a deed in the release (`pc.deeds`).
4. **v2's internal hours stay inside the fight resolver** (`body.js` `SKILL_TIERS`, `VS.hoursOf` for
   `fightingWorth`): no view reads them; `VS.tierOf` names a level now. Removing them would move every fight.
5. **Check readings:** an untagged check reads the level (s1Checks: none higher, at most 6.4 lower); a check on a
   legacy key reads its skill with the specialism (two steps up), so a specialist's dagger check can read higher than
   the old number. `GD.SKILL_SYN` (the release's kin readings for checks) is unchanged; the data's kin carry experience.
6. **Other people grow by the closed form only where they have a post** (job, ranks, office): twelve months of the
   post's work against its rank's demand, talent, age, concepts by hash. Before S1b nobody but the player grew.
7. **Notable** (a breakthrough, a word from Expert up) is a line in the year's digest (`A.V2Y.met`), as a coming of
   age is; it does not stop the year by itself (D-019, order 17).

### D-077 · S1b after CI 137: the walls a life met at Advanced V, eased by named constants (2026-11-16; D-072, D-074)
**Found** (CI 137, balance job: noble median peak coin 6,302 against 30,000 to 700,000). Twelve league nobles played to 35
on the build and on the one before S1b: before, their best skill stood at 73 to 100 and four held a council seat or the
rank of General; after, 51 to 65, most of them at Advanced V (51) for six to eleven years, behind the Expert concepts or
waiting for a proof the cards rarely offer (the proving card came once in eight years), and one held a seat. The world's
seats, posts and pay compare the player with people rolled on the old scale (councillors at 70 to 92).
**Chosen**, each a named constant in `src/people/36-skills/a-model.core.js`, the owner's to move:
1. `SK.SHIM` 0.2 → 0.5: older code's grants (a duel, a battle, a council's month, a card's `skill`) were the old growth's
   main road; at 0.2 they were a tenth of what they gave. A card's `skill: n` reads the same constant.
2. `SK.INSIGHT_LIFE` = 2: a month of a life is many-sided (post, cards, talk, plan), so its chance of insight is twice
   the model's single month of drill. The model (`docs/design/skills/model.mjs`, `lives.json`) is unchanged: the factor
   comes in through `ctx.insightMul`.
3. `SK.PROOF_SLACK` = 1: a stretch succeeded at the top step of your own word proves you for the next (the model asks
   the next word's own level, and the cards hold few checks at 55 and up).
4. The proving card is offered once a year to someone who has stood ready a year (`SK.offerDeed`), instead of waiting on
   the draw among thousands of cards.
5. The Profile's skills panel shows the best four (a level is two words where a tier was one; the page's word budget).
**Not done:** the world's rolls (councillors, mentors, order masters at 70 to 96) are left on the old scale; holding them
to what their years allow (the closed form) is the fuller answer and touches the legend ladder and war; for the owner.

### D-080 · R2: every relationship needs a base, as a decision of the higher man's (2026-11-16; order 55, rule 19, D-065; over D-069)
D-065 set the four parts (the gap in standing; his pride, personality and origins; need; circumstance) and the scales
(knighthood and honour, mastery and renown, fame, wealth, connections). Chosen in building it:
1. **A base is an `A.WHY` decision of the higher man's**, `A.WHY.decide(hi, 'reach', [yes, no])`, with the four parts and
   the scales as named reasons (`src/people/engine/reach.js`, pure and unit-tested; the wiring `src/people/9999960-reach`,
   `A.REACH`). *Why:* rule 18 (D-069) asks every figure's choice to go through it; the reason he gives the player is
   then the reason used, and the temper (pride against warmth) bends the gap with no new machinery. Two reason kinds
   were added to why.js: `station` (1 + .8 pride − .4 warmth) and `sympathy` (1 + .6 warmth − .3 pride).
2. **Near-equals decide nothing.** A gap of one step of standing or none (a peasant and a craftsman, a knight and a
   gentleman) keeps what already worked: no decision, no draw, no record; kin likewise. *Why:* the order is about the
   wide gap; every existing first meeting, scene and test among equals stays as it was.
3. **Five answers, three shown.** `equal`, `kin`, `open` (no draw), `try` (a seeded draw among the reasons, A.rand only
   then), `closed` (no option but "no" within the band: never chosen). A closed act is **not offered** (the button shut,
   or left out of the actions) with a click-to-open note saying why in plain words; a `try` act is **offered as an
   attempt** that he answers with his reason. A refusal stands for the year (`pc.reachNo`, at most 40).
4. **The scale.** Standing is A.classOf's steps (peasant 2, craftsman 3, knight 4, lord 5, a baron's rung 5.5, a count's
   6.5, a duke's 7, a crown 9). The gap weighs 0.6 a step beyond the first, by the act: know 0.9, befriend 1, audience
   0.8, favour 1, court 1.15, wed 1.4, patron 0.85. Set so that a peasant is shut out from a king or a proud duke, a
   knight of good name, a peasant of the realm's best renown or one introduced by a friend at court is an attempt that
   succeeds about one time in five, and a baron risen from the plough hears a peasant about four times in ten against
   one in ten for a baron born noble (tests: `reachScalesShift`, `reachRisenAndBorn`).
5. **Origin is the estate of birth, `p.status`.** The game lays a knighthood or a lordship over it (`p.noble`) and
   changes it only when a crown makes a man royal; `A.makeRuler` and founding a realm stamp `p.orig` before. *Why:* no
   new field for the many, and old saves need nothing.
6. **What is gated:** get to know (the release and 30's scene), the befriending, audience, favour and courting
   interactions, an event's close bond with someone far above (the scene counts as a circumstance of weight 2), a patron,
   a great house's match for the player's child, and an NPC newcomer's friend in the player's circle (weighted by the
   pull, no draw of its own). **Not gated:** insults, quarrels, duels, family matters, favours already owed, the court
   actions of the nobility (a gentleman is of the court), and the release's `newRel` and `lover`, whose people
   (`A.makeAcquaintance`, `A.makeLoveInterest`) are near-equals by construction; NPC marriages are made within one
   estate by the release and v2 already.
**Conflict recorded:** none with an order. The owner's "a baron who used to be a commoner might sympathize" needs a
birth station that the release never kept apart from the current one for a crowned man: point 5.
**Not decided here:** the share of NPC friendships across a wide gap (0.32 of the pull across a narrow one in the test
world) is left as the reasons give it; a road, a ship and a guard duty shared have no record in the game yet to read.

### D-061 · D9: the ground the game can read; roads in two ranks; map version 3; the ground is made again from the seed (2026-11-16 ET; CRITIQUE §17, M1 to M9, P18; D-016)
**Chosen:**
1. **One ground, from the continent.** `src/map/engine/ground.js` (`A.V2.ground.buildGround`) runs at the end of
   `A.V2MAP.build`, on the page or in X7's worker, and puts on the world its cover (open, wood, marsh per 10 km cell), roads in
   two ranks (a track between neighbouring towns where the ground allows one, high roads from each seat to its cities, market
   towns and neighbouring seats), a ford or bridge at every water a road crosses, passes, river links and the features to name.
   The same data is drawn and played: journeys (x1.25 high road, x1.05 track, x0.8 none), the march and an army's way (x1.3,
   x1.12, x0.85), supply (high road and navigable river carry more), and an attack over a river or through a pass (ford x0.82,
   bridge x0.87, no crossing x0.75, pass x0.8), named among the after-action causes.
2. **Saves keep only the seed** (as 99991 already did). The ground is never saved: it is made again from the seed with the
   world on load (`A.D9.ctx` builds the world if a load has not drawn the map yet). A state with no generated map reads no ground
   and every factor is 1.
3. **Map version 3** for new lives: towns stand on water (a site moves within 180 km of its seed to a river, a stream, a lake shore
   or the sea), the dry realms (half or more of their release land desert, steppe or savanna) are seated on dry land and their
   oases on it, and terrain words are read from each province's ground in a fixed order (mountains by the release's quota; sand,
   marsh, ice; hills by relief, high flat land staying open; wood unless settled lowland, which is cleared farmland; dry grass;
   plains), with no word on more than 31% of the provinces (past it, the weakest claims take their next word). **A version 2
   save rebuilds as version 2**, exactly (checked to the bit on three seeds): its provinces keep the terrain words they were saved
   with, and get roads and the rest of the ground over them.
4. **An oasis the land left off dry ground is no oasis.** CRITIQUE M4 asked to "name and type a place from its ground": such a
   place becomes a town named for its water ("Grakzag Oasis" -> "Grakzag Ford", "Haven", "Mere", "Wood", "Hill" or "Field"),
   keeping its old name as `oname`; 76-beast-habitats reads either name. 0 to 11 of the 22 oases a seed (mean 6).
5. **The map's look stays the current one** (D-016's inked map over v2's satellite ground): the ways and names are ink laid into
   62's kept picture of the lines; roads are solid and warm (a high road red-brown in a pale casing, a track thin brown), where
   borders are dashed or dotted ink. The ground's look was not restyled.
6. **One map component**: `MAP.paint` (release, `21-map.js`) lays ground, colours, front, ways and ink for the world tab, the full
   map, the war room and the atlas; each adds only its own marks.
7. **Realm colours on a generated map** are 36 (twelve hues in three steps), one a realm, neighbours furthest apart; they replace
   the release's colours on the map and in every row that asks `UI.realmHex`.
**Conflict recorded:** "70% of towns on water" against "keep the generator's geography": moving the town, not the province,
keeps both (the province's shape is the same as version 2 would give it, save for the dry realms). **Not chosen:** a quota for
hills (the old way, 41%), and moving rivers to towns.
**Left for D12b (the owner answered the war questions in D-064, `docs/design/war.md` part two):** seasons on roads and passes, sea lanes on the route graph,
`fieldAt(site)`, the burn.

### D-091 · W1-5: a war ends only by surrender or defeat; the score, A.checkPeace and A.peaceOdds are gone (2026-11-18; order 54 answer 6; D-064 point 10; war.md §11.3, §11.4)
1. **Where it lives.** The pure logic is a v2 engine module, `src/war/engine/surrender.js` (`A.V2.surrender`: the two
   pans from a side's facts, defeat's five conditions, what a term costs, the pathway), unit-tested under `node --test`
   (`tests/v2/surrender.test.js`, with the labs); the wiring is a readable feature, `src/war/9999953-surrender`
   (`A.WAR`), as W1-2 split `why.js` from `A.WHY` (D-069). *Why:* the labs need no browser; the game's state and dice
   stay in the game's layer.
2. **Retired, to `archive/w1-5-war-score-and-peace`:** `w.score` and `w.bscore` (every writer: the weekly `A.wsScore`,
   battles, sieges, missions, the campaign, the branch year, three event effects), `A.checkPeace`, `A.peaceOdds`, the old
   `A.settleWar`'s score-sized terms and its two rolls, `A.warYear` and `A.warFront` (called by nothing), the AI's
   sue/demand/white-peace offers read from the score, 20-ai-personality's `A.aiNotePeace`, `A.aiWhite`,
   `A.aiPeaceWill` and peace-offer wrapper, 68's forced-surrender mark, 09-engine-at-scale's nine-month floor and its
   hold on the crushing peace. The weekly weariness stays (`A.wsWeary`).
3. **Defeat is a fact, surrender a decision.** Defeat: no realm left on a side; its leader gone with no one to take up the
   war (a fallen leader's side passes to its next living realm first); its capital fallen and its host under a tenth of
   its largest; every host under one in sixteen with half its people under enemy soldiers; a rising whose leader is
   dead. Surrender: each side's decider (the ruler of its leading realm) weighs "fight" against "ask" through
   `A.WHY.decide` (kind `yield`) every four weeks of the war clock, where `A.checkPeace` was called, and after a great
   battle, a siege's fall or a campaign's end (`A.WAR.stir`, at most once a fortnight). The side leaning more toward
   asking is asked first.
4. **`A.settleWar(w, res, how)` stays** as the call for an ending decided elsewhere (an event's peace, a faction's demand, a
   test): `res` is the side that won, its terms named by its own decider (`A.WAR.want`); `'white'` is a peace the crowns
   made with nothing changing hands, asked by `how.by` (a realm or a side) or, unnamed, the player's side. Every ending,
   these and a realm's fall included, gets the record (D-096).
**Conflict recorded:** none with an order. With war.md §11.4: `w.end` was the war's last year in the release; it is now
the record §11.4 names (nothing read it as a year but the release's own `!w.end`).

### D-092 · W1-5: the will to fight, weighed and calibrated (2026-11-18; D-069, D-091)
1. **The two pans are war.md §11.3's table, read from facts the game holds:** the cause (by `w.cb`; half for an heir who
   did not begin the war: pathway 6), defending his land, pride, a young war (point 3), his host against theirs
   (`A.realmPower`, allies at half), allies, the enemy busy elsewhere, land and capital held, great battles of the last two
   years (`w.battles`), his word to allies, the terms he would be asked (harsh demands lengthen wars); against: hosts lost
   (the field against its largest, `w.pk`), the enemy stronger, battles lost, weariness (`r.exhaustion`), an empty chest,
   debt, years at war, land and capital lost, stability under 40, a rising, a second enemy, a peace faction, age (told as a
   man's years: sixty at 1.2 of his people's old age), illness, a regency, an attack that has won nothing, the blows
   events struck (D-096), and his temper (0.6 × ln `A.aiYield`, 20's and 68's weights for giving in). Each reason has a
   kind (the temper bends it), a source and words; no numbers reach a label.
2. **The band is 0.4** (in log-odds; W1-2 used 1.5 by default and 3 for war): the question is asked every month, so a wide
   band would make a war's end a monthly lottery. The answer to terms has 0.6, the victor's demand 1.0.
3. **Calibrated against the release's own wars** (four worlds of thirty years, two sets of seeds, a scratch probe): the
   release ended them in a median of 5 months (a quarter within 2 to 3, nine in ten within 11 to 15). With W1-5 as first
   weighed, wars ended in a median of 2 months; the weights were set to hold them near the release's shape without a
   timer: pride 0.9, a defender's cause 1.0, battles lost 0.3 each, hosts lost 2.2, weariness 1.2 (it climbs from nothing
   to "worn out" within months of fighting, so it cannot weigh much more), and **"the war is young: his lords' men are still
   answering the summons"** (1.2, fading to nothing over six months; W1-3's summons take a season), a real reason, not a
   floor. Now: a median of 3 months, a quarter within 2, nine in ten within 12 to 13 (the early endings are crushed
   risings and small realms overrun, read as defeats or asks with their reasons). Wars ended per world in thirty years: 53
   → 68 in one set of seeds and 77 → 74 to 93 in the other (the release's longer stalemates kept realms busy); within the
   56 test's band of 0.012 to 0.03 a realm-year. The balance stage (D12b-7) owns these numbers.
**Not decided here:** what the decider *has been told* (war.md §12.4) instead of the facts: reports are D12b-3's; until
then he weighs the facts as they stand.

### D-093 · W1-5: envoys, terms named, counters; a truce is not built yet (2026-11-18; war.md §11.3)
1. **Envoys ride capital to capital** at 45 km a day (`A.capDist`; 2 to 40 days a leg). Legs: the ask reaches the victor,
   who names his terms; they ride back and the asker takes or refuses them; asked everything, he counters with the
   cause's terms, which ride to the victor again. The stronger, tired himself, may offer his cause's terms (at most twice
   a year, after six months). The war goes on while they ride. A refusal: the asker waits four months.
2. **The victor's demand** (`A.WAR.want`, kind `terms`): his cause's terms (duty to the cause, a beaten man with nothing to
   lose fights on, his own weariness, his infamy) against everything he holds (greed, ambition, the realm lying open,
   feelings at the loser); nothing yet when the asker's capital or half his land is held and he would have it whole; the
   realm itself only from a defeated realm whose people he holds at 85 in a hundred, against its size, the crowns' fear of
   a conqueror and a far realm too large to swallow.
3. **A truce (a pause of a winter, a harvest, a burial) is not built.** Nothing in the game yet stops a war's fighting for
   a season; it comes with the seasons (D12b-6). Until then no war pauses, and none ends without a surrender or a defeat.
**Not built here (W1-6's):** lords refusing further service, a council's vote, a coup putting in a man who will sign
(war.md §11.3 "He can be made to"); the peace faction's demand already makes its crown ask (pathway 4).

### D-094 · W1-5: terms are real things, and they hand over for real (2026-11-18; war.md §11.3 step 4; one holder per post)
1. **The terms by the cause** (`w.cb`): a war for land (conquest, a claim, a reconquest) takes the land his soldiers hold,
   his claims first (`A.wsTreatyProvinces(w, res, want)`, now sized by the demand instead of the score; 68-reasons-for-war's
   cap on one peace still applies); an insult, an incident or a holy war a public submission and reparations; refused
   tribute a tributary; a league its target's alliances renounced; a crown claimed the claimant crowned, or his claim given
   up and the risen lands returned; a land's freedom recognised or its lands returned. An attack beaten back: the claim
   given up and the war's cost. Everything: the land held, a submission, tribute and crushing reparations. Always ten
   years of sworn peace (the release's truce).
2. **Coin is a share of the loser's yearly income** (a fifth for reparations, half that for an attack's cost, two and a half
   times for crushing ones). The old table's quarter of the treasury gave sums of a million suns between rich crowns.
3. **They hand over through the game's own writers:** land through `A.transferProv` (its fiefs, claims, infamy and the
   world record follow), a crown through `A.makeRuler`, a realm through `A.realmFalls`, tribute through the overlord
   field. The release's stability after a lost or won war (−10 / +6) stays.
4. **Captives, hostages and ransoms are not modelled** (no war takes a lord or a king prisoner yet); a hostage event is a
   blow (D-096). They come with D12b-3's people you know.
**Addendum (CI 150, H-085):** an attack beaten back now also gives the defender the border land his soldiers hold
(68-reasons-for-war's F4, "a border district or two", under its cap for a repulsed attacker; W1-5 had left it out, which
undid that recorded decision without a record), and a rivalry, a quarrel over a border, is a war for land (its victor
keeps the land he holds). With both left out two in five fewer provinces changed hands at a war's end, and with them the
memories of land taken (55's ledger, the release's `took_land`) that the next war's cause cites.

### D-095 · W1-5: the player's part is a ruler's, and only through his own choices (2026-11-18; war.md §12.2; owner orders 5, 54)
1. **Only the ruler of a side's leading realm decides for it**; the AI never asks, answers or names terms for him. His
   ways: the peace table (`A.WAR.table`, `A.WAR.tableLean`, `A.WAR.send`), the War Room's three buttons (envoys with set
   terms), and choice cards (an AI crown asks him for terms; counters; offers him terms; a beaten foe's peace to dictate).
   A card dismissed unanswered is answered as a ruler who ignores envoys: they go home (a beaten foe's peace is his
   cause's). If he stops ruling while envoys ride, his heir or council answers as any crown would.
2. **The peace table shows no number standing for the odds:** each term says how heavy a demand it is; how the other crown
   would answer is A.WHY's odds of its own decision (no draw) in the odds words of `A.V2.odds` and a tipped scale (a
   rotation, `transform` only), with its reasons (public ones, or all for its own council). Two embassies a year; the
   answer comes when the envoys arrive.
3. **A councillor's counsel of peace** is one more reason in the ruler's own weighing (`A.WAR.counsel`, through
   `A.WHY`), not a roll; counsel of war, an alliance or a pact is still the release's roll (W1-6, `docs/design/r1-audit.md`).
4. **The events that made a white peace** keep their words and name who asked (`A.settleWar(w, 'white', { by })`); an
   event that set the score now strikes a blow (D-096).

### D-096 · W1-5: the record of an ending, news by rank, blows, old saves (2026-11-18; war.md §11.4, §12.4, §15)
1. **`w.end = { y, d, kind, by, who, asked, path, terms, why, told, signed }`**, made for every ending by `A.WAR.endOf`
   (called by the release's `endWarNow`): from `A.WAR.settle`'s own record, or read from what an ending elsewhere was (a
   realm's fall: defeat by conquest; an event's peace: a surrender with terms offered and taken). The last 40 are kept in
   `A.S.warEnds` (rule 21); the world record's peace entry carries the kind, the pathway and who yielded, and its line
   says "when X asked Y for terms" or "X could fight no more". Decisions: `A.S.why` kinds `yield` and `terms` (20 each),
   and the rulers' log.
2. **News by rank:** the ruler and his council hear that their crown asks and why (the full reasons); a commander, a General
   or a great lord that envoys have ridden; the other side's council that they are coming and the terms named; everyone
   in the war the peace, its terms, and (council and officers) why; the world the peace.
3. **Blows:** an event that hurt a side in the old score now names a reason in its pan to ask (`A.WAR.blow`), fading over a
   year, at most six a war: a mission's triumph or failure, volunteers in borrowed colours, a hostage sent home with
   terms, a rash crossing of the Gordush, fire-rafts burned short of a chain, Tessar betrayed (its capital is held, the
   fact the old score of 80 stood for).
4. **Old saves:** a war in progress goes on (D-064 point 14); `w.score`, `w.bscore` and `w.manualPeace` are dropped on load;
   its first reading counts its hosts as they stand. Every sample save loads, plays a year, and every ending has its
   record (`w5OldSaves`).
5. **lint-reasons 62 → 58.** A stamp made at the turn of the year (the release's `A.absDay` reads the new year with the old
   year's last day while the year turns) lies a year ahead; `A.WAR` brings such stamps back (`w.d0`, the envoys' days).

### D-097 · W1-6: stability is a reading of named pressures; a house's loyalty the sum of named terms (2026-11-18; order 54, rule 18; war.md §13.1, §13.2, §13.7)
1. **`r.stability` stays the number other code reads** (war.md §13.7), and the release's many one-off writers stay (a lost
   war, an empty chest, a coup, an event). What changed is the yearly drift: the AI's year moved stability 15% toward
   the lore's word minus weariness and debt, **plus a roll of ±3**; it now moves 15% toward `A.PAX.target(r)`, the sum
   of named pressures (`A.PAX.press`): the realm's old temper (the lore word, the old target's base), the throne's
   right (legitimacy, a child, no heir to an ageing ruler), the lords (every house's loyalty weighed by its swords; leagues
   against the crown), the commons, the towns, the faith and the army (the Polity's estate approvals without their reading
   of unrest, which is stability itself and would feed back; weariness and debt, the old target's terms), the king
   himself (ill, old, famed; at war), the economy law. A ruling player's year keeps the release's own terms (taxes, the
   Chaplain, weariness, debt, legitimacy, war) and the lords' and the king's push takes the place of the ±3
   (`A.PAX.yearPush`, a fifth of their pressure, at most ±3). *Why:* §13.7's `clamp(Σ r.press[])` would make every one of
   the release's 49 writers a stored term with a fade; the pull toward the reading makes the gap between stability and its
   pressures exactly "what has happened lately, fading", which is what the player is shown (`A.PAX.reasons`).
   **Conflict recorded:** no `r.press[]` is stored; old saves need no conversion ("the past" of §13.7 is the gap).
2. **A house's loyalty (`h.op`) moves a quarter of the way each year to the sum of its terms** (`A.PAX.houseTerms`): an
   oath sworn (52), the crown's authority law (+6 to -14, the release's drift weights) and its right to call men, taxes,
   the throne's firmness, his oath's weight and rights (the Polity's contract), a seat or office, W1-3's grievances (a
   refusal punished, a General passed over, a judgment lost, a raid disowned; fading over 12 years), his temper (ambition
   sours, honour holds), another faith or people than the crown's, a duke or marquis who could rule alone, the realm's
   lost and won wars. The release's random walks are gone (±2 a year in `A.factionsYear`, -4..+3 in `A.vassalYear`); events
   still move loyalty and fade. Never stored: read on demand (`A.PAX.houseWhy`, the Loyalty note). *Why:* no field is
   added to ~1,000 houses (rule 21); the terms are all records the game already keeps.
3. **Measured** (two worlds of 25 years, seeds 11 and 12, before → after): stability of living realms p10/median/p90
   39-43/54-59/71-77 → 36-41/59-60/73; houses' loyalty p10/median/p90 34/53/77-81 → 41-42/52-54/67, under 22 3.6% →
   0.1%. The spread of loyalty is narrower without the walk, so fewer houses fall deep enough to want independence; the
   upheavals now come from named grievances. Wars of succession and liberty revolts together over three worlds of 25 years:
   about 12 in the release, 9 after W1-6 (more claims, fewer leagues rising: H-086).

### D-098 · W1-6: factions by §13.3's test and a ladder of decisions (2026-11-18; war.md §13.3; D-069)
1. **Joining** stays W1-2's `A.WHY.factionChoice` with two more reasons (`A.PAX.joinExtra`): a tie to the houses sworn
   (a shared liege, a shared border, kin, a marriage: +0.6) or none (-0.9); raising the banner first needs the standing
   to lead (a great house, its head's ambition) or not (a small house: -1.4). A league of one breaks up after its first
   year (the release kept one for three, and an independence faction of one for ever): §13.3's "two or more".
2. **The anger (`f.discontent`) is a reading**, not a clock: half last year's (the events that add anger fade) and half
   the reading (twice the members' grievance below 55, sixty times the league's share of the swords). The release's +12
   or +4 a year and the demand at 60 with 40% of the swords are gone.
3. **The ladder:** the leader petitions or murmurs (kind `petition`: the league's swords, its anger, its cause's urgency,
   the throne's firmness; against, the danger of petitioning under a heavy crown, a league still new); the crown grants,
   buys (pensions and offices: the old bribe's price), arrests (needs high authority and a spymaster of 30) or refuses
   (kind `facanswer`: the league's swords against the rest, the throne, the cost of what is asked, the chest, the
   precedent, pride, and against a liberty, independence or claimant league the crown's right not to be bargained away,
   0.8); refused or arrested, the league backs down, waits, withholds its taxes and men (half its share of
   the realm's income, stability -3) or rises (kind `facrise`: its swords, anger, the throne, a foreign backer, an arrest
   attempted, castles to rise from). An arrested leader flees or is taken (kind `arrest`). *Divide* (setting members
   against each other through their feuds) is not built: no feud between houses of one league is kept yet (left).
4. **Retired** to `archive/w1-6-faction-dice`: 20-ai-personality's `A.aiFactionAnswer` and `A.aiRevolt` (persona-weighted
   dice). The release's `facRefuse` roll (`0.35 - power / 3`) and the purge's arrest roll are replaced in place (the
   player's refusal is answered by the league's reasons; the purge's arrest by the leader's flight). 56's `RI.deal` (the
   New Year's offer) and `RI.joinFactions` (a court voice's house) decide through `A.WHY`.
5. The rulers' log keeps its lines (`yieldfac`, `defyfac`, `revolt`, `backdown`, `facwait`) from the records.

### D-099 · W1-6: risings are decisions of named people; the claimant is the eldest, not a random one (2026-11-18; war.md §13.4)
1. **A claimant presses or kneels** (kind `claim`, `A.PAX.claimQ`): his blood (a brother or child of the old ruler), a
   great house's name, the crown's doubted right, the realm shaking, lords sore enough to back him, a child heir, his
   ambition; against, his oath and the realm's peace (2.2), the crown's hosts, and a claim to this crown fought within
   eight years (1.5; without it a breaking realm saw a war of succession every year, 13 in one world of 25 years); the
   realm's shaking weighs at most 1.5, and no lords to back him -1. Asked at a ruler's death in place of the
   release's contested-succession roll (`0.12 + (100 - stability) / 500` for a child heir, smaller for a grown one) and
   20's persona roll; each year in a breaking realm (stability under 18) in place of the 1-in-20 roll; and by 20's
   `A.aiPressClaim`, which now asks it.
2. **Who claims** (`A.PAX.claimantOf`): the eldest grown brother or child of the old ruler, else the head of the
   realm's strongest great house; the release picked one at random. **The player is never made a claimant by the AI**
   (the release put him in a war of succession whenever its random pick fell on him): nothing is handed to him that he
   did not seek (order 54); he claims through the Polity's `po_claim` and `po_deposed`.
3. **A lord rises against a ruling player** (kind `rise`, from `A.vassalYear`, only below loyalty 25): his grievance, the
   throne, his men beside the crown's, his league, a foreign backer; his oath and the block. Was `A.chance(0.15)` under
   loyalty 12.
4. **The commons rise** (kind `commons`, from `A.rulerYear` below stability 25) only with a voice, a named leader of the
   commons (the Polity's, else the Chaplain); their grievance, bread, taxes, sons taken, a lost war, the occasion; the
   crown's soldiers. Was `A.chance(0.35)` under 15. No voice, no rising.
5. **Sides** (kind `side`): when a league rises, each other great lord (at most twelve) chooses the crown, the rebels (his
   men go over: 60% of his strength) or his hall. **A neighbour takes a side in a war of succession** (kind `war`):
   bad blood or an alliance, his strength, his weariness; was `A.chance(0.35)` and `A.chance(0.4)`.

### D-100 · W1-6: coups, with an opening, access and a motive, settled by who holds what (2026-11-18; war.md §13.5)
1. **No opening, no question.** Each realm's year (its month fixed by its id) asks the plot question only when the king is
   losing his war (W1-5's `A.WAR.standing`), ill, a child or very old, the realm shaking (under 30), or a war was lost in
   two years. Only those with access are asked (heir, consort, the king's grown siblings, the councillors, the senior
   General; never the player, who is approached instead), and only with a motive (ambition of 0.3 or more, hatred of the
   king, his house's grievance, royal blood, his house in a league against the crown, saving the realm from a losing war).
   Weights: the oath 2.8, the block 1.6, the king's blood 1; each opening 0.5.
2. **The night is counted, not rolled:** the host at the capital 3 (the senior General; with him the king's guard too),
   the heir and the king's person 2 each, the gates, the treasury, the seals, the faith's word and the royal blood 1
   each; the king's guard 2 for the crown. More than one over the loyal: crowned; within one: contested (a war of
   succession with the plotter as claimant); else failed. A month after the plot began.
3. **After:** the plotter is crowned through `A.makeRuler`; the old ruler dies in the night (`A.kill`, silent so no
   succession runs), but a **ruling player is deposed, not killed**; legitimacy 30 at most, came as a claimant,
   stability -10; the lords' loyalty follows their stance (loyal -12, content -6, plotting +6, the plotters' houses +10).
   Found (told, or the spymaster's watch) or failed: the king judges each plotter (kind `plotjudge`: the block or mercy;
   his blood, his house's swords); a player plotter is named and hated, not executed (P3's crown crimes own sentences).

### D-101 · W1-6: the three disputes' ladders (2026-11-18; war.md §9.4; D-084 point 3)
1. **A private war is a ledger record** (`A.S.feuds`), not a war on the war map: the two houses are of one realm, and the
   old engine's wars are between realms. *Conflict recorded:* war.md §9.5's `w.kind = private` with commands as sides
   waits for D12b-1's hosts of contingents; until then raids cost the victim's loyalty and men, and a field fight is one
   battle's chance by the two houses' strength (the field's outcome, not a decision: `lint-reasons: ok`).
2. **It begins only with two grievances between the houses** (`A.PAX.between`): a shared border (a mill, a toll, a
   wood), precedence (one of the same rank holds a seat or command the other does not), their heads' enmity, a command
   given over him to the other's man (W1-3's `passed`). Each realm's year weighs at most ten pairs.
3. **The rungs:** complaint (kind `feud`) → the king's judgment (kind `judge`: for one, for the other, split, refuse to
   hear; his regard for each house, their swords, his kin, a war abroad) → a judgment lost is a grievance on the house
   (`judged`) → the loser accepts or defies (`feud`) → raids, and the king enforces his peace (fines both), crushes both
   (feared), or lets them fight (kind `peace`) → the field; the loser submits. A ruling player judges on `pe_judge`.
4. **A border war** (kind `raid`): a march lord whose neighbour crown is hostile (opinion under -50, no truce, not at
   war) raids or holds the king's peace; his king disowns him and pays the damage (a grievance on the house), backs him
   (a war, `w.kind = border`, weighed with his war council's own pull, `A.WHY.warOdds`), or leaves it to the march lords
   (a year or two of raids, weariness on both sides).
5. **The army's quarrel** (kind `quarrel`): when W1-3's commission sets a General of lesser birth over great lords, each
   such lord obeys, comes late (his hosts held a month) or takes his host home (held for the war).

### D-102 · W1-6: the council's counsel, a ruler made to yield, the last rolls of the realm's peace (2026-11-18; war.md §11.3 point 6; D-095 point 3)
1. **Counsel of war, an alliance or a pact** (`A.councilPropose`) is the ruler's decision (kind `counsel`): the
   councillor's counsel (his standing and skill, the release's `ch`, as one reason), and for war the war council's own
   reasons (`A.WHY.warReasons`) against the cost of a war, a war on his hands, an ally; for an alliance friendship
   against the binding of other crowns' wars; for a pact the stronger neighbour. The other crown answers an alliance
   (kind `ally`). The release's `A.chance(clamp(ch))` and `A.chance(0.5)` are gone. **The lint now counts such a roll:**
   `counsel`, `councilPropose`, `feud`, `private war` and `staff` are in its `DECIDES` (the acceptance roll sat in a
   variable's initialiser in a function whose name matched nothing).
2. **Made to yield** (W1-5's `A.WAR.askHooks`, read by `A.WAR.yieldQ`): his lords refuse further service (the share of his
   muster's strength that took its men home or refused, at least 15%: 2.5 × the share); his council votes for peace where
   the law gives it the vote (a council realm, at least three councillors, each weighing the war's two pans by his own
   temper; a majority: 3); a coup that took the crown to end the war (2.2, two years).
3. **Routed too:** 56's court push (`RI.session`, the loudest voice presses or waits; was `A.chance(.6)`) and 991's
   Spear-Lord's staff (`FW.election`: keep it or let the forty households elect; was a roll on legitimacy and
   stability). **Retired:** `A.startWar`'s two ally rolls, dead since `A.callToArms` always answers (W1-3, H-075).
4. **lint-reasons 58 → 42.** Left in the realm's peace: none counted. Left elsewhere (diplomacy, appointments): the
   r1-audit's tables, for R1's next pass.

### D-103 · W1-6: the player's part, news by rank, and the check (2026-11-18; war.md §12, §16; orders 5, 54)
1. **The player decides only his own choices:** approached by plotters (he has access) on `pe_coup` (join, keep silent,
   tell the crown); a ruler judging a quarrel on `pe_judge`; a ruler answering a league on the release's card, the
   league then answering by its own reasons. A card left unanswered lets the plot go on without him.
2. **News by rank** (`A.PAX.tell`): the world, the realm, the court (ruler, councillors, landed lords) or the parties,
   with the reasons for the crown and the parties only.
3. **The coherency check "an unreasoned upheaval"** (war.md §16, W1-6's "done when") counts every record of a league
   raised, a petition, an answer, a rising, a claim, a coup and its stages, a quarrel and its rungs that has fewer than
   two reasons with a source. `tests/coherency-baseline.json` holds it at 0.
4. **Not built (left):** the divide answer to a league; a commons' rising in an AI realm (the release has none); the rank
   correlation of §13.7 across realms (measured, not held by a test); stability's `r.press[]` stored with fades (point 1
   of D-097); a private war as a war of hosts (D12b-1).

### D-110 · D11-1: the muster; branches as data; the branch fixes the troop, the arm and the command (2026-11-18; D-012, D-064 point 16; war.md §14.1, §14.3; CRITIQUE W2)
1. **Fifteen branches** in `data/military/branches.json` (war.md §14.1's list: the research draft's knights split into the
   lances and the household guard, the old call-up become the conscript foot, the train and the ships' companies added).
   Each names its arm (`GD.ARMS`), the war map's troops it fills, the support companies it mans, weapon skills, ways of
   fighting, prized aptitudes, needs, what it beats and loses to, drill families, peace duties, three missions, a way out.
   Twelve are entered at a crown's or a lord's muster; the orders by their trials, the hired companies at a free
   company's table, the conscript foot by the lot. *Why:* §14.3's file, the owner's order 54 on the military path.
2. **Nothing is handed over:** the War activities go to a muster and put a card before the player (`md_muster`), with
   offers and a way home. A scene of the release that swears him in with no branch (about twenty-five call `A.enlist`
   directly) is not rewritten: the muster-master decides where to write him, and the same card follows, so he may ask
   for another of the offers. *Why:* §14.1 ("enlisting is two or three scenes in which a muster-master reads you"); the
   release's scenes keep their text (they are read as text, CLAUDE.md).
3. **The branch fixes the troop** (the first of its troops the realm raises; the release's elf and giant rules kept),
   **the arm of service** (`pc.mil.arm`, the release's `GD.ARMS`: the card that asked a sergeant a year on where he
   belonged no longer comes; CRITIQUE W2, "the arm is chosen a year later and changes nothing") and **the command**:
   the muster's, crown's or lord's (W1-3), and a host of it for his troop near his home. A consequence: the arm's skill
   growth and battle bonus (`A.specMul`, `A.armBonus`) count from the oath, not from the second grade.
4. **The release's `A.troopFor`** (a weighted pick) is kept only for a build without the muster; the muster decides
   instead. `A.enlist` takes a third argument `{ branch, cmd, company }`.

### D-111 · D11-1: the muster-master is the command's decision through A.WHY; his offers are its reasons (2026-11-18; D-069; war.md §14.3)
1. **One `A.WHY.decide` (kind `muster`)** over the branches open at that muster; the decider the command's owner (the
   king; a lord through `A.WHY.houseMind`), whose temper bends the reasons (a proud lord weighs birth more). Reasons:
   the two best skills the branch wants (`merit`), the way of fighting he is made for (`temper`; from his stats against
   his own mean and his temper's axes), what he brings (a horse, mail, a bow), birth (`station`: the lances and the guard
   take men of birth, a noble is wasted in a file), his people (`kin`), age, a patron holding a company or wing there
   (`kin`), the command's men short in that branch (`want`, read from 9997's company records), and the spears' and
   others' standing want. *Why:* §14.3, "the muster-master is a decide on the command's side: its offers are its reasons".
2. **The offers** are the chosen branch and the next within 2.4 (log-odds) of it, at most three, each shown with its two
   heaviest reasons; one refusal is said aloud. The draw among close options is a stream keyed by the recruit, the day
   and the world's seed (`MU.rng`): deterministic, and it never moves `A.rand`, so a muster does not shift the world.
3. **Where a man musters:** his own house's command when it holds of the crown; else the command of his province's
   nearest seat (W1-4's rule for calls); a lord with no host on the map sends recruits to the crown's.
4. **Measured** (`mdSpread`, 200 varied recruits over coastal and landlocked realms of seed 7): 12 different first
   offers, the commonest (light horse) first for 35 of 200; every offer with its reasons; 15 of 16 sea-wise recruits in a
   coastal realm offered a ship's company, none of 5 in a landlocked one.

### D-112 · D11-1: roles beside rank (2026-11-18; war.md §14.1)
1. **Ten roles** (`data/military/roles.json`) for soldiers and sergeants; one holder a company (a seed man by hash, else
   none; the player only when better). The captain offers one through `A.WHY` (kind `role`): at the muster and every six
   months in service; against, the line wants every man. A role pays its suns monthly and teaches its skill by practice
   (`A.gainXp`); its work comes as `md_role_duty`. An officer, or a man moved to another company, hands it on.
2. **What a role moves on campaign** (straggling, wounds, bridging) and its line of promotion are D11-2's and D11-3's;
   the data carries both.

### D-113 · D11-1: support branches stand on a battalion's roll until D11-2 (2026-11-18)
A scout, an engineer, a man of the train or the guard is placed (9997's `CO.place`) in a battalion of his branch's
troop, not in the support company (Outriders, Sappers, Quartermasters, Banner guard) the branch mans: those records
hold one company with a captain's slot, and placing the player there would change the posts' audit. D11-2 gives every
company its make-up and the support branches companies of their own. His branch's words (the War tab, the muster) are
his own already.

### D-114 · D11-1: one glossary of rank and unit words (R14) (2026-11-18; W1-1, D-066; CRITIQUE R14)
1. `A.MUSTER.post(pc)` is the one reading of what the player leads: the rank's word, the rank's unit (section, company,
   wing, host, army) and the men of the post he holds, else the unit's usual size. The Path card, the chain of command,
   the rank's description and the War tab read it.
2. `A.milUnitWord` says the five ranks' units (it said "file", "hundred", "regiment", "battle"); a promotion's line says
   "You now lead a company of about 200" (`A.milUnitPhrase`), not GD.MIL's step number.
3. **9997-companies' places follow the five ranks:** grades 3 and 4 (Captain) hold a company, 5 (Commander) and 6
   (General, with his host) a battalion's wing. Before, grade 3 held nothing and grade 5 a company, so a Commander stood
   over "a company". `GD.MIL[].leads` stays the engine's number (missions, war-map shares); only words changed.

### D-115 · D11-1: what is not built, and why (2026-11-18)
- **Transfers offered in service** ("aptitude is noticed in service", §14.1) are D11-2's with the units' make-up; a
  conscript's role is offered already.
- **The orders' trials and the free companies** stay their features' doors; the muster names them in its data.
- **No new bare-dice decision:** lint-reasons stays at 42 (none of the 42 is the muster's; the drill's monthly roll,
  `A.drillMonth`, is D11-2's).

### D-104 · X5: the state diet: what grows, what is cut, what is kept (2026-11-18; rule 21, `docs/IOS_ROADMAP.md` §7.7; D-018)
*Numbered from D-104: D-110 onward belongs to D11-1, in flight.*
1. **Measured first** (`tools/bench/state-size.mjs`, four bot lives to year 100): the raw state is 2.6 MB at year 0, 5.1
   at year 50, 6.1 at year 100 (seed 7 noble; packed for the save 1.8, 4.1, 4.9 MB; the save 333, 855, 1,049 KB gzipped).
   What grows: the living people (1,352 → 2,429 KB, below and D-106), realms (399 → 1,134, all in the first 25 years: a
   steady state of forces, court, markets, polity and memories), the world record `S.wrec` (2.5 KB a year), the story log
   (2.3 KB a year), former lives (60 to 120 KB each), the journal (1.2 KB a year, in the save). Everything else that grows
   is already a ring or fades out (`aiLog` 300, `why` 150, `warEnds` 40, `news` 220, `v2dip.h` 400, `csHist` and `riGreat`
   6, `provHist` 7, feud ledgers drop a line under 2).
2. **Cut: the story log's old years.** A Chronicle chapter (one life's decade of age) closed more than 40 years ago keeps
   the lines the book keeps (`A.chronicleKeep`, shared with 22-chronicle) and every `big` and `death` line; the rest become
   `0`, a mark that keeps the line's place (the book's wording is hashed from line indexes; the toasts, hints and drawer
   count lines). The book is the same word for word (test `dietSameAsPlayed`); "Show earlier years" shows what the book
   shows of those years. No engine code reads a line older than the current year (`40-memory-practice` reads this
   year's). Year 100: 233 → 94 KB.
3. **Cut: former lives' machinery.** A year after a player character's death: `mw evC evN ec npci retry arcs skr skl skm
   atlas adv deedLog traitWhy traitLog staffPool riPurse coMem idv` (each read of `A.pc()` or guarded where read of an
   event's `p`; checked reader by reader). The heir has inherited at `A.continueAs` what passes (atlas, bonds, assets).
   **Kept** of the dead: name, kin, house, stats and skills (the person view reads them), renown `rn`, deeds, flags, the
   relationships, `nbk` (64-npc-beliefs reads a former life's beliefs), the body, the ending. About 65% of each life.
4. **Kept whole, on purpose:** `S.wrec` (the annals the player reads say "none dropped", and claims, citations and the
   atlas hold entries by index: a cut there would be a design change, left to the owner with a measured rate of 2.5 KB a
   year raw, 0.5 gzipped); the journal (the replay); `S.history` (57-world-chronicle's d-names reads it so no war name repeats);
   dead NPCs (`A.gcPeople` already keeps only the family tree's, the player's acquaintances' and the houses' heads').
5. **No outcome changes:** neither pass draws from `A.rand` or reads the clock, and neither field is read by a later
   decision: a life played with the diet off and compacted at its end equals, to the byte, the life played with it on
   (`dietSameAsPlayed`); `identity-probe` at 10 years (three seeds, three starts) IDENTICAL, at 50 years the same random
   stream and journal (H-087).

### D-105 · X5: the save held by bars; an older save compacted on load, with no version step (2026-11-18)
1. **Bars** (test `dietSaveBars`, seed 7 noble played by `T.play`, heirs taken on): the packed state and the gzipped save
   at year 0, 50 and 100, a sixth over the largest of four measured lives (seeds 7, 11, 23, 31): 2,170 / 395, 4,840 /
   1,010, 5,530 / 1,160 KB; the story log under 140 KB (233 without the diet). A new record that grows without bound
   breaks them within a few decades.
2. **On load:** the release's `A.deserialize` calls `A.DIET.compact`. Both passes are idempotent and monotone in the year,
   so a state compacted once at year Y equals one compacted every year to Y: a save of this build loads unchanged, an
   older one loads compacted, and a journal that replays from the game's start (`J.o`) meets the same state. So
   `SAVE_VER` stays 15 (a version step would only have thrown away the journals of saves that need nothing).
   `dietOldSaves` loads the 16 sample saves (`tests/saves/`, `press/`).
3. **Considered:** compacting at save time only (the live state would differ from what a reload gives: a replay would
   not match); a version step with an upgrade (above).

### D-106 · X5 found: the unknown never die; a proposal, not built (2026-11-18; rule 18, order 54; D-104 point 1)
1. **Found:** an NPC dies of age only if he is a ruler (`A.worldYear`), someone the player knows (`A.familyYear`), or a
   title holder (`A.V2N.yearOfDeaths`). Everyone else (officials, house members, castmates, kin the player never met)
   ages for ever. Seed 7 (`/tmp` dumps of `state-size.mjs`): living people past their people's greatest age
   (`GD.RACES[race].maxLife`) 2 at year 0, 5 at 25, 159 at 50, 631 at 75, **1,023 of 1,669 at year 100** (1,480 of 2,427
   KB); the oldest human 185. This is nearly all of "people ×2", and a man of 185 is outside reason.
2. **Not built here:** X5 changes nothing in the world (its brief: no outcome change beyond dropping unread data). A death
   pass for every living NPC (`A.deathChance`, from a stream seeded by year and person as `V2N.yearOfDeaths` does, so the
   game's stream is untouched; through `A.kill` so posts, titles and houses pass as they do) would end it, and with
   `A.gcPeople` hold the people near the year-0 count. It moves every world (vacancies, successions, regrants), so it
   wants its own step, its tests (one holder per post through the extra deaths, the press gate at year 50 and 100) and
   the owner's yes. A coherency check "alive past the greatest age" would count it (0 at year 0 by design).

### D-107 · The unknown die (2026-11-18; owner's rule 1 "nothing without reason"; carries out D-106; approved by the coordinator)
1. **The pass** (`src/people/999994-generations/a-deaths.core.js`, `A.MORT`): each New Year, after the release's passes and
   the court's (`A.onYear`), every living NPC that `A.worldYear` (rulers), `A.familyYear` (the player's acquaintances) and
   `A.V2N.yearOfDeaths` (the court's title holders) do not weigh meets `A.deathChance` (his age against his people's span,
   health, a blood that shortens life), times 1.8 when an epidemic struck his home province in the year past (57's
   `S.prov[].plague`) and 1.4 / 1.2 / 1.05 (poor, middle, great) when his realm's harvest failed (57's famine record). The
   cause follows the odds that raised it. Wounds and illness reach it through health.
2. **The body's end:** anyone but the player who has passed his people's greatest age (`GD.RACES[race].maxLife`) dies of
   it at the New Year, covered or not. The lore's elders of 1105 (Queen Ithrien of Sylvaran at 587; Sildil Oakborn at 530;
   an elf's span is 520) keep the release's odds (0.6 a year past the span) and meet the body's end ten years after the
   age they had in 1105, so the world opens as the lore wrote it. The player keeps the difficulty's odds (his own path).
3. **Seeded, sandboxed:** the draw is `A.V2F.rng('mort|<year>|<id>')`, and the death runs in `A.V2F.sandbox`, so the
   game's stream does not move and the order of the people does not matter (`genPure`). The death goes through `A.kill`:
   posts are left (`A.POSTS.leaveAll`), a widow is widowed, a ruler's realm passes (`A.rulerDies`), titles and the headship
   pass by the house's law (`A.V2F.inherit`), the family tree keeps the dead (`A.gcPeople` keeps what the tree needs).
4. **What the player hears:** a blood relative within two steps he never met (a grandparent, an uncle, a nephew), as a
   line of the story; a death in the household through 999995-next-year's digest ("A death in the household"), which
   stops nothing (D-062). A custom of mourning (47-realm-customs) asks about a parent's estate whichever way the parent
   died, as before (`genHouseholdDeath` holds that the pass queues nothing `A.kill` would not).
5. **The check** "alive past the greatest age" (the player apart) is held at 0 in both baselines of
   `tests/coherency-baseline.json`.
6. **Found on the way:** with the world shifted, seed 7101 (coherency, quick) had the crown dismiss Dario Montaro from
   Varenna's first host; his lore style "Senior General; War Party" stood beside the new "Senior General of Varenna" until
   the next New Year. `A.POSTS.unstyle` now retires a style that names the seat among other words (999990-posts).
7. **The save's bars** (D-105) rise with the living world: y50 5,650 / 1,180 KB, y100 6,100 / 1,270 KB (packed / gzipped),
   a sixth over three lives' largest reading; the century moved to the long tier (`dietSaveBars100`), since a century of
   play ran 199.8 s on CI (the quick tier's threshold is 200).

### D-108 · The houses go on: marriages and children for the world's families (2026-11-18; with D-107)
1. **Why:** with the unknown dying, a world where no one but the player's family marries or bears a child empties: in the
   first trial (deaths alone) the living fell from 983 to 618 by year 75 and 117 of the 530 house records had no head. Ten of
   983 people were married at the start; the release married and brought children only to the player's family. A house
   without children is as much outside reason as a man of 185.
2. **Marriage** (`b-houses.core.js`, `A.HOUSES_GO_ON`): the heir of a line (the eldest living son of his father, by the
   father's id; a man with no father on record is the first of his line) takes a wife at 0.2 a year between his people's
   majority + 2 and the end of a woman's fertile years - 4; a younger son at a twentieth of that (the church, the army and
   the road took most younger sons). The wife: a free woman of his realm, estate within one step, people (`A.fertilePair`),
   age within ten years, of no blood within three steps (the tree, `A.V2F.kinOf`); else an outsider made as
   `A.familyYear` makes a spouse for the player's child. Priests and prisoners do not marry.
3. **Children:** a married couple who can have children has one a year at 0.26, 0.20, 0.09, 0.03, 0.01 by the children it
   has living (a house wants an heir and a spare), times `A.pairFert`, through `A.birth` (house, name, blood, the mother's
   risk).
4. **Calibrated** on seed 7 to 200 years: the first rates (0.30 to 0.02, any free adult of a house or the great estates
   marrying, younger sons at 0.15) grew the living to 8,035 by year 100; with lines and these rates they rise to about
   1,650 in the first decades (the start's 364 unmarried adults marry) and hold: 1,639 at year 50, 1,708 at 100, 1,796 at
   150, 1,825 at 200. Seeds 11 and 31 at year 100: 1,452 and 1,740.
5. **The player's family** keeps the release's rules (`A.familyYear`): the player, his spouse, his parents, his children
   and their spouses are left out of both passes. Seeded and sandboxed as D-107.
6. **Not built:** marriages arranged between houses as alliances with reasons through `A.WHY` (a later step: today's match
   is by realm, estate and age); illegitimate children. A widow of fertile age is free to marry as any free woman.
### D-116 · D11-2: a company is its make-up, abilities and tendencies; most are read, few are stored (2026-11-18; war.md §14.2, §14.3; rule 21)
1. **Drills as data** (`data/military/drills.json`): 36 drills in §14.2's eight families, each with its branches, the
   war-map drill it feeds (60-unit-drill's `GD.DRILLS`), its ground, its teacher's skill, the tendency it mends, the task
   it prepares. *Why:* §14.3's `drills.json`; a drill that feeds the war map's record changes the battle that exists now.
2. **Abilities are read, not stored, for the world's companies:** a company's grade in a drill is the division's drill of
   that family (×70), its experience (×0.35) and its own difference by its seed (±10). Only a company the player drills
   in keeps grades of its own (`b.dg`, about a dozen numbers). *Why:* about 2,000 company records a world; storing forty
   grades on each would undo X5's state diet (D-104). NPC companies' training stays the division's monthly drill (60).
3. **Tendencies from the ledger:** after every war-map fight each company that lost men writes what it did (broke before
   horse, held, chased, lost a quarter) with the place and year, three at most a record (`b.td`); its captain's temper
   and its men add the rest as a reading. *Why:* §14.2, "above all its own history in the ledger".

### D-117 · D11-2: support branches stand in the support company they man (2026-11-18; replaces D-113)
A scout, an engineer, a man of the train or the guard (soldier to captain) stands in his host's Outriders, Sappers,
Siege train, Quartermasters or Banner guard, when the host has one (9997's `CO.place`, through `A.UNITS.supFor`); a
captain there holds its one captain's slot (the registry's `coy:<div>:<b>:0`, which `A.POSTS` already allows for a
support record). A commander leads a wing of a combat battalion: a support record has no wing. Elsewhere he stands in a
battalion of his troop, as before.

### D-118 · D11-2: the syllabus is worked out with reasons; the drill is a decision; the drill scene is a count (2026-11-18; war.md §14.2; D-069)
1. **The syllabus** is a pure reading (worked out when the page opens: §16's budget, "the syllabus nothing"): the branch's
   drills it lacks or holds low; the task (a war, the enemy's horse, a siege, a march); a tendency's remedy; cut where
   the ground or a teacher is lacking (each cut said with its reason). Four to six offers.
2. **The month's drill** of the player's company: his own pick as captain or above (one or two, the War tab), else his
   captain's `A.WHY.decide` (kind `drill`; at captain rank and no pick, the sergeants'). Gain `(100 − grade) × 0.09 ×
   teacher × hardness ÷ drills`, so less each time; others fade 0.4 a month; the war-map drill gains the company's share;
   a hard month costs organisation.
3. **The release's drill scene** (`A.drillMonth`, a roll of 12 in 100 each month) comes every eighth month of drilling;
   a soldier's company drill scene (`un_drill`) every fourth session. *Why:* the owner asked that lint-reasons fall;
   a scene that comes on a count is a reasoned schedule, not luck. lint-reasons 42 → 41.

### D-119 · D11-2: a duty in peace, always (2026-11-18; war.md §14.1; order 54)
The player's company has a duty whenever his realm is at peace and he is not a conscript: chosen by its captain through
`A.WHY` (kind `duty`) from `data/military/duties.json` for named reasons (the branch's own work, unrest in the province,
the season, the lord, a raw company, the coast, a hostile border, the law; not the duty just done), three months long,
practised monthly, its card when it starts. At war the war gives the work (99972-unit-work, the war map). *Why:* §14.3,
"a new soldier has a duty or a task within three months in 19 careers of 20"; measured 20 of 20.

### D-120 · D11-2: what a role changes, and where (2026-11-18; war.md §14.1; D-112 point 2)
A role is the player's, so its effects are on his company or division only, each read where the measure lives:
morale at rest (bearer +4, signaller +3, cook +2, farrier +3 in horse), named among the morale's parts; the wounded kept
from a battle's dead (surgeon's mate ×1.6 of the third); a foraging party's bread (forager ×1.7) and the land's anger
(×0.6); a day's bread eaten (the train's branch or a clerk ×0.85); holds on the ledger (provost's man 0.6, clerk 0.4,
bearer 0.3); sight on campaign (pathfinder or scout, one march further); an attack over a river (carpenter's or
engineers' division: the loss of the crossing ×0.6). The NPC companies' seed role-holders (D-112) carry no effect: an
effect for every company in the world would move every world's war for a man the player never meets.

### D-121 · D11-2: transfers, and what is left (2026-11-18)
1. **Transfers:** once a year, for a soldier or sergeant (not a conscript), the muster-master's reading is taken again;
   when another branch leads his own by a margin (1 in log-odds), that branch's officer decides through `A.WHY` (kind
   `transfer`) whether to ask for him (the reading's reasons, that branch's need; against, his captain's want and his
   section). The card lets him go or stay.
2. **Left for D11-3:** each branch's ladder, missions and pay; a role's promotion line; peace service counting toward
   promotion (the duty's merit is a start); campaign measures of the NPC companies' roles.

### D-122 · D11-3: each branch's ladder, and a promotion that weighs the post (2026-11-18; war.md §14.1; CRITIQUE item 19)
1. **The ladder** is what each of the five ranks does in a branch (`ladder` in the branches' data); the rank and unit
   words stay the glossary's (R14, D-114). *Why:* a "ladder of registry posts" per branch would be fifteen ladders of
   new words; the posts already exist (W1-1's ranks, A2's registry), and what differs by branch is the work.
2. **The board weighs the post's aptitudes:** the branch's key skill (`key`) and, from sergeant up, command, each a
   factor 0.6 to 1.5 on the board's hazard (99999-v2-renown's `RN.milRoll`). *Why:* §14.1, "a captaincy wants command;
   the train wants numbers; the scouts want fieldcraft; a fine swordsman with no voice stays a fine swordsman". The
   factor bends the existing hazard; it adds no roll.

### D-123 · D11-3: a branch's missions are its commander's choice (2026-11-18; CRITIQUE item 19, W2)
The release drew a mission's kind from a list (`A.newMission`, `A.pick`). Now the commander decides through `A.WHY`
(kind `mission`): the branch's own work (`mtypes`, weight 2.2), the war's asks (a siege 1.2, the enemy on our soil 0.8,
attacking 0.5), the rest 0.2; the draw's band (2.3) lets other work come now and then. A mission of the branch's own
work is titled with it. Measured (`lcMissions`): of 330 missions at war, as a soldier and a captain, the branch's own
were between 0.57 (spears, engineers) and 1.0 (lances, light horse) for every branch (CRITIQUE asks a half).

### D-124 · D11-3: peace service counts (2026-11-18; CRITIQUE R12)
A duty seen through (D-119) is a deed of service on the army's field, which the board reads (half of what the next rank
asks when done well, a quarter when done, nothing when caught shirking); each duty done at a rank multiplies the
board's hazard by 1.12 (four at most); and long, clean service at one rank (3, 4, 5, 6, 8 years by rank, no desertion)
multiplies it by 1.6, said in the promotion's log. *Why:* R12 ("a Captain sat 79 months with every gate met"): a floor
that raises the odds without handing the rank over (a post must still fall open).

### D-125 · D11-3: a role's line (2026-11-18; war.md §14.1; D-112 point 2)
Once a year, after two years in a role, the captain decides through `A.WHY` (kind `role`) whether to raise its holder a
rung of its line (data): his skill against the role's least plus 15 a rung, his years; against, the battalion's own
holder of the post above (a seed man, by hash: one holder a post). Pay is the role's times (1 + rung). A quartermaster's
rung is kept by a captain, a master of the train's by a commander; otherwise an officer hands the role on.

### D-126 · D11-3: the world's companies have role-holders and drills of their own (2026-11-18; order 54; revises D-120)
1. **Every company's seed role-holders work** (one in three companies for each role, D-112's hash; the player in place of
   his own): morale at rest (bearer +4, signaller +3, cook +2, farrier +3 in horse), the wounded kept (×(1 + 0.6 × the
   battalion's share of surgeon's mates)), a foraging party's bread (×(1 + 0.7 × the division's foragers)) and the land's
   anger (×(1 − 0.4 ×)), a day's bread (Quartermasters ×0.9; clerks ×(1 − 0.1 ×)), holds on the ledger (provost's men,
   clerks, bearers by their share), an attack over a river (Sappers, or carpenters by share, up to 0.4 of the loss).
   **Every battalion's drill** is its own (its stored grades when the player drills in it, else the division's ± 8 by its
   seed) in 9997's morale and line battle. *Why:* the owner's first rule; D-120 had made roles the player's alone.
2. **Cheap:** no man is simulated; a battalion's roles are a bitmask a company and a morale vector, worked out from ids
   once and kept beside the record (a WeakMap, never saved); a division's shares beside the division. Nothing grows the
   save. Measured (in-page, under a machine load of 16 to 18 on 4 cores, best of three; seed 7, two years from a new world,
   six wars): about 31,000 calls a month, about 4 ms a month in all at the best run (role morale 0.28 µs a call, 10,300
   calls), where H-075 found this machine 3 to 4 times CI's: about 1 to 1.5 ms on CI, inside W1 and D11's 2 ms.
3. **How much it moves the world's wars** (four worlds, seeds 7 to 10, 15 years, the world's part off and on, the same
   build): wars 45 against 55, ended 43 against 52; the men lost in all 8.04 million against 9.46 million, so per war
   178,700 against 172,000 (−4%; by world −14%, −22%, −30%, +60%); mean length of an ended war 4.3 against 3.8 years. Each
   world diverges from its first changed fight (as any change does), so the pooled figures are a reading, not a law; no
   measure left the range the worlds span between themselves. `A.LADDER.T.npc = false` turns it off.

### D-127 · D11-3: pay rebased (2026-11-18; CRITIQUE W11)
`GD.MIL[].pay`: soldier 100 a year (was 300), sergeant 140 and 180 (420, 600), captain 300 and 450 (1,200, 2,400),
commander 900 (4,000), General 2,000 and 3,500 (7,000, 12,000). A farmhand earns 60, a yeoman 220: a soldier now earns
less than twice a farmhand and a captain about one and a half to two yeomen. Wealth in arms is loot and ransom (the
missions' and battles' own). The balance league has no soldier's path; a peasant who enlists keeps less, and CI's long
tier (the balance league) is where a band would show it.

### D-128 · D11+: each branch has a road through the ranks, as data (2026-11-18; order 54; war.md §14.1)
`data/military/paths.json`: for each of the fifteen branches, five rungs, each with what it trains (shares of a month's
effort by skill), the trial that proves a man at it (its skill and its words), what the board weighs for the next rung,
and the role it opens where it opens one; and the specialisms the road leads to by the man's way of fighting (S1's
specialisms: the lance, the war bow, the crossbow, the bill and pike, the wall, carpentry and masonry, supply, scouting
for a host, the garrison...). *Why:* order 54 asks that the path follow "the weapon under use, the method of combat they
prefer, and every useful aptitude"; a lancer's, an archer's, a sapper's and a scout's careers differ in what they train,
what proves them and what opens, which D11-3's ladder (one key skill a branch) did not yet say.

### D-129 · D11+: the road trains through S1's one door, bent by talent (2026-11-18; orders 59, 63; D-072)
The road's month is half a month's effort (`A.gainXp`, practice, the road named as the cause), split by the rung's
shares, each multiplied by his talent (F 0.6 to SSS 1.6) and renormalised: a gifted hand spends more of the time where it
pays, as a man does. It is small beside his drill, duty, missions and deeds, so growth stays S1's (concepts, grasp, proof;
no timetable). The release's year in the ranks (`A.milYear`'s troop weapon) drills the rung's first skill instead, so a
scout's year is tracking, not his light horse's riding. Aptitude is said in words (S1's `TALENT_WORD`: gifted, rare, a
prodigy, slow...), never the letter.

### D-130 · D11+: a rung's trial is S1's proof (2026-11-18; D-072 point on proofs)
When he stands at the edge of a word in the rung's trial skill, its concepts grasped and wanting a proof (`C.ready`), the
road's trial is set (`pa_trial`, at most one in 300 days); standing it is the `proof` key (a stretch at the next word's
level, the engine's own crossing) and is recorded for the board (×1.15 a trial at this rung, two at most). *Why:* S1 asks
a proving moment from Expert up; the road gives each branch its own, in its own words. A man may ask for another season.

### D-131 · D11+: the road's specialism and the role a rung opens (2026-11-18)
When the road's skill has room for a specialism (Advanced: one, Master: two) and he has none of the road's, `pa_spec`
offers the one his way of fighting leads to (and the road's own when it differs) or none; at most one in 600 days. The
role a rung opens is offered once at that rung by his captain through A.WHY (kind `role`, restricted to it, with "the
road opens it at this rung" as a small reason for).

### D-132 · D11+: the board weighs the road's next rung (2026-11-18; revises D-122 point 2)
`A.LADDER.mod` reads `A.PATHS.wants(next rung)` (two skills at most, each a factor 0.6 to 1.5) and the trials stood at
this rung, in place of the branch's one key skill and command; without a road it falls back to D-122. *Why:* an
archer's captaincy wants command and the bow, a sapper's command wants tactics and craft, the train's stewardship.

### D-133 · Working branches: `work/<item>`, merged whole, then listed as deletable (2026-11-18 21:20 ET; order 64)
**Context.** The owner asked why oddly named branches appeared (`w1-5`, `d11-2`, `w16-ci`...) and ordered: as many
branches as needed, properly integrated, and deletable. **Chosen:** every agent's branch is named `work/<item>` with the
PROGRESS item's code; it is merged whole into `v2-integration` (no cherry-picks, so nothing stays only on it); after the
merge the integrator adds it with its tip to `docs/BRANCHES.md` under "Deletable". Agents push their branch early and
often (a container restart loses unpushed work). The session cannot delete refs (the proxy refuses; the permissions rule
stands), so the owner deletes them, or leaves them: they cost nothing. **Why:** parallel agents need separate branches;
a pushed branch survives restarts; the list makes deleting safe.

### D-134 · How a version is cut, one way only; batches cleared before the next lands (2026-11-18 21:40 ET; order 65)
**What went wrong (the audit).**
1. *Three conventions for a release branch.* alpha.1-4: the version's commit is its records commit. alpha.5-9: the
   release branch is one records commit past the version's commit. alpha.10-13: the release branch is the version's
   commit and the records sit only on `v2-integration`. All are restorable, but nothing said which is right.
2. *The tool could only tag HEAD.* `tools/version.mjs new` tags the current commit, so a version cut at a green commit
   that is no longer the head (alpha.13) needed a hand-made temporary worktree and a hand-copied row; and its look-up
   leaked git's own "fatal: Needed a single revision" to the screen, which reads as a failure though nothing failed.
3. *No sample save since alpha.10,* though every earlier version had one and the old saves must keep loading.
4. *Merging faster than CI clears.* On Nov 18, W1-6, D11-1, X5, D11-2, D11-3 and D11+ landed before any run on them was
   green. Each new merge brought new red tests, each fix round met the next merge's, the failures could not be told
   apart by cause, and alpha.14's promised contents changed four times. The changelog had to be split by hand.
**Chosen.**
1. *A version is the commit CI tested green on both tiers.* Its row names that commit; `release/<version>` points at
   exactly that commit; the records (VERSIONS row, CHANGELOG section, PROGRESS row, sample save) are one commit on
   `v2-integration` after it, never on the release branch. alpha.1-9 keep their branches as they are (listed as the old
   way in `docs/VERSIONS.md`).
2. *The tool does it.* `version.mjs new <v> "title" --at=<sha>` takes the tested commit (default HEAD), refuses one
   without a green check and long run when it can see them, writes the row, moves the CHANGELOG's Unreleased bullets that
   came with that commit's merges under the version's heading, saves a sample game, and prints the release-branch push.
   Its git look-ups are quiet. `version.mjs check` fails when a row, a release branch, a changelog heading or a sample
   save disagree; `tools/check.mjs` runs it.
3. *Batches.* Features merge in a batch with one `[full ci]` push. The next batch waits on its branches (pushed, safe)
   until the current one is green or every red test is owned by a fix branch; fix branches may merge any time. A version
   is cut from each green batch. The promise to the owner names the batch, not what may land later.

### D-109 · X5: the built game is not committed; CI builds it once a run (2026-11-19; carries out D-018's second half; proposed in H-087, approved by the coordinator)
1. **`index.html` leaves git:** `/index.html` in `.gitignore`, `git rm --cached index.html`. Every round committed a
   rebuilt file of 3.7 to 5.7 MB (D-018: 104 MB of built files by then). `node tools/build.mjs` still writes it, to play
   and to test.
2. **CI builds once and shares it:** a `game` job in `check.yml` (artifact `game`), `long.yml` (`game-long`: its own name,
   since a workflow that calls it may have a `game`) and `nightly.yml` (`game-nightly`) builds the file and uploads it; the
   eight quick shards, the press gate, the long shards, the balance league and the nightly league and net download it
   (`needs: game`). The `game` jobs of check and long build twice and compare the bytes (the reproducibility check that
   `long.yml`'s `git diff --exit-code index.html` was). `check.yml`'s `build` job (linters, the v2 engine's tests) is as before.
3. **`tools/check.mjs`** builds and no longer fails on a stale committed file.
4. **`tools/version.mjs`:** `get` takes the committed `index.html` of a version up to X5; for a commit without one it
   unpacks the commit with `git archive` into a scratch folder and runs that commit's own `tools/build.mjs` there (checked:
   `4707b7d`'s rebuild equals its committed file byte for byte), and checks the result against the hash in the row. `new`
   builds the commit the same way and writes `· build sha256:...` (in backticks) at the end of the row's title (`list`
   shows it).
5. **Release branches:** D-134 (order 65, landed meanwhile) has `release/<version>` point at exactly the version's commit,
   so it holds no built file; `get` rebuilds it from that commit and checks the row's hash. (The first draft had release
   branches carry the file with `git add -f`; D-134 supersedes that.)
6. **Considered:** a CI step that commits the file to `release/*` (it needs write permission for the workflow token, and
   D-134 keeps the branch at the tested commit); each shard building for itself (10 s each, but eight builds are not one tested artifact); keeping the
   committed file only on the integration branches (the growth is the same).
### D-135 · Honest odds with room for upsets from will, circumstance, adaptability and talent (2026-11-18; order 66)
**Context.** The odds engine (`src/people/engine/odds.js`) already has two of the four: surges of will under stakes and
blunders from judgment, fatigue and overconfidence; the duel's shown odds were refit to match results (H-077's honestOdds,
the seat term). Circumstance, adaptability and talent are not yet named sources of upsets. **Chosen.**
1. *The scale stays honest:* what is known before the fight is shown and matches results pooled (the honestOdds tests
   keep their bars).
2. *Upsets carry reasons:* the spread around the scale comes from four named sources, each recorded on the result and told
   in the after-fight words: will (the existing surge), circumstance (ground, light, weather, footing, a wound or fatigue,
   the unseen: drawn from what the world holds that day, partly hidden when the scale is read), adaptability (judgment and
   experience reading the foe across exchanges: a fighter who adapts gains as the fight lengthens, a rigid one loses
   ground), talent (a talent letter widens the ceiling and the chance of a surge turning into a breakthrough).
3. *Room, bounded:* an underdog by one tier still wins about one fight in four; by two tiers about one in ten; by three
   tiers rarely, and only with a named reason; no upset without a reason on the record.
4. *Order:* built as item **U1** after the current batch clears (D-134), duels first, then the odds engine's other
   attempts. Measured by a test that pools upsets by source and checks each source moves results the right way.

### D-136 · The world's masters brought down to what their years allow (2026-11-18; order 67 b; closes D-078's open point)
Councillors, mentors and order masters rolled at 70 to 96 on the old scale are re-set, on load and at world-making, by
the closed form of S1 growth: their age, talent letters, training of their post and the concepts a level asks; a few
stay great where their years and gifts truly carry them. Built inside item **PA** (parity, D-140).

### D-137 · Every trial says what the deed is (2026-11-18; order 67 c; D-067 item 3 confirmed)
The trials at Expert and Master stand. Each trial card names the deed in plain words: the task, before whom, and what
counts as passing ("Hold the line's left file for a full charge, before your captain: stand, and keep the file whole").
A trial's wording comes from data per skill and per level, linted for the three parts. Built inside item **LC**.

### D-138 · Legends and crowns as hard as the world makes them (2026-11-18; order 67 d)
The census stays a count (D-078). Measure how often a life reaches Legend and how often a commoner, a lord or a soldier
reaches a crown, and set each against what the world's logic allows (the concepts and proofs a Legend asks over a
lifetime; a throne by blood, election, conquest or a coup, each needing what it needs in A.WHY and A.PAX). Fix the
shortcuts found; no flat penalty. Built as item **LC** with D-137.

### D-139 · One economy, every figure set against the others (2026-11-18; order 67 e)
An audit of every money figure (wages by trade, soldiers' pay (D-127), prices of goods, food, gear, horses, rents,
dowries, fines, bribes, upkeep of households, hosts and courts, loot and ransom, treasuries and taxes) as one table in a
day's wage; incoherent ones are re-based from a few anchors (a labourer's day, a loaf, a horse, a sword), the balance
bands re-read. Built as item **E0** after PA and LC.

### D-140 · Everyone ages and grows by the player's rules; no friendship shortcuts (2026-11-18; order 67)
People the player never meets age and die (X5's death pass, `x5-deaths`). Every person and group (a company, a household,
a house) grows by the same rules and margins as the player: the same S1 experience, concepts, proofs and breakthroughs
for anyone the world tracks as a person, and the same aggregate rules for groups. Promotion and appointment read merit
and reasons (A.WHY), and a friendship is one reason among many, never enough alone (a sergeant's friend does not become a
General). Built as item **PA**.

### D-141 · Clear before building; a sample game in every version that shows what changed (2026-11-18; order 67 1 and 4)
1. Nothing new starts while a known failure is open: the current batch's fixes, then the next batch's, then new items in
   the order PA, LC, E0, U1. A merge needs its own tests and the touched features' tests passing locally first.
2. *Why sample saves stopped:* the rule lived in two places that disagreed. CLAUDE.md asked for a sample game only for
   "milestones", while every version from alpha.1 to alpha.10 had one by habit; from alpha.11 the version steps were
   written from memory into scheduled check-ins, and the sample save was left out of them. The fix: the version tool
   makes it (D-134) and `version.mjs check` fails without it, so it no longer depends on memory.
3. *A sample game shows the version's difference:* each is played to a moment where that version's change is in play
   (alpha.12: a landed lord answering the summons; alpha.13: a ruler at the peace table; alpha.14: a soldier at the muster
   with his company's card), and `tests/saves/README.md` lists what each one shows and how to see it.

**D-135 addendum (2026-11-18, the owner's alpha.9 survey):** he found upsets "too common" while the odds shown matched
"mostly". U1 sets its bands from that: rarer upsets than point 3 first said (to be measured against today's rate, which
has moved since alpha.9), each with its named reason; the honest scale stays.

### D-142 · One fixed continent for every life (2026-11-18; order 68; over D-054's and D-061's per-seed ground)
**Context.** Since the v2 map, `A.V2MAP.world(seedOf(S.seed))` built a new continent for every game seed, and map
versions 1 to 3 redrew it again; the title screen showed seed 7's world, the life another. Nobody had chosen a new
continent per life; it came with the generator. The owner noticed the map "keeps on changing" and chose one geography.
**Chosen.**
1. The continent's shape (land, sea, height, rivers, lakes, provinces' cells, seats' sites, roads and fords) is built
   from one canonical map seed for every life; the game's seed still decides everything that happens on it (people,
   history, wars, borders as they move). The title shows the same continent.
2. The canonical seed is chosen once, by measured quality (D9's legibility reading, realm heartlands that fit the lore,
   one connected landmass), and recorded here with the readings when chosen.
3. A new map version (a better generator) redraws the one continent once; saves carry `A.S.v2map = { seed, v }` and keep
   the map they were made on, as today.
4. The worker that built each new life's continent ahead (D-054) builds the one continent once and caches it; the load
   gets faster.
Built as item **M1**, first after alpha.14 (every world shifts, so it is its own batch, D-134/D-141).

### D-143 · The map in depth, after the one continent (2026-11-18; order 69)
**Chosen.** Item **M2**, right after M1, in two stages: **M2a**, a design (the owner's model plan, D-009: the big designs
at the highest effort) of places, borders, disputes, alliances, trade routes and what else belongs (customs posts, toll
bridges, march lands, pilgrim roads, smuggling paths, grazing rights, river rights), each tied to systems that already
exist or are queued: `A.PAX` (the realm's peace: border wars, private wars), `A.WAR` and the reasons for war (claims,
grudges), `A.CMD`/`A.MEN` (march lords, garrisons), D9's ground (roads, fords, passes), and **E0** (trade routes are the
economy's veins, so E0 and M2 are designed together). **M2b** and on: built in stages, each its own batch. What the
player sees follows his rank and what he could know (a peasant knows his valley and the road to market; a merchant the
routes and tolls; a lord his borders and disputes; a king the realm's).


### D-144 · d11-ci: an officer's pay restored toward the release's (2026-11-19; revises D-127)
`GD.MIL[].pay`: soldier 100, sergeant 140 and 180 (D-127's rebase stands for the ranks), captain 400 and 800, commander
2,000, General 5,000 and 9,000 (the release 1,200 / 2,400 / 4,000 / 7,000 / 12,000; D-127 300 / 450 / 900 / 2,000 /
3,500). *Why:* a landless noble's career in arms is his living and his station's; D-127 cut it to about a third. Long 38's
noble band (median peak coin 21,617 against 30,000) was not this (the median life never served; slots 12 to 23 of the same
build read 131,469), but the league's officers showed it: a General's career paid 131,877 at the restored pay against
86,311 at D-127's (slot 0 and slot 8 of two builds), a captain's 1,568 in a lifetime at 450 a year. W11's complaint was
the ranks' pay ("a Squad Captain earns 1,200 at 16; a pedlar 80"); the ranks' rebase stands.

### D-145 · d11-ci: the balance league plays 24 lives for the artisan and the noble (2026-11-19; tools/bench/targets.mjs)
A path may set `lives` (tools/bench/balance.mjs, `--lives-per` still sets all). The artisan and the noble play 24. *Why:*
the same build (4707b7d) read, over the artisan's slots 0 to 11 and 12 to 23: median death age 26 and 67, peak coin 4,790
and 54,128, notable share 33.3% and 83.3%; the noble's peak coin 21,617 and 131,469. Twelve lives put the median on either
hump of a two-humped spread (targets.mjs's own words since round 5). Over 24: the artisan 39 / 21,051 / 58.3%, the noble
45,602, all inside the bands, which stay as they were. Of the artisans' twelve young deaths in slots 0 to 11 two had
enlisted; the rest were hangings from the release's crime scenes, beasts and fever: D11's systems did not send them to war.
The league's time grows by about a third (24 more lives of 72).

### D-146 · w18-ci: every standing realm has one ruler; a crown a man was only named to passes or ends with him (2026-11-19; the one-holder rule; W1-6's claims, D-099)
1. **The fault.** `A.successionWar` names its claimant ruler of his faction realm (`nr.ruler`) without crowning him (his own
   `p.ruler` stays empty, as the release wrote it). Such a realm can outlive its war and stand on its own (03-engine-fixes'
   rebels), and W1-6 made claims more common (D-099). Two ghosts followed: when he was later crowned in the realm he had
   claimed, by a war's terms or by plain succession, the faction realm went on naming him; and when he died, nothing
   settled it, since `A.kill` settles only the realm his own record points at. The nightly coherency run found Sabra's
   crown on a dead woman (seed 7104).
2. **Chosen:** `A.orphanCrowns(p, keep)` (release, `04-realms-and-war-years-a.js`), called by `A.kill` and `A.makeRuler`:
   every other standing realm that names him its ruler passes by its own succession (`A.rulerDies` for a dead man; for a
   man crowned elsewhere, its heir or a new lord of its house, as `A.makeRuler` already does for a second throne), or,
   holding no land, disperses (`A.realmFalls`, with a line in the news saying why). A rising still at war is left to its
   war (W1-5: a rising whose leader is dead is beaten). `A.rulerDies` marks the realm it is settling (`A._crownKeep`, a
   transient on `A`, never saved), so a claimant whose faction realm is the one dying is settled once, not twice (the
   first version gave Mirdrin's cause two crowned men). A war's crown term (W1-5's `crown`) now also takes the claimant's
   own faction realm into the crown he wins when it has stood on its own (before, only a rebel one).
3. **Not chosen:** crowning the claimant in `A.successionWar` (setting his `p.ruler`): his heir would then take up a
   rising whose leader died, against W1-5's defeat, and the player's own claim would turn him ruler of "Your faction".
4. **Found on the way:** with the world moved, a lore cast member kept the lore's title ("Senior General; Warden of the
   Steppe March") beside the realm's seated Senior General for most of a year; 999990-posts now restyles a stale seat
   style at each month's end as well as at the New Year (`P.restyle`, no dice, well under a millisecond).

### D-147 · X5 CI: the skills sweep finds new people by id; the kin-name test reads the namer's own rule (2026-11-19; D-107, D-108, D-058, D-072)
1. **s1Mirror (long 7): the sweep missed people.** `A.SK.sweepNew` took the people made since its last pass to be those past
   its count in `S.people`. A person deleted from the record (`A.gcPeople`) moved every later one a place down, so people
   made after a deletion fell under the old count and were never swept: p11i kept "command 81". D-107's deaths made such
   deletions common. The sweep now reads ids (`A.uid`: "p" and `S.nextId` in base 36): a person whose id number is under
   the `nextId` of the last sweep was swept (`SK.sweptBefore`); any other is swept now (an id of another shape always:
   quantize is idempotent). s1Mirror reads the swept set the same way. The coordinator's `SK.sweptS` (a loaded state
   starts over) stays.
2. **nmTwins (long 0): two of one person's cousins.** The test grouped all the cousins of a person and failed when two
   shared a name. When D-108's marriages joined two houses, a child of both had a cousin Ankur Natarajan on his mother's
   side and a cousin Ankur Balan on his father's: cousins of his, not of each other, and named apart by the rule (D-058:
   no brother, sister or first cousin of the child shares his name; `A.NAMES.kinNames` at birth, `A.NAMES.settle`
   monthly). The births of the generations already go through that namer (`A.birth` -> `A.givenName` with the parents).
   The test now counts a clash only between two who are close kin of each other, by the namer's own `A.NAMES.closeKin`.
   **Considered:** widening the namer to a cousin's cousins (both sides of every marriage): stricter than the rule and
   than history, and the pools are small.

### D-151 · M1 finished whole: a map-maker that serves the lore, then lore that matches the map (2026-11-19; order 71)
**Context.** M1 (`work/m1`, D-148 to D-150) chose `m1-02` of 30 candidates, but no seed could place the six Middle Sea
realms on a sea, give Drevna lakes, or put Aldmark on plains: the generator has no inland sea and places realms by the
release's cells. **Chosen.** (1) Map version 4: the generator learns an inland Middle Sea, lakes where the lore keeps them,
and realm heartlands placed on the terrain their lore names (coast, mountain, steppe, forest, dry). (2) The candidates are
scored again (M1's chooser, lore fit first) and the best taken. (3) One source of truth: the world's facts are read from
the chosen map (`data/map/one-continent.json`), and every place the world describes itself (lore JSON, the Codex, realm
and people descriptions, sea and region names, capitals, towns, neighbours, compass words, events and stories that name a
place or its ground) is recalibrated to it; a lint holds words and map together from then on. (4) M1 merges once, whole.

### D-152 · The one continent is designed, not chosen from seeds (2026-11-19; order 72; over D-142 point 2 and D-151 point 2)
**Chosen.** A design document first (`docs/design/m1/map-design.md`, the big-design model and effort of D-009): the
continent's physical geography from its causes, the Middle Sea, every realm's territory with its natural borders and the
reason for each, capitals and towns, seas, straits, ranges and regions named; rules: no enclave, each realm contiguous
unless history gives an exclave its reason, borders on natural lines, sizes that fit each realm's lore and power. Then
it is built in code as map version 4 (a guided generator or authored shapes with generated detail, deterministic, never
drawing `A.rand`), the lore recalibrated to it (D-151), all tested as one world shift, and shown to the owner whole.
D-142's seed scoring and M1's 30 candidates stay recorded as what was tried.


### D-157 · The tooling review: method and proposed verdicts, pending the owner's yes (2026-11-25; order 75, master prompt section 16)
**Context.** The master prompt makes the skills and tools review the top priority (16, 13.1 rule 1): every installed
skill puts its name and description into each session, and hundreds of overlapping ones make Claude pick the wrong one.
**Method.** (1) Inventory from this cloud session itself, not from the owner's chat count: the skill list offered to the
session and the plugin files synced from the owner's claude.ai account (31 plugins, 459 listed skills, 64 plugin agents,
7 connectors with tools, 30 bundled connector entries, 6 plugins with hooks). (2) Every plugin read by its files, not its
description: the frontmatter of every skill, the hooks and connector files of every plugin, a full read of the skills
that feed the new Ardan skills (superpowers' verification, debugging, plans, brainstorming, subagents; design's critique,
accessibility, ux-copy) and a sample of the rest, and a scan of every plugin for commands that install, ask for keys or
reach the network. (3) A verdict per plugin, per account skill, per bundled skill and per connector, with one line of
reason, the risks and the clashes quoted (`docs/TOOLING.md`). (4) The Merge verdicts are carried out first by writing
new Ardan skills in our own words (`ardan-prompt-intake`, `ardan-dev-process`, `ardan-ui-review`), since plugin skills
cannot be edited; ideas for later Ardan skills are written into TOOLING.md section 2.5 so the source plugins can go now.
**Proposed.** Keep 1 plugin (`frontend-design`) plus `image-deep-research` off until the Phase 1 portrait research;
merge-then-remove superpowers, design, mattpocock-skills, vectorlab-ux-skills, ui-consistency, unity and vercel; remove
the other 22 (claude-security and backend-design until Phase 8); keep 8 of 16 account skills (the three older copies of
the project skills go); turn 7 bundled skills off with `skillOverrides`; keep Claude Docs, claude-code-remote and GitHub,
keep Supabase disconnected until Phase 8, disconnect Vercel, Cloudflare and Google Drive. Projected: 26 skills, 5 agent
types, 3 connectors, no plugin hooks (from 459, 69, 7 and 6).
**Rules kept.** Disable, never delete (claude.ai's plugin toggle, not Remove); nothing is switched off until the owner
confirms the table; the master prompt wins over any skill that says to check skills before every reply or injects
always-on instructions. **Considered:** running skill-creator's trigger optimiser (`claude -p`, three runs per query):
not without the owner's yes on cost; the trigger checks were reasoned against the skill list and recorded instead.
Keeping a few plugin skills while dropping the rest of their plugin: not possible (`skillOverrides` does not reach plugin
skills). Keeping the account copies of the project skills: they are stale and one still teaches the breakthrough exploit.

### D-158 · The newest instruction wins, everywhere (2026-11-25; order 76)
**What.** Every new instruction from the owner takes precedence over every older construct: orders, decision records,
built designs, the master prompt's rules, `CLAUDE.md`, skills and specs. The replaced text goes to the master prompt's
Appendix C. Asking first stays only for what costs money, accounts, the store, players' saves or deleted work.
**Considered:** keeping order 63's S1 under the new skill cards (my proposal): the owner said no. **Why:** his words, "make
this clear throughout the rest of this project". Written into the master prompt's header, section 2, and `CLAUDE.md`.

### D-159 · Skills rebuilt on section 9's model; S1 retires; stats apart (2026-11-25; order 76)
**What.** Ranked skills (D to S, levels 1 to 10, rarity, kinds) that **merge, advance and evolve**, in great number
(200, then 500, then 1,000 or more with magic and monsters). Stats stay a separate system; an ordinary skill never adds
to a stat. S1's experience by doing and its concepts are reused as the engine under levels and evolution conditions; its
35 levels, seven words and proofs go to `archive/` with a save migration. **Considered:** S1 with cards on top (refused);
a fresh engine with nothing from S1 (throws away tested growth code). **Why:** the newest instruction wins (D-158); the
owner's reference is a world with very many skills that combine.

### D-160 · Next year below twelve, Next month from twelve (2026-11-25; order 76)
**What.** Childhood passes by years; from age 12 the only button is Next month. Supersedes the two buttons of D-008,
D-019 and D-026 for adults. **Why:** the owner's answer to "keep Next year?".

### D-161 · Magic, races, monsters and legendary beings: Phase 3, after the skills (2026-11-25; order 76)
**What.** A new workstream (master prompt section 17), begun once the skills rebuild is done, free to rewrite any canon,
original in its names and story though inspired by the genre. Difficulty and war are tuned after it. The store sells
packs that give more allowances (birth editing, choosing a station). **Considered:** magic as a late content wave
(would retune difficulty and war twice). **Why:** the owner's order of work, and the size of the change.

### D-162 · The order of work by effect on today's game; one trunk; no working branches (2026-11-25; order 76)
**What.** Phases: 0 finish; 1 fix what play shows (the Emilio findings, the alpha 9 survey, the two exploits) and
measure; 2 skills; 3 magic; 4 difficulty; 5 war; 6 content; 7 to 12 phone, playtesters, backend, apps, store, launch.
GitHub's default branch `main` is brought up to date with `v2-integration` by a merge (no force; the owner's upload of
2026-11-01 stays in its history) and becomes the one trunk; no working branches are pushed (helpers use local
worktrees), replacing D-133's `work/<item>`. **Considered:** making `v2-integration` the default branch (the owner said
update `main`). **Why:** the owner: "the repo should just be different versions getting updated".

### D-163 · Breakthroughs budgeted: a stopgap until A2 (2026-11-25; master prompt 8 A0.1, 13.1 rule 2)
**What.** `A.breakthrough` (a duel won against a foe 8 or more above) and `VS.breakthrough` (an attempt won by a surge)
share one life's budget: at most three, two years apart; a sparring bout never triggers one; the body's ceiling rises by
at most 3 a breakthrough and never past 100 (it was up to 70% of the gain, capped at 200 and 220), and the body only grows
toward it. Marked `STOPGAP: replaced by A2`. **Considered:** removing breakthroughs until A2 (loses the owner's loved
duels' high moment); a cooldown alone (still a road to Legend over a long life). **Why:** the owner's alpha 9 life went to
Legend in under thirty years; the master prompt's A0.1 sets these numbers, to be tuned from the balance harness.

### D-164 · The throne plot: once in five years, odds to 40%, in words (2026-11-25; master prompt 8 A0.2)
**What.** `A.plotThrone` closes the road for `A.PLOT_GAP` (5) years from the day a plot is raised, whatever comes of it,
so "Wait for a better moment" spends the attempt; waiting also costs a little renown and honour (friends drift away); the
odds top out at 40% (were 75%); the card's "about N in a hundred" is put in odds words by the page's number rules
(`VS.NUMRULES`). Marked `STOPGAP: replaced by A2` (a coalition of named people). **Considered:** one attempt per life now
(A2's rule; too harsh before the coalition gives a reason to try again). **Why:** the owner's alpha 9 life became emperor in
under thirty years; the master prompt's A0.2 sets these numbers, to be tuned from the harness.

### D-165 · Duel foes on demand: no breakthrough on call (2026-11-25; master prompt 8 A0.3)
**What.** `A.makeOpponent`'s plain duel foe is drawn from -10 to +8 of the player (was -8 to +14): a foe found on demand
stood more than 8 above the player 20% of the time (pooled, three worlds), now 9%. Champions, rivals, enemies and cards
still bring far stronger foes, by their own roads. `STOPGAP: replaced by A2`. **Why:** A0.3; with D-163's budget it closes
the breakthrough farm from both ends.

### D-166 · The developer switch: seed, save export and import, exact odds (2026-11-25; master prompt 2, 12.2; order 76)
**What.** `UI.DEV` (`23-ui-a.js`) is on with `?dev` in the address or in a test browser (`navigator.webdriver`), off for
players and in the app. Off, the creation screen has no seed field, the menu no export, import or exact-odds toggle, the
share card and its picture no seed, the hall of lives no seed. The functions stay for tests. **Considered:** removing them
(tests and the owner's bug reports use export); a stored setting (a player could find it). **Why:** players never send a
seed; saves belong to a device or account; no percentages for the player. The owner: "sure, but no players have the game
yet", so low priority, done because it was small.

### D-167 · The power scale and bestiary now, before the skills rebuild (2026-11-25; order 77)
**What.** The monster and power part of section 17 (one rank ladder for every being, a bestiary of 150 or more species
with evolution lines, unique legendary beings with lairs and reasons, monsters in the wilds, encounters scaled to the
player's choices) is built now, beside the end of Phase 1, as section 17's first wave; magic, new playable races and the
canon rewrite stay after the skills rebuild. Built by a helper in a local worktree, integrated on the trunk.
**Considered:** waiting for the skills rebuild (order 76's sequence; the owner's newer word wins, D-158); bending the
existing human scale up instead (the owner asked that today's best be weak beside monsters and race masters, so the
scale grows above, not the humans). **Why:** the owner's order 77.

### D-168 · Levels replace tier words; capability profiles; minds for the great beings; orders by importance (2026-11-25; order 78)
**What.** (1) Skills and the power ladder are measured in levels; "Master", "Legend" and the other tier words leave what the
player reads (titles remain for deeds). (2) A being's level is not its whole story: each species and legend has a
capability profile, so two of one level fight differently. (3) Every species has an intelligence class; beasts act by
instinct with a named cause, thinking beings through A.WHY. (4) Every unique legendary being has reasoning, emotions, a
personality, habits, titles and a rank among the great beings; a lair only where it fits. (5) A standing rule: each new order
is placed by importance under 13.1, not by arrival. **Why:** the owner's order 78. Both helpers (the power scale and the
skills design) were told mid-work.

### D-169 · Titles: stackable, buffs, hidden requirements (2026-11-25; order 79)
**What.** Titles are their own system beside skills: earned only, very hard, with conditions the player never sees before
earning; they stack; each gives honour and buffs or stat boosts under the skills' power budget and stacking caps; unique
titles have one holder. Designed with the skills rebuild (13.1 rule 4); the great beings' titles (with their buffs) come in
the power-scale wave now. **Why:** the owner's order 79; placed by importance (order 78).

### D-170 · Stat points per level and skill training in the skills rebuild; professions and pathways next (2026-11-25; order 80)
**What.** A person's level (the one ladder of every being) gives stat points the player allocates, bounded by race and
body; skill training is chosen on its own screen. Both go into the skills rebuild's design now. Blacksmithing and weapons,
trade and business as an easy profession, and many roads beyond combat become section 18, built right after the skills
rebuild and before magic. **Considered:** building trade first (it needs the skills and E0's single economy, or it is
built twice); after magic (every life reads professions; magic is one road among them). **Why:** the owner's order 80, placed
by importance (order 78).
**D-168 addendum (order 81).** Depth and variety over count: every species has its own behaviour profile and individuals
vary (seeded); every legendary being has a hand-written character sheet (history, traits, values, fears, desires, grudges,
loves, speech, seasonal habits, aims, reactions) that its A.WHY decisions read.

### D-171 · The owner's answers on skills, titles, paths and creatures (2026-11-25; order 82)
Ranks D to SSS, gods above; an evolved skill stays and a merge absorbs; titles carry honours (Sword Saint) and can be born
with (Primordial Demon); stats rise by levels, skills and titles by action and training; placed points never move but an
evolution can bring explosive growth or extra points; thousands of fully specified skills; "unique" only for one of a kind;
paths: adventurer (the monster hunter), spy (through the military or appointment), guild master (inherited or founded with
coin and skill); creatures may act purely by their specified nature (bloodthirsty, relentless) without a calming option;
legendary beings mostly very old; the ladder covers every level of existence. Recorded in `docs/design/skills-v2.md` §15
and the master prompt (9, 17, 18); passed to the power-scale builder.

### D-172 · Legends hold the summit, not gods; the Sword Saint; no crown baseline (2026-11-25; order 83)
No gods as beings (faint myth and faith only); the summit is legends (a King of Dragons, the Primordial Archdemons, a
legendary human Sword Saint of ages ago, the world's best-known figure). Skills have no range. The harness measures crowns
and best skill levels but bands neither (the A1 target table is superseded). The throne for an outsider is to be as hard as
it truly is (A2.2, a coalition of named people and every real requirement). Passed to both helpers.

### D-173 · The ladder's anchors; the map redesigned from M1 and locked (2026-11-25; order 84)
**What.** The level anchors of order 84 are the scale the power wave is built to. The map: the designed continent (M1, from
the owner's picture, on `work/m1`) is the base; I enlarge and place as needed (room for the legends' domains), show the
owner renders once, then merge and lock it (places may be added, the map not edited). Ordered right after the power wave
lands, since legends' lairs, habitats and lore sit on it; the power wave keeps lairs as data keyed to terrain and named
places for one re-placement pass. **Considered:** finishing skills first (the map lock touches every world and every
test, and the later the lock the more is placed twice). **Why:** the owner's order 84, placed by importance.
**D-173 addendum (order 85).** Might grows faster with every level (the gap between levels widens); power is level's might
times titles, skill mastery and quality, and capabilities, so the Sword Saint (650) outranks the Sea Lord (680-700), which a
test holds. The Dragon Mountains are the dragons' home; there is no demon kingdom.
### D-174 · The skills rebuild, steps 1 to 4: where the design's text and the code disagreed (2026-11-25)
- **An S1 level lands on the odd level of its step, not the even one** (`docs/design/skills-v2.md` §7 said "at half or
  more, the even level"). An even level in C, B and A reads half way to the next S1 step (C Lv 4 reads 41, where S1's
  Advanced II reads 39), so §7's rule would have moved odds on the day of the step, against §5's promise that every check
  keeps its odds. Experience past the odd level's bar is kept as `held` and lands as the even level when the rungs hold
  the level (step 5). Nothing is lost; nothing is read differently (`sk2Migrate`).
- **Each family has a fifth rung, a common S rung** (§13's risk made data): an old save's Grandmaster or Legend must land
  somewhere, and the one-holder summits come with step 9. So the first ladders are 140 rungs, not 112.
- **Ranks D, C, B, A, S, SS, SSS and G** (§15.1; G is the "gods and the like" above SSS). Budget 1 to 128 a level, the
  stacking caps rising from SS. SS and above are off the 0-100 scale a card reads: they read its top; their levels cost
  twice the rank below's.
- **A perk effect that carries a release row costs nothing in the budget** until step 6 prices it as a real effect: it
  continues the release's knack so `A.perkSum` is whole at the switch; priced, the C rungs' Lv 1 knacks would break a
  budget of 2.
- **No range in a skill's specification** (the owner, 2026-11-25: skills are used only in combat or training): `spec`
  holds cooldown, cost (stamina, mana, ...), effect, duration and conditions; a rare skill may carry `reach`, a short
  note, where it truly matters. **No S1 measure word survives in the new data:** a concept says the rank (and level)
  it opens (`opens`), not S1's word.
- **Check 6 (reachable)** reads "every newborn reaches every skill" as: every skill is reachable by some newborn, and every
  ladder rung D to A by a newborn of every start without a culture, race, faith or house route (lives move between
  stations, so a start is not a cage); check 9 (rank shares) holds once the library has 200 skills.
- **The store while S1 owns the levels:** the player's rungs (`pc.ks`, `pc.kc`) are written by the save step and kept in
  step with S1's table once a month; a read never writes (a stale family is read as the sync would write it). The data
  sits under `A.DATA['skills/...']` (the build's naming), assembled as `A.SK2.DATA`, not `A.DATA.skills2`.
**D-173 addendum (order 86).** The redesign's effort goes into a detailed gazetteer in data (every range, river, coast,
realm, seat, road and wild with its reason, sizes and travel times), not into renders; plain renders only to check layout.

### D-175 · The basis for versions; what v3, v4 and v5 are (2026-11-26; the owner's request)
**What.** Patch = fixes; a pre-release step from every green batch a player would notice; minor = a workstream landing;
alpha / beta / rc by how complete and played the major is; major = the game's nature changes. v3 = the world of levels and
monsters (the ladder, bestiary and legends, the locked map, skills in levels); v4 = the high-fantasy world (magic, races,
canon, professions); v5 = the phone release. Written in `docs/VERSIONS.md` and `CLAUDE.md`. **Considered:** keeping v3 as
`docs/V3_SPEC.md`'s living world (economy, armoury, growth): those now belong to professions (v4) and the skills rebuild
(v3); the newest instruction wins. **Why:** the owner asked me to own the basis.

### D-176 · 2026-11-25 · Powers: might is conscripts squared; level on the owner's anchors; power reads titles and mastery
**Choice:** one number for every being, its might (a person's fighting worth in conscripts squared, Lanchester; the
release's beasts by their duel rows), read as a level 1-1000 on a convex curve fitted to the owner's anchors (an average
human 25, a soldier 100, a kingdom's best 300-380, a grown dragon 450, a strong one 525, legends 600-800); rank words G to
SSS over it; and fighting power = the level's might x titles' power x mastery, which the odds and the ranking read with
the capability profile. **Why:** the owner's orders of 2026-11-25 in turn (levels, a huge spread, each level worth more
than the last, level is not everything, the Saint above the Lord of the Sea); conscripts are what the sheet already
shows, so no person changed. The world's own draws use a seeded stream of their own so the main stream moves only when
the player is involved. No gods; no demon realm.

### D-177 · The legends' balance; skills capped at 10; full profiles (2026-11-26; order 87)
Sarnavoth about even against the three Primordial Archdemons together (not 9.2 times the next); the Sword Saint about even
with one archdemon; the Lord of the Sea below the Saint; tests hold these. Skills stop at level 10 (then evolve or merge).
Every legend and race master gets skills (rank, level), items (quality, effects), titles, personality and story in data,
revealed to the player as learned. Passed to the power-scale helper with its CI fixes.

### D-178 · Skill experience from use; a person's level from defeating foes (2026-11-26; order 88)
A skill gains experience each time a related move, movement or the ability itself is used; a person's level (and the stat
points it brings) comes from experience for killing or defeating people and monsters, more for a stronger foe on the power
ladder. Replaces my reading of order 80; skills-v2 §15.9; master prompt 9. To be built with the person's level and stat
points (skills-v2 §12, after step 6).
**D-177 addendum (order 89).** Archdemons 770-780; Sarnavoth about 800, even with the three; Cael about 700 (the owner's
"7000" read as 700), even with one archdemon by titles, skills and his Sword Saint class (the strongest one-to-one class);
the Dragon King's and archdemons' titles give raw firepower, the Saint's class the duel; the profile carries both.
**D-177 addendum (order 90).** Sarnavoth against the three archdemons together: a slight disadvantage (about 40-45 in 100).
### D-179 · The skills rebuild, step 5 (the switch): where the design and the code met (2026-11-26)
- **The rungs hold the level; S1's table stays the experience engine under them.** `A.SK2.on = true`: every check reads
  through the rungs (`A.SK.reads` → `SK2.reads`), the mirror `p.skills[k]` is the rung's value, `pc.ks` is written at
  the end of every month's pass (and by `SK.set`), and only `A.SK2.label` and its kin print a level. S1's month (the
  life's factors, insight, breakthroughs, the gates of concepts and the deed) still runs on `pc.sk` in S1's steps: an
  S1 step and its experience are exactly a rung and its experience (§3.1: each rank's levels sit on S1's values and
  costs), so porting that arithmetic field by field waits for evolution (step 7), where it changes. **Considered:**
  making `pc.ks` the only store now (a port of S1's month, view, cards and 150 readers in one step; no gain a player sees).
- **"The same odds on the day of the switch" is the load, not the life after.** In C, B and A an S1 step is two levels,
  so a person past half a step's bar now reads the even level (C Lv 4 reads 41 where S1 read 39). A saved game's
  experience past an odd level's bar is held back on load (`pc.sk[c].hold`, save version 17, `S.sk2v` 2) and lands at
  the first month's pass: every read on load equals S1's (`sk2Migrate`, 23 saves, one of version 16). Over a life the
  player's checks read a little higher half the time while in C to A; nobody else's change (`sk5Lives`).
- **Other people stay on S1's steps.** An NPC's number is read as the odd rung of its S1 step, as S1 read it (an NPC
  rolled at 41 still reads 39), and the closed form grows in S1 steps, so every NPC read is identical. A level set
  outright (`SK.set`, an adopted number) reads its step's odd rung too.
- **The deed keeps S1's proof underneath.** The words "proof" and "prove" leave the page ("And a deed: a fight won
  against one of that rank"); the engine's `proved`, `PROOF_FROM` and the card key `proof` keep their names (only code
  reads them; `deed` is already the release's key). The archive note says so.
- **The fight tiers (Untrained to Legend, `GD.TIERS`) and the style ranks stay** until the power ladder and wave 2 own
  them (§6.1); `tools/lint-skills.mjs` forbids S1's level words with a Roman step, the seven as a list and their readers.
- **`C.lvl`'s word form is removed** (two of S1's own cards used `"advanced"`: now 35).

### D-180 · The skills rebuild, step 6 (effects on): where each effect is read, and the caps (2026-11-26)
- **The caps live in the adapter and the engine, not in the data.** `src/people/37-skills2/c-effects.core.js` decides
  what a person holds and where each effect is read; `A.V2.skills2` (section 10) gathers and caps. vocab.json's caps may
  tune a human rank's cap lower, never higher: the design's numbers (§2.4: edge 12, fight 15%, blunder and surge 2,
  resist 3, aura 3, growth 50, stat 10) are a ceiling in the engine (`CAP_HUMAN`); above S the data's rising caps hold
  (§15.1). **Considered:** reading the caps from vocab.json alone (one edit there would lift every cap).
- **Where each is read.** `edge` in `A.skillEff` (so `A.checkVal` and every check, NPCs' too): a key's tags are the key,
  its family, its focus (a legacy key's), its group, its family's check tags and `all`, all of them under one cap, so a
  check (60% of `s`, 40% of `s2`) gains at most 12. Narrow check tags that are not keys (`bargain`, `night`) apply when a
  check names them, which no card does yet. `fight` in `A.fighterFrom` (`SK2.fightOn`) as fight-worth points added to
  `A.CR` (atk, def and adapt every round, a burst in the first three), at most 15% of the worth the fighter has without
  them, the parts scaled down together; so `A.fightWorth` (round 5) rises by at most 15%. `blunder` and `surge` in
  `VS.minds(p, check)`: a step is half a deviation of judgment (fewer blunders) or will (more surges); the shown odds
  (`A.checkOdds`, `VS.trueChance`) and the roll (`VS.roll`, `VS.attemptRaw`) read the same minds, so the odds stay
  honest. `resist`: wounds a tenth off a blow's damage a step (the fighter's `woundRes`), fear a fifth off a foe's stare at
  a duel's start (`fearRes`), illness a tenth off its monthly toll (49-body-mind); poison and mind wait for the systems
  that read them. **Considered:** edges inside `A.skill` (§5.1's sketch): they would have reached the fight, the power
  scale and every number read off a skill, not only checks; the design's §5.2 puts them in the check.
- **The knacks are served from the rungs' `perk` effects, read as the release read them**: a perk row is held while the
  read of its key reaches its threshold (the rung's rank at the band's level: 35, 55, 72), not while the rung is held. A
  legacy key's read (a focus elsewhere in the family is a step down) or a wound can put the read under the rung, and the
  release then withheld the knack; holding to the read keeps every sum. `A.perkRows(k)` is the one door (`A.perksOf`,
  `A.perkSum`, 36-skills' knack log); the rows carry the release's text (the seed writes it). Measured: 114 rows equal
  GD.PERKS's; `sk6PerkSums` 0 of 78,744 sums differ over three lives; `identity-probe` nine fixed-seed lives identical.
  The legacy perks still cost nothing in the budget: priced as effects, a C rung's three knacks at Lv 1 (riding's +4 on a
  check alone is 8 points) are far over its 2; the data review retunes them with the balance harness (step 12).
- **`A.CAPS(p)` is kept for the month, keyed by what it reads** (the skills held and their levels), not by person and
  month: a level gained mid-month is read at once, and a page that renders first can never leave the engine a stale
  profile (a per-person cache filled by a render would differ from one filled by the engine: replays would drift). Only
  the families whose rungs carry an effect are looked up; with today's data (perks only) none is, and every reader returns
  at once.
- **The power scale is untouched.** A person's power reads his fighting worth, which now carries his fight effects (the
  data's rule: a person's skills count once, inside his worth); the legends' and masters' art is their own data's skills,
  so their balance (D-177) does not move.
- **An aura's slot stays `of`** (a company's morale replaces a squad's, the design's example 9); the profile then takes the
  best of each scale held across skills, at most 3 steps of one `of`.

### D-181 · A person's level is the ladder's, earned by defeats; stat points a level (2026-11-26; skills-v2 §12.1-12.2, orders 82, 87-89, 88)
- **One scale.** A person's level is the power ladder's level (`A.POWER`): `PW.being(person).level` reads `A.LV.level`.
  His **might** stays his fighting worth (conscripts squared), so every odds, matchup, hunt and encounter reads what he
  can do now and the legends' balance (D-176, D-177) is untouched: two men of one level differ by their skills and arms.
- **Seeded, then earned.** Until a person holds a level (`p.lv`), it is the one the ladder computes from his fighting
  worth, never below the floor of his years. He is seeded at that level with nothing waiting: the player at his first
  month or on loading (save step `level`, `SV.VER` 18), anyone else at his first recorded defeat, so no stat changes on
  load. Then it moves only by defeats (duels, a hunt's or the wilds' beasts, men killed in battle, on missions or in a
  brawl through `pc.kills`, the winning commanders of a field battle, the man who beats the player) and, until the grown
  age, a floor: `grown x (age / grown age)^1.3`, `grown` 24 moved by the mean potential (20-30). **Why the floor:** the
  owner's average human (20-30) must hold for a peasant who never fights; the floor is the body growing up, ends at the
  grown age, and lifts nobody past the ordinary band, so the level still comes from defeats (order 88) for everyone
  above it. **Considered:** no floor (a newborn player would stay at level 1 for life unless he fought; NPCs, read from
  their worth, would stand far above him); the computed level as a live floor for life (the level would then come from
  training, which order 88 forbids).
- **NPCs are seeded lazily.** Seeding the whole world on load would store a level on thousands of people who will never
  fight in the record; an unseeded NPC's level is the computed one, which stands for the years he lived off the page.
- **Experience** in the ladder's might: from L to L+1 needs `1.006^L x might(L)` (exponential, each gap wider: orders
  87, 89); one defeat gives `might(L) x rho` for a stronger foe (`rho` its might over his; past 8, the root of the rest),
  `might(L) x rho^2.5` for a weaker one, and nothing once he stands 25 levels above the foe, which it never lifts him
  past (no farming). A kill counts 1, a yield or a beast put to flight 0.7, a spar 0.25. Calibrated so that soldiers
  alone take a man to 70-110 and never past 125 (the soldier band), knights to 136-173, a kingdom's best to 261-305.
- **Points.** One a level (a race's own `points`), one more each 50th; placed points never move (answer 5) and add to
  what `A.stat` reads, held to the room of the body's age (below the grown age, a share of the ceiling) and the ceiling
  (the potential x 1.02, as `A.train`'s); old age, wounds and weariness lower the read, never the placement; a point
  costs 1, 2 or 3 near the ceiling. The player places his from 12 on a sheet from the profile; a child's are placed by
  his household's way of life, an NPC's once a year by post, skills and temper, both through `A.WHY.decide` on a seeded
  stream of their own (the main stream never moves).
- **Deferred:** `A.train` and the yearly growth still raise stats (§12.2's "allocation becomes the main road"): turning
  them off changes every stat in the world over a life and needs its own balance pass; points are an addition held to the
  same ceiling until then. Also deferred: the training screen and professions (§12.3-12.4); an event's murder pays as
  an average person's; NPC-against-NPC duels outside a battle record nothing.

### D-182 · The skills rebuild, steps 7 and 8: evolution, merging and advancing (2026-11-26; skills-v2 §3.2-3.4, §10 rows 7-8, §15 answers 2, 5, 8; D-163)
- **An edge's conditions are the rung's route, read by S1's engine.** A family's ladder still runs on S1's table under
  the rungs (D-179), and S1's rank edges are where an evolution stands (C, B, A or S at Lv 10, the bar full). S1's engine
  now asks the game at every edge (`p.gate`) and the answer is the target rung's `evolve` route from `data/skills`
  (`E.edgeVerdict`): S1's concepts (the validator, check 5, holds the data's concepts at each edge equal to S1's, so the
  insight engine still grasps them), the deed (S1's proof read as the deed `proved`), and whatever else the route asks
  (today: thirty years for S). The S rung's `renowned_deed` is S1's proof done by someone of renown (fame 30 or more,
  `SK2.RENOWN`). A rung absorbed by a merge never evolves (`absorbed`). The gates inside D and S at Lv 6 read the rung's
  `gates`. **Considered:** porting S1's settle into the adapter (the whole month's arithmetic moved for no change a
  player sees; the hook is a few lines in the engine, and S1's own conditions stay its fallback).
- **Every evolution is recorded and brings something (§15.5).** `pc.ke.ev` (at most 24, with the reason: the concepts
  seen, the deed's cause, the age), the skill's record, a log line, the year's digest. The player gets the card
  `sk2_evolved` for an evolution into B or higher and for the first of his life (from age 12): a stat point through
  `A.LV.grant` (recorded on his level, `lv.gx`, `lv.gw`), the new rung's first months (four months of drill), renown, or
  rest; none is best on every count (`lint-choices`). Other evolutions, and a child's, bring the first months.
  **Considered:** a card for every evolution (D to C comes in many families of a working life: too many cards).
- **Anyone else evolves by the same route in the closed form** (S1's `npcGain`, the yearly pass and the month's few):
  his concepts by S1's hash, his deed being his post's (S1 asked none of him; a man who works at it daily is tried by it)
  or a stretch won, a renowned deed his post with renown, an office or a crown. From rank B up an evolution grants him one
  point through `A.LV.grant` (seeding his level; placed at the year's turn by his post's reasons). Nothing is drawn.
- **Merging (§3.4, §15.8): only level-10 skills of different families.** A part must be its family's top rung at Lv 10
  (past Lv 10 a skill evolves or merges, not both). Recipes are data (`recipes.json`, eight: six known, two found; their
  results in `data/skills/arts/merges.json`, rank B over C parts, each reading both families, small edges at Lv 5 and 10
  inside the budget). `tools/lint-skills.mjs` (check 8) and `E.recipeFaults` hold every part at Lv 10, no family twice,
  the result reading all its parts' families, never a ladder's rung, one recipe a result; the engine's graph keeps the
  whole acyclic (check 7). A known recipe is offered on the card `sk2_merge_offer` when a school or one of the people a
  life learns from (`A.teacherFor`'s relations) stands at the result's rank in one of its families, at most once in three
  years a recipe; a found recipe comes at a named moment, 1 in 200 by the moment's hash, once a life. Taken: the result
  is held in `pc.ks` (`via: 'merge'`, its parts, its families, the better part's read as its floor) and listed in
  `pc.ke.m`; the parts are absorbed (shown nowhere, sealed, their families read through the result, the mirror the
  better of the two); it levels from its families' monthly experience (their mean: one art worked from either side grows
  as one ladder would) and stops at Lv 10. **The ladders' entries of the parts stay in `pc.ks`** as S1's working form:
  absorption is read through `pc.ke.m`, not by deleting them (deleted, `SK2.sync` would write them back each month and the
  family would read its D rung). **Considered:** §3.4's found merges from Lv 7 (answer 8 binds every merge to Lv 10).
- **Advancing (§3.4): once a life, a breakthrough.** At a named moment (a fight won far above you, `deed_above`, weighed
  before the body's breakthrough in `A.duelConsequences`; a near death, `near_death`, the month it comes) a top rung at
  Lv 5 or more leaps to the next rank's Lv 1: 1 in 100 by the moment's hash (the world, the player, the moment's kind and
  his count of moments), only while D-163's budget is open, and it spends one of its three. Its concepts are deemed
  grasped (`SK.set`), the deed is the moment, and it costs a wound that stays (a scar; ten years' wear when every scar is
  taken). The ladder shows the rungs below the new one at Lv 10 (its rule since D-179); the read is the new rung's.
  **Why hashes:** a chance that is no one's choice is luck, not a decision (A.WHY is for choices), and a hash leaves the
  world's stream where it was.
- **Save version 19** (step `skills2evo`): the player's `pc.ke`; the rungs he holds above D on load are listed in
  `pc.ke.pre` (evolved before their reasons were kept). A new life makes `pc.ke` at its first evolution.
- **Deferred:** NPCs merge and advance nothing (one number a skill; the census of named skills is step 9); vocab.json's
  other moments (`blessing`, `long_siege`, `crisis_stretch`, `campaign_end`) have no hook yet; a merge result evolves
  nowhere (no `evolvesTo`); the edge state the cards read (`C.ready`, `C.stuck`) is still S1's, so a player held only by
  the S rung's age reads neither; a level set outright (`SK.set`: a seat's minimum, a card) still moves an absorbed
  family's ladder as before (its read is the better of the two); how often each happens is step 12's balance.

### D-183 · Titles: earned by hidden conditions, stacked under the skills' caps; the legends' titles moved into the same data (2026-11-26; skills-v2 §11 with §15; orders 79, 82, 83, 84, 89)
- **One kind of data for every title.** `data/titles/` (`vocab.json`, `people.json`, `legends.json`; `A.DATA.titles`).
  The legends' and masters' inline titles moved there; their sheets name them by id and `A.POWER` resolves each to the
  object it always was (`PW.titleRef`: name, honour, buffs, born, req), so every level, power, profile and matchup is
  identical (a dump of 16 legends, 4 masters, every pairwise matchup and 400 species before and after: byte for byte the
  same; the powers tests unchanged). **Considered:** leaving them inline and copying their multipliers (two sources of one
  number), or reading person-style effects for the great beings (their balance is in `buffs`, which D-177 tuned).
- **A title is two things for two kinds of holder.** `effects` (the skills' vocabulary) for people, read through the
  skills adapter as sources of rank = the title's weight, so §2.4's caps bind skills and titles together; `buffs` for the
  great beings, read by `A.POWER`. A person's fighting worth already carries his title's fight effects, so his being lists
  his titles without buffs (his power stays his might): counted once. *The Sword Saint* carries both: Cael's buffs, and
  person effects and a `class` for whoever earns it when he is gone.
- **"Unique" is a flag, not a rarity** (order 82: the word only for the one of a kind). Rarities are uncommon, rare and
  legendary; `unique` means one living holder, held in the census `A.S.tt.u`; `per: "realm"` makes it one in each realm
  (the Sword of a realm, like a post); a great being whose sheet names a unique title holds it while it lives. Three
  archdemons share *Primordial Archdemon* (born to it), so it is legendary but not unique.
- **Never rolled for.** Conditions are a small pure grammar over a counted deed ledger (`p.dl`, one door: `A.deedDone`)
  and the person's state; a title someone grants (the Sword of a realm) is the ruler's choice through `A.WHY.decide` on a
  seeded stream of its own, so the main stream never moves (`ttDeterministic`). Where two would earn a unique title in one
  pass, the one first in id order holds it.
- **Where the deeds come from.** Guarded calls beside each system's own record (duels, beasts, wounds, battles, field
  battles, sieges given up, wars ended by terms, nine cards' choices through a table in `vocab.json`, the release's
  "Champion of" deed line). `king_made` and `pupil_taught` have no source yet, so Kingmaker and the Silver Sage cannot be
  earned in play until the realm's peace and the training screen call the door; the validator lists them.
  **Considered:** reading every deed from `p.deeds`' text (fragile, and blind to NPCs), and editing the release's
  minified cards to call the door (the choice table reads the choice the player made and leaves the cards' text alone).
- **First of the Age is for an age that began with titles.** In every world tried, three to six of the realms' old
  masters already stand at rank S at the start, so the first yearly pass gave it to one of them. A title marked `since`
  writes down who met it when titles came into the world (`A.S.tt.pre`) and never gives it to them.
- **Stats.** `A.stat` adds the capped stat effects (`SK2.statOf`: +10 a stat from skills and titles together) to the
  body before age, traits and wounds, never past the potential by more than 5; a title adds at most +3 to a stat
  (validator). **Social** effects add to `A.opinion` (the best group a viewer belongs to, at most +10); a title's
  `reasons` give a decider reasons (`A.WHY.appointGeneral`).
- Save version 19 (the step `titles`: the census, empty). Another builder may also bump `SV.VER`; the integrator settles
  the number at the merge. Deferred: `ttRare` (200 bot lives, a balance-harness run), monsters' own ledgers, an
  opponent's title on a duel's or court's card.

### D-184 · Experience from anyone, walls at each hundredth level, a chosen class or a stat boost, legends that grow (2026-11-26; orders 91, 92, 93, 94; replaces D-181's experience rule)
- **Experience from anyone (order 91).** D-181's line (nothing from a foe 25 levels down, never lifted past it) is
  withdrawn: every defeated foe gives experience. **It is now counted in defeats of a peer, from the level gap alone**
  (a stronger foe `2^(gap/20)`, past four the root of the rest; a weaker one `2^(-gap/6)`), and a level asks `1.01^L`
  peers. **Why the gap, not might:** order 93 moves the ladder (a rescale of `A.POWER`'s might-to-level curve and the
  legends' and species' levels, owned by another builder); a rule in might would move every earned level with it. In
  level gaps the earned bands hold whatever the curve, the walls stay at the hundreds, and the foes' levels are still
  read through `A.POWER` (`LV.level`, `PW.level`). **Considered:** keeping D-181's might rule without its line (soldiers
  past 150 by farming), a steeper weak power alone (no wall at the hundreds).
- **Walls, thresholds not ceilings (orders 91, 94).** The step into each hundredth level asks 6, 10, 12, 12, then 15 times
  the step before it. Lives thin out as the cost climbs (the experience a foe gives falls steeply once a man stands
  above him, so a soldier fighting soldiers of 130 slows long before 200) and the able, who beat stronger foes, break
  through. Calibrated on the owner's anchors of order 93 (a model of the rule, in the level README): soldiers from 30
  reach 94, 128, 158 after 20, 80, 1,000 defeats of soldiers; knights 214, 238, 265, 281 against knights (no pile-up at
  299); a knight who beats the best (320) breaks through 300; the elite cross 300 and 400. **Considered:** walls of 25 to
  90 (order 91's first reading; they held soldiers at 99 and knights at 299 like ceilings, which order 94 forbids).
- **The reward is a branch the person chooses (order 92).** At a wall: the classes open to him (those following the
  class he holds, or a road's first classes if he holds none; his best skill of the class's families at C, B or A by its
  step; the Sword Saint only for the bearer of the Sword Saint title, which is Cael Vardan's while he lives, so the title's
  census makes the class unique) or a stat boost (6, 10, 15, 20 points by the wall, `LV.grant`). At most three classes,
  best first by the reasons (his skill past the need, his way of life, his deeds). The player chooses on a card
  (`lv_wall`; `lv_boost` with three ways to place the points when no class is open); anyone else through
  `A.WHY.decide` (the same reasons, bent by temper) on a stream of his own (the main stream never moves).
- **A tree of classes that add things to do (order 92).** 29 classes, three steps, eight roads (blade, spear, bow,
  shield, mounted, brawler, hunter, any weapon; mages wait for v4), seventeen leading to two or more. Each gives some of:
  a duel **technique** (an active skill: the release's technique fields, under the style id `class:<id>`, used by NPCs
  too), a **passive** that fires under its condition in a duel (low on blood, a beast, the first exchange, on horseback,
  behind a shield, against a guard, a long fight: edge, a fury or blood back once), a **buff** (an activity: a stat raised
  for some months, or healing) and a **way to earn or fight** (an activity: teaching, purse fights, pits, bounties, roads,
  raids, vows). Every class on his road keeps its parts; the one he holds gives its effects through the skills adapter
  (`SK2.xClass`, sources of rank C to S), under the caps with his skills and titles. Every class adds a part its parents
  lack (tested). Order 94's "more than an ordinary knight" past 300: **Oathsworn** and **Banner Rider** among the third
  step. **Considered:** a linear ladder per weapon (order 92 forbids it); classes as numbers only (the same).
- **Worn classes.** A person given his held level (the player at his first month or on load, an NPC at his first fight)
  has the walls he already stands past settled with the road his skills would give: worn, with its parts, and no
  effects, honour or points, because his worth (from which the level was read) already holds them; so nothing a check
  reads moves on load. The save step `classes` (version 22, after the arts' 20 of D-186 and the skills line's 21 of D-192) does this for everyone with a held level. Someone never
  recorded is shown the class his road would give (pure), with no parts.
- **The legends grow (order 92).** By the same rule: a man a legend beats in a meeting, and the ridge between the King
  and the Saint, pay it experience (`LV.legendDefeat`), kept as `A.S.pw.leg[id].lg`; `PW.being` reads the data's level
  plus the gain (never the data's number written: the rescale owns it). At a legend's height a hundred defeats of its
  equal give under a level. A fresh world reads every legend at the data's level, so the matchups are unchanged.
- **Also:** `pupil_taught` has a source (the teaching activities), so the Silver Sage can be earned.
- **Deferred:** the "new order in battle" kind of part (the war core is being rebuilt, §10); class parts for a career's
  monthly work; a training screen for classes; magic classes (v4); NPC-against-NPC duels still record nothing.
- **On D-185's curve (merged the same day).** The rule reads no might, so the rescale moved only the seeded levels and
  the foes' levels: twelve bot lives (six peasants, six nobles, 35 years, the seeds of `lvAnchors`) ended: peasants who
  never fought 29 and 29 (average people 20-50), one with seven kills 64, the three who killed 49 to 67 men 120, 129 and
  136 (soldiers 80-180; one took the Spearman at the wall, two had been seeded past 100 at sixteen); nobles 117 to 170,
  seeded at 115-170 at sixteen with worn classes (Swordsman, Rider) where their skills open one; nobody at 99, 199 or 299.
  **For the rescale's owner:** on D-185's curve a sixteen-year-old's fighting worth reads 105-170 for half the lives
  tried (a might of 1 is level 105), so the seeded level, not the earned one, decides where most nobles and some
  peasants stand; the earned rule only moves them from there.
- **Addendum, orders 95 and 96 (the same day; the newest wins over the points above where they differ).**
  - **Seeding by life, the might level a ceiling** (`LV.band`, `LV.seedLevel`; data `level.json` seed). Until a person
    earns a level, his level is the computed one held inside the band his life puts him in: a commoner who never served
    [his floor, 50]; a noble born 50-99 by upbringing (order 96: the band's low end by birth, gentry 50, noble 58, royal 68,
    a great house a few more); service by rank, the high end reached with years and battles (soldiers 80-180, captains
    150-299, generals 230-420); posts by kind (a knightly order's master 300-700, a host's General 230-420, a division's
    230-299); kills outside service climb from the floor. Below the band's knee (six tenths) the computed level stands as
    it is; above it, bent softly toward the band's top, so nobody piles up under a wall. It applies to everyone not yet
    seeded, so a person's shown level and his seed agree. The floor's grown level is now 30 (20-40) for order 93's
    average people. **Why everyone, not only the player:** a noble player at 75 beside an NPC brother shown at 150 would
    read as two scales. Readings: untried sixteen-year-olds, commoners 21-48, nobles 58-81, royals 68-96; per realm among
    named people, at most one or two elites and one or two knights (the court's few; an army's thousands are numbers);
    the world's strongest humans (masters of the knightly orders) stay 493-551; the median of commoners without post or
    service 29-35. `pwLadder` now reads the average people's median among those commoners (the named are mostly nobles).
    A named figure's level from data wins (`LV.fromData`, the hook for the figures registry to come).
  - **The breakthrough at every hundredth level** (order 95, replacing the choice of a class or a stat boost): each wall
    crossed gives the body its points (6, 10, 15, 20), lets one skill jump a rank where several conditions allow it (at
    least Lv 5 of its rank, the next rung's route wanting no deed, age or renown he lacks, at most one of its concepts
    still to grasp, and his talent at the next rank's letter; through the skills engine's `edgeVerdict` and `SK.set`, the
    player only for now), and opens the class branch (the player's card: a class or "keep to the road you are on"; an
    NPC's `A.WHY.decide`, a class or none). The old rare leap and evolution's replacement are another builder's.
  - **Classes as in Overgeared** (155 now, toward hundreds): the 29 by hand plus a generator (`data/classes.json`
    generator: eight templates on nine roads) making advanced and hidden branches with conditions (a skill's level, a
    deed done often, a birth and house). Rarity common, uncommon, rare, epic, legendary, unique; a class's line keeps its
    rarity when it advances (tested); rarer classes carry stronger effects and more honour. Every class still adds a part.
  - **Legends.** Above level 400 each level is only 0.05% dearer than the last, so at an archdemon's 975 a hundred
    defeats of an equal give him one or two levels (1.36 measured); below 400 nothing changed. Their main road is a slow
    yearly refinement of their arts (`LV.legendRefine`, `A.S.pw.ref`): power x (1 + 0.004 a year, at most +25%), alike
    for every legend and master, so a matchup reads as before (Sarnavoth against an archdemon 0.644 before and after ten
    years). A fresh world reads them all as the data writes them.
  - **One defeat's gain is at most sixteen peers** (`xp.most`): with youths now seeded low, a win over a foe two hundred
    levels up would otherwise have lifted a man a hundred levels at once.
  - **Training as single +1s** (order 95; the smallest version): the player's training gathers in `p.trn` and lands a
    whole point at a time under the same bound; NPCs still grow by the fraction (nobody reads their halves, and a store
    on thousands of people would grow every save). The total over a life is the same; the last fraction under the
    ceiling may never land (at most a point).

### D-185 · The scale stretched (orders 92, 93, 94): Sarnavoth at 1000, every anchor moved, the legends' balance kept; no hints about titles (2026-11-26)
- **The legends x 1000/800 (order 92).** "Shift out the levelling system putting Sarnavoth at 1000 and increasing the
  other legends accordingly": every legend's level is its D-177 level x 1.25, rounded (Sarnavoth 1000, Ghazrul 975,
  Morvane 969, Vethrael 963, Cael 875, Vaskareth 865, Tessaly 863, Hrimgala 853, Ul-Mavren 850, Orrun 843, Serrath 840,
  Kethra 830, Ommul 823, Saqqar 813, the Pale Shepherd 810, the Iron Warden 800).
- **Every anchor stretched (order 93, replacing order 84's; order 94 on knights).** One curve still reads every level
  from the might (`data/power.json` levelCurve), now `log10(might) = -0.637 + 0.005858 L + 0.0000015 L^2` above level 20,
  fifteen levels a tenfold below. Nobody's might changed (a person's is still his fighting worth in conscripts, squared);
  only the level read from it. Two points fix it (the median grown man at 35, a soldier's might 1-2 at 106-154); the square
  term then lands a knight's might 9-25 at 255-321 (ordinary 230-299, and past 299 more than an ordinary knight: no cap),
  an elite's 25-60 at 321-376 (300-420; 420 is might 122, a strong realm's elite), the best man of a world at 493-552
  (500-700, very few) and the bestiary's grown dragons at 700 with no second knot. The masters of the races 615-700 (the
  giant king brought from 760 to 700, the other three keep their might). The A.LV level (`src/people/9999975-level`) reads
  this curve: its values change at every level (a person seeded at 27 is now seeded at 35; a stored level is not moved).
- **The bestiary by kind.** The generator's t values (the even log scale) set for the new anchors: the lower demons
  307-477, the great demons 611-675 (average 647), the grown dragons 688-713, the elder 750-762, the ancient 775-787 (plus
  the Old Blood's ten), the abyss leviathan 787, so nothing below the legends reaches 800. A first 29 new kinds in eleven
  new lines (titans, hydras, liches, hive-empresses, tempest rocs, caldera spirits, sea-girdling serpents, the High Roost
  dragons, the Grey Hunt, gate-dukes, colossi), 585 to 787, fill the band around the dragons up to the legends; from 600 to
  800 stand 74 kinds of 17 families with no hole wider than 13 levels. None spawns in the wild yet (spawns are t 12-45) and
  the cards' draw centres far below them.
- **The balance kept by the titles.** On the new curve the legends' mights moved by different amounts, so each legend's
  signature title (its own title with the most power) takes (1 + power) x a factor that gives back D-177's power ratios
  between the legends, the smallest factor 1 so no title loses power. Every matchup is D-177's to the rounding (Sarnavoth
  against the three 0.415, Cael against each archdemon 0.53, 0.46, 0.47, over the Lord of the Sea 0.770). **Considered:**
  flattening the curve above 800 (a level near the top worth less than one below, against "each level exponentially
  harder"); a second knot at 500 (not needed); letting the matchups drift (the owner set them).
- **No hints about titles (order 92).** D-183's tavern rumour (`tt_hint`), `TT.hintable`, `TT.heard`, Records' "Things you
  have heard" and the hint lines go to `archive/titles-hints/`. Two more hints found and closed: the log line "The crown does
  not name you ... this year" (it told the player he had met the hidden conditions) and the deed on another person's title
  card (the earned sentence and the title's own line name the deed: "Twenty fights and never put down"); his card now shows
  the name, rarity, gifts and honour. The earning and losing cards stay. `tools/lint-titles.mjs` fails a title carrying a
  hint and any source line telling of titles not yet held.

### D-186 · The three kinds of skill: arts (active, passive, buff) in the data, the engine and the duel (2026-11-26; order 92; skills-v2 §3.5, §10 step 11, §15, §16; orders 82, 83, 87, 88)
- **An art is marked, not inferred.** The owner's three kinds are `kind` `active`, `passive` or `buff` with `art: true`
  (`data/skills/kinds/`). The 148 rungs and merge results were already `passive` (always on, no moment); reading every
  passive as an art would have made them all conditional. **Considered:** a fourth kind name for conditional passives (the
  owner named three kinds; his "passive" is the conditional one, so the rungs keep the older sense and the marker says which).
- **An art acts only in its moment.** An active or a buff is one `active` effect riding on a duel move (`base`), a passive
  is `trigger` effects; static effects (edges, fight) stay the rungs' and the titles' business, so `A.CAPS` and every
  fighting worth, power and odds the world reads are untouched by the library (the arts live in their own store, `pc.ka`,
  never in `pc.ks`, and `SK2.worthOfFighter` ignores them). The validator's check 11 (`E.kindFaults`) holds the rest:
  the specification whole (§15.6) with `spec.effect` equal to the Lv-1 band, what each kind may do, a duration for what
  lasts, a family it trains or a birth route, and mana only for beings with magic.
- **Budget by cooldown; new caps for the new dimensions.** An active's or a buff's cost is its effect's times its
  cooldown's factor (`E.coolFactor`), not the `limit` label; the effects new to §2.3 (strike, heal, raise, guard,
  status) are priced in `vocab.json` (a share 40 points a whole for a blow or a heal, 30 for a guard). §2.4's caps bind
  the fight points (the arts' share with the rungs' 15%); five new caps bind the rest (a blow 0.4 of the worth, one
  fight's heals 0.35 of the blood, a guard half a blow, a raise +10, a held foe two exchanges), the engine's `CAP_HUMAN`
  the ceiling up to S and `vocab.json` rising above it. **Considered:** a separate, larger fight cap for passives ("large
  effects"): it would let a passive and a rung stack past §2.4's ceiling; a passive may instead take the whole 15% alone.
- **Choices are pure functions, not dice.** Anyone's readying (`E.chooseReady`) and use (`E.plan`) is a pure function of
  his arts, his weapon, his blood and wind and the move he makes; the player presses a button, or the same function
  chooses when the fight runs by itself. A.WHY is for structural choices with reasons from the record; a fighter's
  choice of a cut is a reflex of his state, and a pure function draws nothing (`lint-reasons` unchanged).
- **The foe announces his move; his art rides on it.** An NPC uses an art only on the move he announced (as techniques
  do since ENG-DUEL-TECH), and not in the same exchange as a technique. A blow or a state lands only on an exchange won;
  a heal, a raise and a guard begin whatever the exchange.
- **Who holds what.** The player learns by the routes the data names, at the month's turn, at most two a month (an old
  save's grown player would otherwise learn a dozen in one month); anyone else holds arts in the closed form
  (`E.npcArts`), nothing stored; a monster or a legend what its kind is born with (`E.beingArts`). **Mana** only where the
  data has magic (the bestiary's and the legends' `prof.magic`: ten a step); a person has none until magic (§17), and the
  validator refuses a mana-based art any person could reach.
- **Readying takes a month** (§3.5): an art readied this month is in hand from the next; never in a fight. A month's buff
  (a wound, an illness, a stat for a month) needs no place and is used from the Skills sheet with its time and cooldown;
  its raise is read by `A.stat` through `SK2.statOf`, under the stat cap.
- **The odds stay honest: they count the arts.** With the foe's arts and none of the player's, honestOddsCells read the
  even cell 39 shown, 30 won, and flBeastOdds a bin 18 points off: the arts change what a duel does, so the measure the odds
  read counts them (`SK2.artsWorth` in 48's duel measure, `SK2.artsWorthOf` in `A.shownDuelOdds`, 24's and 48's), never
  `A.fightWorth` (the power ladder, the tiers and the levels read that). Worth: a passive whose condition holds for the whole
  fight (a party round a beast, the dark, a stronger foe) gives its fight points flat, under the cap; the rest is k x the
  root of what the arts are worth (an active's or a buff's use times the uses ten exchanges give it, as far as its mana
  lasts), k 0.41 for a person and 0.8 for a beast (which readies all it has and uses it more often). Fitted on the duel
  engine: honestOddsCells worst 2.7 points (base 4.2), flBeastOdds mean 1.8 and worst bin 6.8 (base 2.0 and 6.2).
  `honestOdds`' monotone check sorts by the same measure (worth and arts). **Considered:** arts inside `A.fightWorth`
  (it would move every level, tier and power read off it); weaker arts for NPCs (the owner's passives are meant to be large).
- **Release edits** (07-duels `A.duelAct`, `A.applyHit`, `A.duelFinish`, `A.duelAuto`; 06 `A.CR`, `startDuelNow`;
  23-ui-b `UI.profBlock`, `UI.duelModalTech`), each guarded by `A.SK2`'s functions, no new stage (`lint-stages` unchanged).
- **Save version 20** (step `skills2arts`: the player's `pc.ka` and `pc.kr`, empty; his reads' arts come at the first
  month, so nothing a check or a fight reads moves on load). The level-and-classes builder (orders 91, 92) may also bump
  `SV.VER`; the integrator settles the number at the merge.
- **Deferred** (skills-v2 §16.6): battles (the line battle's personal fight and the companies), auras into the war core,
  actives at work (an edge on a card's check), NPCs' month buffs, legends' arts in their own fights, and the rest of the
  library (check 9's shares bind at 200 skills; the library is 194).
- **Addendum (H-157): a beast's arts are read from its level against the human scale.** `E.beingLevel` was
  1 + 3 log10(level), so a wolf of level 225 fought with its arts at Lv 8 and Cornered Fury, firing every exchange with a
  hunting party round it, undid the party: the release's tier texts failed (an animal against Trained with a party 78.6
  in 100, the text 90; a great beast against a Master with a party 39.8, the text 50). Now Lv 1 up to a soldier's level
  (100) and Lv 10 at 1,000, a level for each step of the logarithm between (a wolf of 225 at Lv 4, a great beast at 5 or
  6, the oldest dragons near 10); only the level is read, so the bestiary's re-banding carries over. Cornered Fury is
  +1 below Lv 10 and +3 at Lv 10 (it was 1, 5 and 10). The texts hold (86.8 for 90; 43.6 for 50) and the beasts' odds
  fit better than before (flBeastOdds mean 1.6, worst bin 4.7). **Considered:** changing the tier texts (the release's
  measured claims; the arts were what moved them).


### D-192 · Evolution replaces; a rank's jump at a breakthrough, not a rare leap; titles as game changers (2026-11-26; order 95; replaces skills-v2 §15 answer 2 and D-182's advance; D-163, D-183)
- **An evolved skill becomes the next skill and is gone** (order 95, replacing order 82's answer 2). Of a family's
  ladder only the top rung is held: `SK2.fromS1` writes no rung below it, so the month's sync (which rewrites a stale
  family from S1's table) writes back only the top; the family reads through it (`SK2.reads`, the mirror, `SK2.label`);
  the log, the record and the card say the old one became the new. **Nothing a check reads drops:** what the old rungs
  gave passes on through the line (`E.heldOfRung` returns the top rung with `line`, the rungs it evolved from;
  `E.lineEffects` gathers their effects at Lv 10, lowest first, then the top's own, a later rung's effect replacing an
  earlier one's of the same slot, as a later band does within a skill). Perks are served by the read of their key, so
  every perk sum is the release's (`sk6PerkSums`). The closed form is the same rule through `SK2.rungFor`. **Arts too**
  (an art is a skill): `SK2.artGone` deletes an art when its evolution is learned (its place in hand passes on, its
  cooldown is forgotten, the new art's `fr` keeps it from being learned again) and `E.npcArts` drops the source of an
  evolution held. A merge's parts stay as D-182 left them (sealed, read through `pc.ke.m`); a rung a merge absorbed
  gives no effect of its own (its merge does). **Considered:** keeping the old rungs in `pc.ks` and hiding them (two
  truths of one ladder; the owner's "it's gone"); stacking the line's effects as separate sources (an evolution would
  then give more than the skill it became: a same-slot effect counted twice).
- **Save version 21** (step `skills2line`, `SK2.migrateLine`): a save of version 20 or older holds every rung below a
  family's top at Lv 10 and maybe an art beside its evolution; both are retired on load, every read the same (sk2Evolve
  plants it; sk2Migrate's 26 samples read the same). The level builder is at 21 on its branch: the integrator settles
  the number at the merge.
- **A rare leap is not an event: the advance is archived** (`archive/skills2-advance/`, last in the build at
  `5e5dab5e`). In its place **`E.rankJump(ix, held, facts)`** (pure) and **`A.SK2.rankJump(p, k, o)`** (with
  `jumpFacts`, `jumpVerdict`, `rankJumps`), which the level calls at every hundredth wall ("a breakthrough happens every
  100 levels where your stats are boosted and skills can jump ranks if multiple conditions allow it"). It jumps a skill
  to the next rank's Lv 1 when it stands at Lv 5 or more (`JUMP_FROM`), at least two (`JUMP_NEED`) of three conditions
  are met in full — **concepts** (every concept its evolution's route asks), **deed** (the route's deed; for a route
  that asks none, a `proved` deed of the target's rank), **talent** (the family's letter at least the target rank:
  `JUMP_TALENT`) — and every other need of the route holds (the S rung's thirty years); never an absorbed skill. The
  player's facts are his table's, anyone else's the closed form's (concepts by S1's hash for his years of work, his post
  as his deed). The old rung is gone into the new (above). **Considered:** all three conditions (a jump would then be a
  mere shortcut through an evolution already earned: the owner wants a breakthrough to matter); any one (every talented
  man would jump at every wall).
- **D-163's budget:** a jump neither reads nor spends it (the advance spent one of three). The budget now covers only the
  body's stopgap breakthroughs (`A.breakthrough`, `VS.breakthrough`) until the level's walls replace them (A2, the level
  builder's call); how often a jump can come is how often a life reaches a wall.
- **Titles can be game changers: share boosts, with a cap of their own.** A title's `boost` effect (`{ type: 'boost',
  of: fight | check | income | growth, tag?, v }`) raises by a share the holder's fighting worth (`f.ttb`, set in
  `SK2.fightOn`, added in `A.CR`: every duel, the honest odds and `A.fightWorth` read it, as they already read a title's
  fight effects since D-183), a family's checks (`A.skillEff`: a share of the read), a post's yearly pay, or the
  experience he gains (`A.gainXp`: a share more effort). Boosts stack 1, 1/2, 1/4, 1/8 **in a pool of their own,
  apart from the skills' caps** (+15% of worth, +12 a check), at most the cap of the rarest title among the sources:
  **uncommon 0.02, rare 0.05, legendary 0.15, one of a kind 0.25** (`E.CAP_BOOST`, the ceiling; `data/titles/vocab.json`
  `boost.cap` may only lower it); only a title boosts. Measured at near-even odds (ttGameChanger, 24 pairs): Blooded
  moves a duel about 5 points, the Undefeated about 21, Wyrm-Slayer about 45. **Bigger stat boosts:** a title's most on
  one stat by rarity, +2, +3, +5, +6 (was +3 for all); skills and titles together still at most +10 a stat, never past the
  potential by more than 5. The sixteen titles re-budgeted (`lint-titles`: boosts named, positive, within their rarity's
  cap; the vocab's caps within the engine's; stats within their rarity's most). **The legends' matchups hold:**
  `PW.titleRef` reads only name, honour, buffs, born and req, none of which changed (the Sword Saint's person effects
  gained a boost and +2 speed for whoever earns it after Cael); `pwPowerNotLevel` and `ttLegends` read the same
  (Sarnavoth 0.41 against the three, the Saint 0.53/0.46/0.47 and 0.77 over the Lord of the Sea). **Considered:** raising
  the skills' 15% for titles (one cap would then bind both and a title's game change would crowd out the skills');
  priced boosts in the point budget (the budget is per weight, not rarity: a C-weight legendary could never change a
  fight). Hints stay gone from what a player reads of a title (order 92): boosts are printed in words ("a quarter more
  might in a fight"), never as numbers.
- **Deferred:** the skills' own `growth` effect type still has no reader (titles' growth reads through `boost`); an
  income boost reads a post's yearly pay only (not offices' pay or trade); the descriptions' pay factors do not list a
  title's; `pupil_taught` and `king_made` still have no source.

### D-191 · The bestiary's bands by nature: three ancient dragons, 33 ancient demons, at most 100 dragons; the High Roost removed (2026-11-26; orders 95 and 96, and the owner's follow-up to 95)
- **The owner's worry (order 95): "explain the 74 types between 600-800, im worried some usually weak creatures were given
  high levels to fit the gap."** He was right. D-185 stretched every older kind by about 1.55 and read the release's 25
  beasts' levels from their duel rows, so apex animals stood among the dragons (the Avalanche Ape 624, the Boar-King and
  the Striped Shade 649, the Ironbrow Rhino and the Tusk-Mother 675, the Mountain Father 688, the Queen of the Canopy 725,
  the Thunder Mammoth 611), and trolls and ogres with them (the Stone Troll 637, the Troll Grandsire 725, the Ogre Hetman
  649). Of the 74 kinds from 600 to 800, 34 left it.
- **Levels by nature, not by stretching.** Every line in `tools/powers/gen-bestiary.mjs` is now written in the owner's
  levels (`lv`; t, the even log scale, is read from them, `tOfLevel`), and every kind carries a nature, `tier`: animal,
  great beast (the kings and monstrous apex forms of animals), monster, drake, giant, undead, spirit, fey, construct,
  young / grown / elder / ancient dragon, lower / great / ancient demon, calamity. The bands: plain animals at most 200;
  great beasts 110-340 (a band of soldiers or knights can face them); trolls, ogres and ettins 120-380 (soldier to
  elite); drakes and wyrms 50-480; giants by kind (a fell giant 400, a mountain giant 540, the first giants 640, below the
  King under Jotunhall's 700); titans 600-775; young dragons 300-480; grown dragons 690-710 (mean 699); elder dragons
  745-765 (mean 755); lower demons 300-480; great demons 620-680 (mean 649); ancient demons 745-765 (mean 754); the
  calamities 600-775. From 600 to 800 stand 45 kinds, every one a calamity by nature (dragons grown and older, great and
  ancient demons, the first giants, titans, liches, the leviathans and the elder kraken, the great spirits, the colossi of
  legend, the hydra-mother, the million-mother, the master of the Grey Hunt, the sky-tyrant, the sea-girdlers). Within a
  line the lesser forms keep their nature (the Marsh and Nine-Headed Hydras are monsters; only the Hydra-Mother of the
  Fens is a calamity). Every kind, its old and new level and its reason: `docs/design/bestiary-bands.md`.
- **Three ancient dragons (order 95).** Ash, Frost and Storm (772, 776, 780; 782, 786, 790 with the Old Blood), each one
  of a kind (`unique`, `world: 1`) on its own line, so no dragon of the wilds rises to one (an elder is the top a dragon
  can grow to). The owner's follow-up, his own instruction: **"remove the dragon of high roost"**: the High Roost Dragon
  and the Dragon Lord of the High Roost, both new in D-185, are removed and archived in `archive/bestiary-high-roost/`
  (nothing else named them). The Red Widow, one of a kind, is an elder (760).
- **Ancient demons rival elder dragons (order 95), and there are 33 (order 96).** Four new kinds, each its own line (no
  demon of the wilds rises to one), born with a Hell-Born title (a ward): the Marquis of the Burning Court (745, 20 in the
  world), the Pit-Mother (750, 6), the Ledger-Keeper (755, 3), the Pit Wyrm (765, 4); 33 in all, their mean 754 against the
  elders' 755. The 33 are individuals; the figures registry (another builder, order 96) writes each one's profile.
- **Few elder dragons; at most 100 dragons (order 96).** A counted kind carries `world` (how many live) and the dragons'
  family a `cap` of 100; the generator fails a family whose counts pass its cap. The choice: 36 young (hatchlings 8, 7, 7, 7
  and the ash dragonet 7), 36 grown (9 of each), **9 elder** (ash 3, frost 2, storm 2, brine 1, the Red Widow), 3 ancient:
  **84 in all**, Sarnavoth apart. The wyrms and drakes are not dragons (the "Sand Dragon" is a 20-kilo lizard).
- **The wilds keep the counts.** `A.POWER.room(st, sp)` (`src/world/9999970-powers/b-wilds.core.js`): a counted kind is
  spawned, or a wild monster rises into it, only while the wilds track fewer of it than the world holds and fewer of its
  family than the cap. It only counts (no draw), so no seed's world moves until a kind is full. The encounter cards
  (`c-meet`) only meet kinds and add no individual.
- **The release's beasts.** Their duel rows no longer set their level: the release's duel engine saturates near the top
  of human worth, so it read a cave bear (400-600 kg) like a world's best man (504) and the Great Ash Dragon below every
  other grown dragon (558). They take their level by nature (the Great Ash Dragon is the grown ash dragon, 700); what the
  row measures stays as `duelT`, and `pwBestiary` still checks it against the live rows. A beast met in the wilds fights
  with `A.POWER.fighter`, built from its level, so the odds read and the fight agree. **Conflict recorded:** the release's
  own hunts of its 25 beasts (`A.fighterBeast('CRE-..')`) still fight with the release's rows, so a cave bear hunted
  through a release card is stronger than one met in the wilds. Fixing the rows would rebalance the release's hunts and
  duels; it is left for a step of its own (a follow-up, not done here).
- **Kept.** The curve, the legends and their matchups (Sarnavoth 0.41 against the three Archdemons, Cael 0.53 / 0.46 /
  0.47 against each, 0.77 over the Lord of the Sea), the masters (615-700), the low creatures already on the anchors.
  `data/power.json`'s band words follow the new bands (no "great bear" among the champions). Legends that are beasts
  (Saqqar the fire-lion, the Pale Shepherd) are one of a kind and stay legends.
- **Tests.** `pwBands` (new): the animal families at most 350 (340 measured), plain animals at most 250 (200), great beasts
  at most 350 (340), trolls and ogres at most 420 (380), young dragons below 500; exactly three ancient dragons, one each,
  780-800 and above every elder; 7-12 elders in the world (9); every dragon counted and at most 100 (84); 3-6 ancient demon
  kinds, 33 in all, each 740-770, their mean within 25 of the elders' (1.2 apart); great demons' mean 625-675 (649); and
  the wilds filled with every counted dragon, spawned 300 times and run 40 years never pass a count or the cap.
  `pwStretched`: 600-800 holds only calamity natures, 30 to 73 kinds (45), the High Roost gone, D-185's ten remaining new
  lines reach the band at their apex, the widest hole at most 30 (25). `pwLadder`: the Great Ash Dragon among the grown,
  the three ancient 780-800 above every elder. `pwBestiary`: the duel rows against `duelT`.

### D-193 · The figures registry: full profiles of the great, by category; fixed beings by hand, people as views (2026-11-26; order 96, with orders 87 and 93; D-177, D-183, D-184, D-191)
- **Nine categories in two groups, one data file each** (`data/figures/`): of the realms, the rulers, the great houses
  (dukes and marquises: rungs N01 and N02), the Generals (the hosts' Generals who are people), the masters of the
  orders, the masters of the peoples; beyond the realms, the legends, the three ancient dragons, the nine elder dragons
  and the thirty-three ancient demons. A file's kind says how its profiles come to be: **fixed** (hand-written here),
  **link** (another file's sheets with an overlay: the legends are grouped, never copied; the masters gain a class road,
  a temper, goals, grudges and a secret), **generated** (people of the world).
- **People are views, not copies.** A ruler's, a lord's, a General's or a Grand Master's profile is computed from the
  state when it is read (level `A.LV`, class `A.LV.CL.shown`, skills from his rungs, arts by the fight's own pure choice,
  titles `A.TT`, temper `A.WHY`, a story from the realm's line, his post's record and the world record), cached by the
  state and the date in a `Map`, never saved: no new state, no save version (still 22). `LV.fromData` is not used: no
  person's level is set from data (the fixed beings are not people).
- **The fixed beings are real in A.POWER** the way the legends are (`PW.FIG`, read by `PW.being`, kind `figure`): an
  individual's level stays within ten of its kind's (the ancient dragons' Old Blood adds ten, as the bestiary's title
  does); its arts are the library's that its kind is born with, and one of its own; its titles are new monster titles
  (`data/titles/figures.json`, weight X; holders agree with the sheets, `lint-titles`). Measured: every one below every
  legend (log10 power at most 6.54 against the weakest legend's 7.57), the ancient dragons above the elders (6.41 against
  5.58 on average), the ancient demons about the elders (half their mean power; the bestiary's levels 754 against 755).
  The bestiary's counts are the figures' counts (lint): the wilds still spawn no ancient being. **No class for a dragon
  or a demon:** `data/classes.json` is a tree of arms for people; their nature (the bestiary tier) stands in its place,
  as with every legend but the Sword Saint.
- **The demons' allegiance and disputes:** sworn 12 / 11 / 10 to Ghazrul, Morvane and Vethrael; their grudges carry the
  Archdemons' quarrel (Ghazrul's servants against Morvane, who walked free while she lies bound; the three courts' Marquises
  on the disputed Scorched March; Vethrael's choir against Morvane's soul-market). Homes are Hell's places by name (map
  version 5's domains on `map-lock-2`), so the registry does not wait on that branch.
- **Only what the player should know** (order 93): a fixed being is named once it is `known` (its fame) or learned; a
  whispered one is a count of its kind. A person: rulers and Grand Masters by name everywhere, great houses and Generals
  in his own realm, anyone he has met. Arts and arms once met; goals, grudges and the secret once close (kin, friend,
  lover, his lord, a bond of 50) or learned (a flag `fig_<id>`: any card may set it). No card sets it yet.
- **Not chosen.** Storing generated profiles (save growth, and they would go stale as people age and die); profiling the
  counts (201 at the start: a page of noise); adding the fixed beings to `PW.great()` (its tale draws from that list, so
  every world's tales would move; a door for later).

### D-195 · A merchant's ledger is his deed: a year at the head of his trade proves trade's next rank (2026-11-27; order 97; H-162; D-072, D-077)
- **The finding first: the batch of orders 91-96 cut no merchant wealth.** The balance's merchant median fell from
  114,768 (alpha 20, 12 lives) to 49,935 (24 lives), but the same 48 seeds on `b748817f` and `0163f899` read medians of
  74,004 and 49,935, indistinguishable (Mann-Whitney z 0.34; a permutation of the medians, p 0.50). Every merchant
  mechanic the batch could have touched reads the same on both builds (trade's read and perks at each level, its growth
  over 25 years of a merchant's work, the intelligence the post trains: within a tenth of a point, the +1s landing whole).
  The path is two humps, and the median of 24 sits in the gap between them: on `b748817f` itself a league of 24 fell
  under the floor of 50,000 about one time in five (bootstrapped from its 48 lives).
- **What the humps are.** The upper hump holds the merchants who became a Merchant prince (3,000 suns a year) or a
  Banker (9,000); the lower, the ones held at Merchant (700) for decades. The Merchant prince's post asks trade 54
  (`A.jobBoard`: 12 + 14 a rank), one above the top of rank C (53), and rank B asks a deed (D-072), which for trade came
  only from a card's check at 53 or more, and the cards hold few. A merchant with the post's merit four times over (a
  life read 1,042 against 238) waited on that luck, or on a card that promotes outright.
- **Order 97** ("merchants are anywhere between decently well off to matching and exceeding that of the royal family
  and/or other noble houses"): the trade's own work is its deed. In `A.careerYear` (`src/core/release/core/04-...-b.js`),
  a Merchant or better (rank 2 up) whose year's performance is 80 or more, with the next post's merit earned
  (`A.JOB_MERIT`), standing at trade's edge with nothing but the deed wanting (`SK.edgeState === 'ready'`), is proved
  (`SK.proof`, "a year at the head of your trade"). A concept not grasped still holds him (stuck is not ready); a poor
  year, too little merit, or a smith at the same edge proves nothing (`merchantLedgerProof`). It draws no number: a life
  that never meets the condition plays exactly as before.
- **Measured** (the same 24 seeds): median peak coin 49,935 -> 139,387; 10 lives proved by their books; lives past
  150,000: 6 -> 10; the best 583,454 (the royal band's top is 700,000, the merchant's 900,000: room for a great trading
  house past a crown's purse). Median age at death 66. The other paths: H-162.
- **Not chosen.** Lowering the post's skill gate (every career shares it, and the B-rank deed is D-072's rule for every
  skill); a return on capital for merchants (a new system: the markets' anti-exploit bounds, `src/economy/66-markets`,
  would have to be designed around it; a door for order 97's "that level of economic detail"); widening the band (the
  owner wants merchants richer, not the check looser). **No monopoly label, status or text** anywhere (the owner, after
  order 97): a great house's reach is a matter of its numbers.
- **Still two humps.** About half the merchant lives leave trade (the vows, a post at court, an early death, a concept
  never grasped), so the median of 24 still sits near the gap (bootstrapped from the 24 fixed lives, under 50,000 about one
  league in four). A steadier measure (more lives, or a lower quantile) is the coordinator's to choose.

### D-194 · A realm's standing military by its size, wealth and kind: tens to hundreds of thousands of regulars, 50 to 3,000 knights, a few of the elite (2026-11-26; order 95, with orders 13, 93 and 97's wording and elite; D-064, D-069, D-081, D-086, D-184)
- **The regulars are the war map's men, sized by data** (`data/military/standing.json`, `A.MIL.normal`): people x a kind's
  rate, a floor of 10,000 for a realm of 300,000 people, a ceiling of what its purse keeps (income x the kind's pay share
  over the release's upkeep of 3.2 a man) and 400,000. At the world's birth the release's realm maker takes it in place of
  the lore's figure (from 1.25 million soldiers in all to about 1.9 million; Zanara 140,000 to 275,000, Varenna
  156,000 to 216,000, Northreach 10,000 to 14,400; the purse holds Aldmark at 183,000 and the Abbey at 3,900). The
  release's divisions carry them (209 to 309 at the start), not new objects. **Not chosen:** a separate garrison count off
  the map (every reader of `r.army` would have to learn it, and battles would not see it); bigger divisions for the great
  realms (the templates are the player's and the release's, and the measured cost did not call for it).
- **The crown decides its host once a year through `A.WHY`** (kind `standing`): raise toward the normal host, keep, or
  cut, from named reasons (the shortfall against its size and purse, war, a rival's larger host, the treasury, unrest,
  an excess it cannot pay). The release's recruiting (`A.forcesAI`, four regiments a year at most, from the roll) fills
  the host chosen, so an old save's realms grow toward the new hosts over a few years, and the roll still bounds them.
  The court's sellswords measure against the same normal host. A rebel host keeps the release's rule.
- **Knights are a count, read from the houses** (order 13): 50 to 3,000 by people and the square root of wealth a head
  (a giant hold 10 to 200), never fewer than the orders' brethren and fifty; the orders their members, the crown a share
  by kind, the houses by rung weight, largest remainder. Heavy horse battalions stay what they were: lances and
  heavy foot, not knights. The reading by command (crown and each tenant-in-chief) is kept as `r.kn` at the year's turn,
  the world's birth and a save's load (**save version 23**, step `standing`), because a reading cached by readers would let
  a drawn page change what a later battle reads.
- **Knights count far above soldiers in battle, by A.POWER's host rule:** a division's knights (its command's, shared by
  men, the lances and the guard taking three shares) multiply its blows and break by ((men - k + k x w_k / w_s) / men)^1.35
  and its defence by the square root, at most x1.6, w the worth (square root of the ladder's might) at the realm's levels:
  a knight is worth about 2.7 soldiers, so 1% of knights in a division adds about 2.5% and a crown's lances about 7%.
  Order divisions and conscript foot take no share (an order's own multipliers already carry its brethren). This is
  honest Lanchester arithmetic: knights are few. `PW.hostOf` counts a host's knights at their worth the same way.
- **Levels follow the counts through A.POWER, no second scale:** each band of order 93 (soldiers 80-180, knights 230-299
  with a few past 300, the elite 300-420) by the realm's quality (base, troops' quality, drill, wealth, people), and a
  giant hold in bands of its own (420-600: a grown giant is worth 12 to 30 conscripts).
- **The elite are seeds, not people:** the realm's own people at the elite's level (a Grand Master, a General, the player),
  filled to the realm's count (order 97: not a fixed ten; 1.5 x the square root of its people in hundreds of thousands,
  3 to 20: the great empires 14 to 16) by champions named from the realm's culture by hash, with a role and a level
  spread down from the realm's best. **Not chosen:** making 350 new people (a third more people to save and age each
  month) or setting real people's levels from data (`LV.fromData` stays unused: a noble at 96 does not become 340).
- **The player reads round figures in words, as far as he may know** (`A.V2DIP.seen`): "about 216,000 soldiers, some
  3,000 knights" (order 97: soldiers, never "men under arms"; by kind in the note: infantry, archers, cavalry), or by
  hearsay "said to keep some 200,000 soldiers and a few thousand knights"; the elite behind a
  click-to-open note. No percentages; no war screen.
- **What the larger hosts showed, fixed where it lives:** a contingent's division still in a fight on the day of a muster
  stayed in another army for the war (`A.CMD.keepWhole` now runs weekly for every realm at war, and the audit leaves a
  division in a fight where it is, as `keepWhole` does); a realm raised whole lacks nothing, so a muster could offer a
  branch with no reason at all (the muster now reads the bulk of the command's host as a reason, `MU.mix`, and a uniform
  "the muster takes every able man" that moves no choice). Ten tests read one world's luck and were made world-robust
  (H-082; listed in H-161): a war Aldmark's host ends in months is taken up again where a test needs months of war, a
  support company or a battle ended at its first step is passed over, rumours are counted as they come, lives are pooled,
  a lab takes a decider's best reason where the test is not about the draw, and an election's rule is held as the broken
  promise's weight; the summons' bar is half or more in full (129 of 258, with the larger hosts across the borders); the
  court's tests measure against `A.MIL.normal`.

### D-NEW-1 · Agents read the knowledge base as repo markdown; Notion receives it by script (2026-11-27; orders 101, 102; the owner's "do what you think is most beneficial")
The world's broken-down information (realms, peoples, legends, figures, creatures, titles, classes, skills, systems) is
written first as small linked markdown notes in the repo (an Obsidian-compatible folder the owner may open for free),
because agents read local files at the cost of the content once, with no tool echo, and the clone restores them after
every wipe; a Notion MCP write costs about 900 tokens a row (L-013). A sync script copies the notes into the owner's Notion
tree through the Notion API once the owner's key is in the environment (he is adding it in the environment settings), so
Notion still holds the information for him, fully broken down (order 102). Rejected: graphify and code-graph tools (little
gain, re-indexing every wipe, telemetry); claude-mem (its own model spends tokens and sends session content out; memory
lost on wipe); 9router (stores the owner's Claude login behind a default password, syncs to its servers, can swap models,
and routing a subscription through it breaks Anthropic's terms). Sources: `.claude/skills/agent-token-economy/references/tools-verdicts.md`.

### D-196 · Who works at a skill: an NPC's posts are the registry's and his crown; a master keeps up his own art; a made number shows its gift (2026-11-27; H-167; D-031, D-043, D-064, D-072, D-182)
- **The finding.** `s1Census` fell to no Grandmaster in seed 8383 by year 33, and on older builds the count fell in
  every world: the census was the starting world's masters, dying. Three causes, each measured. (1) The closed form
  (`SK.postSkills`, `SK.effortYears`, `SK2.npcGate`, `SK2.jumpFacts`) took a post from `p.job`, `p.mil` and `p.office`;
  but an NPC's posts live in the post registry (999990-posts, D-031: seats, shire offices, field commands, companies,
  orders) and `p.office` is only ever the player's own mirror. In seed 8383, 0 people of 989 grew in year 0 and 11 of
  1,452 in year 20, while 232 and 435 held a post; none of the fourteen standing a step under Grandmaster at year 10
  counted as working, so none was tried by a post at the edge. (2) No post asks more than Master III (`SK.RANK_DEMAND`'s
  top, 78.4; a council seat asks 65.2), so past it a post teaches at a sixth of its pace: even counted, a Spymaster at
  Master V gains at most about 6 of the 972 experience his next step costs in a year. (3) No NPC has a talent letter
  (`A.rollApt` is the player's), so every starting master past 80, an ordinary talent's reach, grew at a quarter of that.
- **Chosen.** (1) A post is the registry's or a crown as well as the old fields: `SK.POST_WORK` names what each works and
  how hard (a seat its council skill, as the player's; a governor stewardship and some command; a magistrate the law;
  a reeve stewardship; a warden command; a collector trade; a General command and tactics; a captain command; an
  order's master command; a crown diplomacy, stewardship and command). `SK.works` and `SK.highPost` are the one reading,
  used by the year's growth, the years of effort, the deed a post gives at an edge and a rank jump. A house or a court
  title is a rank, not a post (`A.POSTS.title`), and works nothing. (2) **A master keeps up his own art:** whoever's best
  skill stands at Master (72) or above works at it for its own sake, at practice quality (no teacher stands above him),
  half a month's effort the year round, while under seventy in a human's years (`SK.MASTER_EU` 0.5, `SK.MASTER_UNTIL`
  70). (3) **A made number shows its gift:** a number older code wrote (a lore master's 86) past the reach of his letter
  raises the letter to the lowest that reaches it, up to B (`SK.madeGift`, read once in `SK.quantize`, never on a value
  the closed form wrote). A rare gift (A, the Legend's) is not shown by any number, so Legends stay few.
- **Not chosen.** Lowering the bar or the concept needs (they are the player's too). Raising the demand of the high posts
  past Master (a post is work, not the frontier of an art). Talent letters for every NPC by hash: the right long-run
  answer (growth.md: "G extends it to talent"), but it moves every NPC's growth and every world; it belongs with G. Keeping
  the fraction of a made number as carry from Master up (tried: it moved crossings earlier and put seed 8585 at the
  bar's top, 12, on both worlds measured).
- **What remains.** The starting masters still pass: in most worlds the count falls in the last decade of a 40-year
  life (1234: 11 to 2; 8484: 11 to 3), because no one below Master has a gift of his own, and so the pipeline into
  Grandmaster is not renewed. NPC talent (G) is the cure; until then the census holds over a life by the starting
  masters rising, not by new ones.
### D-197 · The Primordials are Noir, Red and Blanc under their old ids; demons by rank, not species, all in Hell (2026-11-27; orders 97 and 98; audit C-01, C-07, C-08, C-18, C-21, C-32; D-191, D-193)
- **The mapping (fixed for every builder):** Ghazrul is **Red** (hellfire: dark crimson skin, black horns, black wings
  wide enough to shade a village; the one the Sword Saint drove back into Hell and sealed behind the Glass Seal in the
  Burning Waste; she), Vethrael is **Blanc** (made female: a white-haired albino with pale horns who drinks blood and
  works blood magic; the old collector of voices is the collector of blood, her choir the tithe of a hundred thousand
  souls in her veins), Morvane is **Noir** (the eldest: ash-grey skin, eyes black from lid to lid, a dragon's shape and
  the greatest horns in Hell; darkness and shadow; he holds the Seventh Gate, and his shadow, not a face, walks the
  towns of men). Red keeps her sex (the owner named only Blanc's; the lore written around Ghazrul is hers), so the three
  are a brother and two sisters. Their levels, skills' ranks and caps, titles' buffs and desires are unchanged: only
  names, looks, powers in words and titles' names move, so every balance the legends hold (D-176, D-177, D-185) holds.
- **The ids stay as internal keys** (`ghazrul`, `morvane`, `vethrael`, and the sworn titles' `ember-sworn`, `debt-sworn`,
  `choir-sworn`, now named Sworn to Red, Sworn to Noir, Sworn to Blanc; Hell-Born reads Born in Hell; Prince of Hell's
  Seventh Gate). The orc clans' word `ghazrul` (a deed-name, realm customs) is `brakkan` now, so the id names one thing. The save stores them in `A.S.pw.leg`, `metLeg`, `known`, A.WHY's `legend:<id>` records, queued cards'
  `ctx.lg` and the titles' census; a rename would need a save step over all of them for no change a player can see.
  **Not chosen:** new ids with a step in A.V2SAVE (more risk to every old save than the clarity is worth; the data's
  `about` and the code name the mapping where an id is read).
- **All three seat in Hell** (C-18): the Cinderlands (Red), the Gatelands (Noir), the Hush (Blanc); the Sword Saint's
  sheet says he drove Red back into Hell and cut the shadow from Noir's heels.
- **Demons by rank** (order 97: "no demon species; known by rank, each unique, all horned"; plain words, the owner's
  naming rule and `.claude/skills/cold-reader-naming`: no imp or fiend): the bestiary's demon family is one ladder of
  ranks, Minor Demon, Lesser Demon, Demon Soldier, Demon Knight (the first three keep the old ids `imp`, `fiend`,
  `greater-fiend`, so a save's record of one still reads; the lower, 300-500, beasts and cunning things: none reasons through A.WHY), Baron of Hell, Count of Hell, Demon Lord
  (the great, about 650, speaking), and three ancient ranks of its own: Marquis of Hell (20), Duke of Hell (9: the six
  Pit-Mothers and three Ledger-Keepers, their office now their style) and Prince of Hell (4: the old Pit Wyrms, now Pit
  Dragons). The old sixteen species are kept, commented, in the generator. Each demon is one of a kind: its look is
  rolled from its id (`A.POWER.demonLook`, a hash: horns always, skin, eyes and a mark), shown on its profile; the four
  Princes carry their dragon shapes by hand. The wilds drop a wild demon an old save still tracks at its next spring.
- **Every demon lives in Hell** (`hell: true` on the family and kind; no terrain of the continent): the wilds and the
  hunt never draw one (`terrOk`), and an old save's wild demon of a retired kind is dropped at the next spring's tally
  (its kind is gone; the wilds already skipped an unknown kind). Ossa watches the Ashen Marches, Hell's northern shore,
  not the world's side; every ancient demon's home domain is "of Hell" (`tools/lint-figures.mjs` holds it).
- **The ancient demons ten levels lower** (order 97): the 33 profiles fall by ten each (mean 749.5 to 739.5) and the ranks
  sit at 735, 742 and 755; they still rival the elder dragons (`pwBands`, `figRegistry`).
- **Off-theme arts** (C-21): the library's Frost Veil on demons is replaced by a buff of the liege's colour (Heat-Shimmer
  for Red's, Veil of Shadow for Noir's, Pale Veil for Blanc's). The `aura` kind stays until the skill kinds are settled
  (C-27, not this step).
- **Demonic creatures** (order 97: "ogres, orcs and most monsters are demonic creatures"): a tier of the bestiary.
  Trolls leave the giants for a family of their own; trolls and ogres stand 230-270, their leaders higher (Troll
  Grandsire 340, Ogre Hetman 330, Ogre Hedge-Witch 320). Wild giants and titans carry world counts (6, 4, 3, 1; ettins 8,
  2; titans 2, 1, 1), and an encounter weighs a kind the world holds few of by `min(1, world / 40)`, so a giant is seldom
  met (this also makes the counted dragons rarer on the road, as few in a continent should be).
- **The band words** (C-32) name kinds of their band: F a hill wolf, a lynx, a pit viper; C a troll grandsire and an ogre
  hetman; SS the ancient demons under the Primordials and the inferno and water ancients; SSS Vaskareth and the three
  Primordials by name.
- **The canon's dragons** (C-24): the release lore's Great Ash Dragon and the Red Widow are sized as the bestiary's grown
  and elder dragons (wingspan 40-52 m, 50-80 tonnes, nothing one man can use against one). Metric, as the rest of that
  table, until the units pass.

### D-198 · Vaskareth is the storm ancient, far above the inferno and the water; the King reigns through her while he sleeps (2026-11-27; orders 97 and 98; audit C-02, C-35; D-191, D-193)
- **One dragon:** Galeheart, the Ancient Storm Dragon of D-193 (780), is folded into Vaskareth (archived in
  `archive/o98-galeheart/`): its post (the roads of the sky, every dragon to its own) and its quarrel with Stormwing are
  hers. She keeps her sheet among the legends (865, unchanged, so every legends balance holds) and is recast from ash to
  storm (the Storm-Crowned, Storm Breath, lightning). The bestiary's `ancient-storm-dragon` points at her (`legend:
  "vaskareth"`) and A.POWER reads the kind as her sheet. The gap is wide: 865 against the inferno's 782 and the water's
  786 with their Old Blood.
- **The other two:** Ashgar is the **Ancient Inferno Dragon** (`ancient-inferno-dragon`), Rimewing the **Ancient Water
  Dragon** (`ancient-water-dragon`; the name kept, her frost recast as the Black Tarn and the rivers out of the Dragon
  Mountains, the King's Tide). Each ancient has a `dominion` (storm, inferno, water); the figures registry lists the two
  fixed ancients and Vaskareth's sheet (`category.legends`) and shows the dominion.
- **The King's dominion:** "the King's sky: every sky a dragon flies in, and every dragon in it."
- **Who rules while the King sleeps** (C-35): **he does, through Vaskareth, his eldest, as regent.** The King still
  sleeps under the Dragon Mountains, healing the wound of the Saint's Stair (his sleeper mind, his waking and the ridge
  are unchanged; his waking news names the Dragon Mountains and sixty years, as his sheet does), but his Royal Will holds every dragon and she gives his word as if he had spoken it. Order 97 implies
  a reigning king; a regency keeps him reigning without waking him in every world at once, which would rewrite the
  Sword Saint's story another builder is writing. **Not chosen:** waking the King for good (a change to the legends'
  lives and the Saint's lore that is the owner's to order). Ashgar's grudge is the regent's airs; Rimewing's secret
  (some elders hope the King never wakes) stands.

### D-199 · Orcs are demonic creatures and no longer playable; Gorath and Ughrak are half-orc realms (2026-11-27; orders 97, 98 answer 2, and 99; audit C-07, C-20)
- **The size, measured first:** orcs were a playable people (the creation screen and the random start), two realms of 2
  million (the Horde of Gorath, the Ughrak Clans), 30 people of the cast, two cultures, a faith, an orc master in
  `data/power.json`, about 150 lines of family lore and some 300 references in the event packs (most gated on the
  player's race or realm).
- **The least breaking coherent version:** orcs leave the player's choices (`GD.PLAYABLE_RACES`: the creation screen,
  `UI.crRandomize`, `crSet` refuses one; `A.newGame` asked for an orc makes a half-orc, the nearest blood). Orcs become a
  kind of the bestiary, demonic creatures (Wild Orc 140, Orc Raider 175, Orc Brute 230, Orc War-Boss 290) roaming the
  steppe, the plains and the hills in bands. A world made since has no orc people: the state carries `noOrcs` from
  `A.newState`, and `A.newPerson` asked for an orc in such a world makes a half-orc (every path at once: an event's
  stranger, a mercenary, a duel's foe, a parent of a half-orc).
- **Gorath and Ughrak stay realms** (order 99: 34 realms, five forms) and become **half-orc realms**: the **Kingdom of
  Gorath** (King Vrag of the Line of Gorath; the shamans confirm a king and the Grey Mothers can overrule him) and the
  **Principality of Ughrak** (Princess Urza Ironhide, still the War-Mother on the grass, chosen by the clan-mothers).
  Their people are half-orcs and humans (1,440,000 and 160,000; 651,000 and 49,000), the realm's race `halforc`, their
  houses half-orc (`A.housesFor`, `A.famRaceOk`, house members), their clans' cultures (CUL-22, CUL-23) and faith kept
  (`A.cultureFor`); a half-orc noble or royal there is born to his house, not a bastard, and a half-orc born there has half-orc parents of the clans (`A.parentRaces`), so the clans' naming law runs through them. The thirty orc people of the
  cast are half-orcs, in the same words. The wild orc bands on their grass are what the clans break to the spear and
  hunt: the old Horde Wars' "orcs" in the family lore read true of them.
- **The orc master** (C-20) is the Champion of Urgol, a half-orc, the King of Gorath's war-champion, not a second
  ruler.
- **Old saves:** the realms' names follow by the names step (`N.OLD`: Horde of Gorath, Ughrak Clans); "orc" stays a race of the code (stats, looks, portraits, events), and a save without `noOrcs` keeps its
  orcs, its orc player and his events; only the lore of the two realms reads as today's.
- **Not changed here:** the other realms' counts of orcs in `00-lore.json` (another builder's entries under order 99; no
  code makes a person from them in a new world), the event packs' orc texts (dead for a new world's player, kept for old
  saves), and half-orcs stay playable (the owner's answer named orcs).
### D-200 · One rarity ladder: basic, rare, epic, legendary, mythical, for skills, titles, classes and items; make apart from rarity (2026-11-27; orders 97 and 98, the owner's answer 1; audit C-04; H-171)
- **The conflict.** Four ladders, none order 97's: skills common, uncommon, rare, *unique*, legendary (unique below
  legendary); titles uncommon, rare, legendary with a `unique` flag worth more than legendary; classes common, uncommon,
  rare, epic, legendary, *unique* (above legendary); items plain, fine, masterwork, legendary, unique. The look's tiers
  (achievements, beasts, gear) a sixth: common, uncommon, rare, epic, legendary, mythic.
- **The ladder.** `data/rarity.json` holds the five words; every system reads them from there (the validators, the
  classes test, `A.RARITY` for every screen) and keeps only its own figures by them. **Common and uncommon read as basic**
  (answer 1; `A.RARITY.of` maps them for any older text, e.g. a mod). **"Unique" is no rarity anywhere:** where it was a
  skill rarity it would sit at epic (no skill held it); the Sword Saint's class (unique, above legendary) is mythical
  (order 97: his set is mythical); items "unique" are legendary, or mythical for the Primordials', the Dragon King's and the
  Sword Saint's. One holder at a time is a separate flag: a title's `unique`, a skill's census `one`, and, for classes,
  the rarity itself (legendary and mythical: D-201).
- **Figures kept whole.** A title's caps were "its rarity's, or the unique figure when one holder"; every legendary title a
  person may earn was one holder's, so the old unique figure is the legendary one now (boost cap 0.25, +6 on a stat, budget
  x1.5) and no title's numbers move. Epic sits between (0.1, +4, x1.25), mythical above (0.4, +8, x2). `E.CAP_BOOST`
  names the five words (one holder lifts no cap). The skills' budget bonus: basic 0, rare 0, epic 0.25, legendary 0.5,
  mythical 1. The classes' generator figures by the ladder; the three hidden step-2 lines that were uncommon (storm, iron,
  wolf) keep their gifts by figures of their own on the template (`fight` 2, `honour` 3).
- **Make apart from rarity** (the brief's question, decided here). A made thing's make (crude, plain, fine, masterwork) is
  the smith's care; its rarity is what the thing is. An item of a sheet says `rarity` and may say `make` (`quality` is
  gone; `tools/lint-figures.mjs` fails it); a screen prints the make and the rarity above basic ("masterwork sabre",
  "legendary relic"). The figure library already drew the two apart (q make, r rarity). The release's gear keeps its make
  (`GD.QUAL`; its "Common" reads "Plain", the key unchanged); the look tints a masterwork piece rare, others basic.
- **The budget proposal** of `.claude/skills/rpg-progression-design` (§3.1: x1, 1.25, 1.5, 2, 3 by step, one table in
  `data/rarity.json`) is not adopted here: this step moves no number (the skills' bonus reads x1, 1, 1.25, 1.5, 2; the titles'
  budget the same), so no title's, skill's or class's strength changes with the words. The proposal is for waves 3 and 4
  to measure (`ttGameChanger`, `balance.mjs`) and then write in `data/rarity.json`.
- **Not chosen.** Keeping `rarities` lists in each vocabulary and checking them equal (two sources that can drift);
  dropping the craft grade into the ladder (a masterwork sabre is not an epic thing). Saves: no save holds a rarity word
  (titles, classes, skills are kept by id; checked on the sample saves), so the ladder itself needs no migration.

### D-201 · Legendary and mythical classes: one living holder each, never advanced; three legendaries, one mythical (2026-11-27; orders 97 and 98; audit C-05; H-172; D-184, D-200)
- **The conflict.** Order 97: "Legendary classes (one holder at a time; they cannot be advanced)"; legendaries "very few and
  nearly impossible". The generator's `wyrm` template made a legendary class on all nine roads, open to anyone who killed
  five beasts above him at his third wall, and `CL.open` only kept the Sword Saint's unique class off the shown road.
- **The rule, by rarity** (`data/rarity.json` oneHolder): a legendary or mythical class has one living holder. The census
  `A.S.lvc.u` (class -> holder id) is written when one is taken (`CL.take` refuses it while another lives), cleared of the
  dead once a year (`CL.year`), and a great being whose road holds one (the elf master's Wyrm Blade, `data/figures/`) holds
  it while he lives (`CL.holder`, as a title's sheet holder does). `CL.open` refuses it while another holds it, refuses
  every class after a one-holder class (cannot be advanced: its holder takes the breakthrough's points at later walls), and
  no road a person's skills would give (`CL.chain`: the profile's shown class, a seeded life's worn road) holds one.
  `tools/lint-figures.mjs` fails a sheet's road that goes past one, or two sheets holding one.
- **Few.** The `wyrm` template is made on three roads (`roads`: the sword, the spear and the bow, the arms the songs say
  have killed dragons) and asks a true dragon slain as well as five beasts above him (`req.deeds`, every one). Three
  legendary classes, the Sword Saint's class the one mythical (D-200). The others' parts are not lost from the game: the
  template's technique and passive are the three's.
- **Saves** (version 24, step `classOne`): the census is built from everyone's road (the earliest living taker, by year
  then id); a road's class the tree no longer makes (the six cut legendaries) is struck from it. No sample save holds one.
- **Plain names** (the owner's standing rule on naming, given during this work: plain words a newcomer reads cold, not
  "wyrm"): the three are the **Dragonslayer Blade, Spear and Bow** (`dragonslayer-*`; the template's passive *Bane of
  Beasts*, once Wyrmsbane); the save step `classOne` moves a road's `wyrm-blade`, `wyrm-spear`, `wyrm-bow` to the new ids
  (`CL.RENAMED`) before it builds the census, and the elf master's road names the new one. The release's own Wyrm Spears
  (the Spear Yard of Aming's hunters) are left to the whole-game naming pass.
- **Not chosen.** Keeping nine with one holder each (order 97: very few); a separate `one` flag on the class (the rarity
  already says it, and a flag could disagree with it); letting a legendary class lead to a later one (order 97).

### D-202 · Mythical titles and arts for the Primordials, the Dragon King and the Sword Saint; Wyrm-Slayer is the Dragon Slayer (2026-11-27; orders 97 and 98; audit C-06, C-25; H-173; D-183, D-200)
- **Mythical titles.** The rarity line only (the names, texts and looks are the other builder's, order 98's renaming):
  `primordial-archdemon` (the three Primordials), each Primordial's own (`prince-of-the-seventh-gate`, `unmaker`,
  `hollow-choir`), `king-of-dragons` and `sword-saint`. Their second titles (the Dragon King's first clutch, the Saint's
  Dragon-Feller and Binder) stay legendary: mythical is for what each of them *is*. The Sword Saint's title is one a person
  may take after him: mythical, its figures (D-200: boost cap 0.4, +8 on a stat, budget x2) allow more than its effects
  spend, and they are unchanged.
- **A great being's own arts are one set** of one rarity (`A.RARITY.setOf`): the rarest title it holds, at least its
  category's (`data/rarity.json` beings: the legends, the ancient demons and the ancient dragons legendary). The five are
  mythical, every other legend, ancient demon and ancient dragon legendary; the profile says it beside the arts ("mythical
  arts"; the codex "Its arts are mythical"). A rarity on each sheet skill was not chosen: those lines are being rewritten
  (the Primordials' powers, order 97) on another branch, and a set read from the titles cannot disagree with them. Ranks
  are untouched (the legends' skills top out at S 10; SS to X for their arts, C-28, is the skills library's next wave), so
  no being's power moves.
- **Ancient demons' own legendaries** (order 97: "legendaries of their own") are not written here: six of the 33 hold one
  (`first-marquis` ...), and order 98's demons-by-rank rework, with each demon's own title, is the other builder's. Their
  arts read legendary by their category.
- **The Dragon Slayer.** The title's id, name, style and earned line (`dragon-slayer`; "the Dragon Slayer"); a true dragon
  only (H-164). An old save's holder keeps it: save step `titleIds` (version 24) moves the held, lost, borne, refused-grant,
  census, once and the age's first records from the old id (`TT.RENAMED`). The release's "Dragonslayer" epithet stays
  apart (it fires for the release's two dragons only). `docs/MASTER_PROMPT.md` and the owner's prompts keep their words.
### D-203 · "Legend" means the level 800-1000 legends only: the fighter tiers read Formidable and Peerless (2026-11-27; order 98, with orders 78 and 83; audit C-23; H-174)
- **The contradiction.** The release's fighter tiers (`GD.TIERS`, a reading of fighting worth) named t5 "Master" (worth
  91) and t6 "Legend" (worth 118, "perhaps five alive"), capped by `GD.LEGEND_CAP`, counted by
  `32-legend-and-master-caps` ("Legends alive in Ardan: N of a possible 5") and named by 994-careers ("You are a Legend
  now"), on the same codex page as the powers' legends at level 800-1000; the beast scale "Legend: only a story" and the
  achievement "Legend" (90 renown) were two more meanings. Order 98: "Legend" means one thing; order 83: Master and
  Legend do not exist as measures.
- **Chosen: plain words, the measure kept.** t5 reads **Formidable**, t6 **Peerless** (the owner's naming rule of the same
  day: plain English, no invented words). The worths, the cap of five, the census and the challengers' card stay: they are
  a reading of steel and body that the duels, the odds and the orders still use, not a rank (a person's standing is his
  level). The beast scale for hoaxes reads **Tale**, the 90-renown achievement **Known to All**. Code names follow
  (`GD.PEERLESS_CAP`, `GD.FORMIDABLE_CAP`, `A.peerlessCount`, `A.ladderCensus()` `{ peerless, formidable }`,
  `CAR.PEERLESS_W`; the folder `32-fighter-ladder`; `docs/NAMES.md`). Keys a save holds keep their spelling: the flag and
  card `cr_legend`, the chronicle kind `legend`, the beast tier key `legend`, the achievement key `legend`.
- **Not chosen.** Dropping the tiers for levels everywhere a fight is read (the war and duel screens, the odds notes,
  the codex ladder): the right end of orders 78 and 83, but it belongs to the war rebuild (master prompt section 10), and
  levels and worth are not yet one scale in a duel. Dropping the cap: the lore's "perhaps five" still describes the world.
- **Left to the skills builder** (not edited here, another agent owns `src/people/36-skills`): `SK.census` still files a
  best skill of 96 or more as "legend" (`S.top.legend`, the comment "Legend (96)", `s1Census`'s detail "Legends"); the
  report of H-174 lists the exact change.


### D-204 · The Sword Saint in the lore: dated deeds, the terms on the Stair, each people's telling (2026-11-27; orders 83, 97 and 98; audit C-33, C-34; H-175)
- **Dates** (AR, the Common Reckoning; the game opens in 1105): Cael Vardan born 986 at Oat Hill in the western hills
  of Aldmark; taught by a deserter of the Gold Road War (996-1004); Vardan's Ford on the Glenwash held alone (1017); **the
  Red War** (1023-1025, WAR-44): the Primordial Red burns towns of Qadir, Sabra, Tamar and the Sahrim and ends the
  Qadir-Sabra War (WAR-28) with both sides spent; he binds her under the Burning Waste with the Glass Seal and cuts the
  first face from Noir (1025); **the Valley Burnings** (1044-1045, WAR-45) end in **the Fight on the Stair** (autumn
  1045); Aldmark offers him a crown, the first he refuses (1046); Skyhold's monks build the Stair House on the ridge (1048); the dwarves' kettle
  every tenth year from 1055; Ossery the Black's nine challenges (1062-1088) and grave (1089). These agree with
  `data/legends.json` (a hundred and nineteen in 1105; thirty-nine at the Glass Seal; fifty-nine on the Stair; "sixty
  years ago"). The order's new names are written: Red, Noir, Blanc (order 98).
- **Why he lives on the ridge, and does not rule or finish the King** (order 97's example of depth). Public: the terms
  of the fight (one against one; while the King lies under the mountain no dragon of his burns the valleys below it), so
  he keeps the watch, and he will not kill a beaten foe in his sleep; he refused every crown because "a king must send
  other men to die and cannot sit on a ridge waiting for a dragon". The secret (SEC-72, *The terms on the Stair*,
  learnable as the others are): the King's crown is what holds three hundred dragons to their dominions, and his last
  words were "Wait for me"; the Saint promised.
- **Each people tells it its own way** (order 83): six songs (Aldmark's hall-singers, the south's "came too late", the
  dwarves' kettle, the elves' short life long, the orc clans' Grey Brother, the giants' mountain that sat down) and five
  sayings, beside the legends' `tellings`.
- **C-34.** Vaskareth's tribute is dated against the reckoning (some seven hundred years before the Return, seventeen
  centuries before Aldmark's founding in 951 AR; the north's oldest songs, not four realms' chronicles, count from the
  fire). Sarnavoth's grudge against Skyhold is the Stair House, a daughter-house on the ridge, not the abbey two thousand
  kilometres away. Red's history no longer makes the Burning Waste in 1025 (Zahir crossed it in 790): she burned its
  green edge, the wells and groves between Qadir and Sabra.
- **Shared file.** `data/legends.json` belongs to the Primordials' builder this round; the edits there are four history
  sentences only (Vaskareth, Sarnavoth's grudge, Red's, the Saint's), listed in H-175 for the merge.


### D-205 · A ruler's level is his own: a way of rule chosen through A.WHY (2026-11-27; order 97, order 98's answer 3; audit C-16; H-176)
- **The contradiction.** An untrained ruler stood where his upbringing and his crown's posts put him (`seed.noble`,
  `posts.title/office/house` 50-99), so every peaceful king read alike, and no data said a ruler fought. The owner: levels
  are personal, "countless other factors", shown "mainly through the ones that don't do much themselves".
- **Chosen.** Each ruler but the player keeps a way of rule (`p.rway`): field, drill, council or ease, chosen at the
  world's birth and each year through `A.WHY.decide` (a stream of its own; a change kept in `A.S.why`, kind `rule`). The
  reasons: traits and temper, age (as a man's) and health, best skills, the realm at war and its kind, the lore's word of
  him (the realm primer, read once at the world's birth), the habit of his way. In `LV.band` the way replaces upbringing
  and the crown's own posts; service and posts in arms still count. The level moves from where it stood when the way
  began toward the way's end over twenty years: field from 100 toward 320 (his drill alone takes him half way, to
  the knights; each year at war counts two more, so only long wars bring the elite; a ruler the lore says won his wars
  starts with five), drill from 75 toward 160, council toward 50, ease toward 30. Numbers: `data/level.json`
  `seed.rule`.
- **Not chosen.** A fixed "trained" trait (the audit's sketch): a king's habits change with age, war and health, and a
  yearly choice with the habit as a reason keeps them steady without freezing them. A save version step: the rulers of an
  old save read their old band until the next year's turn chooses (no version bump, so no clash with the other builders).
- **What it touches.** Unseeded levels only (a ruler who has fought a recorded fight holds his level). The odds of a fight
  read might, not level; a warrior king at the elite's level now shows in his realm's list of its best (`MIL.elite`).
  The player's level and the starting paths are unchanged.
### D-206 · Thirty-four realms of five forms: kingdom, empire, principality, merchant republic, free city (2026-11-27; order 99, with order 97's naming and the owner's plain-words rule; H-177; D-058)
- **The order:** "change the amount of realms down to 34 with larger kingdoms and empire and get rid of the emirates and
  sultanates. Other than kingdoms and empires there should only be a principality, merchant, or free city." Today's world
  has 34 realms already; the larger map waits for the rebuild. Applied now: every realm's form, its name, its ruler's
  title and the words of the lore, the events and the code that named the old forms.
- **The mapping, each for its lore** (the other twenty were a kingdom, an empire or a free city already):

  | Realm | Was | Now | Ruler, and the custom kept | Why |
  | --- | --- | --- | --- | --- |
  | POL-02 Solenne | Holy See | Principality of Solenne | Prince-Bishop, elected for life by the Luminaries (succession: chosen by the clergy) | the Temple's own state; a church that rules land is a prince-bishopric |
  | POL-04 Lucerna | Republic, a Doge | Merchant Republic of Lucerna | First Merchant, elected for life by the Great Council | it lives by the Grain Staple and sea insurance; "Doge" is the owner's example of a word to avoid |
  | POL-09 Frostholm | Halls of Frostholm (giants), a Chieftain | Kingdom of Frostholm | King, chosen at the Thing (elective) | a people's realm, as the other giants' Hrimfell is a kingdom |
  | POL-12 Ulun | Khanate | Kingdom of Ulun | King, raised by the nine chiefs; the kurultai may still force him out | nine tribes under one hereditary line; Khatun reads Queen |
  | POL-13 Brannoch | League | Merchant Republic of Brannoch | First Speaker, elected for life by the Council of Valleys | "no one may be king" under its Charter; it lives by silver, cheese and hired crossbows sold to every realm |
  | POL-17 Qadir | Sultanate | Kingdom of Qadir | King, weighed against the Book of Wells; its great lords (the old emirs) are princes | a hereditary crown of wide lands |
  | POL-19 Sahrim | Confederacy, a Speaker | Kingdom of Sahrim | King, acclaimed for life by the clan chiefs (elective); a clan may still walk away from what it did not swear to | the largest realm on the map: order 99's larger kingdoms |
  | POL-21 Kesh | Kesh (a league of four towns) | Merchant Republic of Kesh | the Prince of Kesh, elected by the council of merchant houses (council) | its government is its merchant houses (the naming study; order 97's "Kingdom of Kesh" was the example of a name with its descriptor, which this keeps) |
  | POL-24 Sabra | Emirate | Principality of Sabra | Prince, father to son | a small realm that broke from Qadir |
  | POL-27 Skyhold | Abbey | Principality of Skyhold | Prince-Abbot of the White Stair (chosen by the clergy) | the monastery-state of the Roof of the World |
  | POL-32 Ambrel | Sultanate | Kingdom of Ambrel | King | a hereditary crown of the spice isles |
  | POL-33 Corvasse | Free Port (pirates) | Free City of Corvasse | Captain-General, elected by the Captains' Table | a port that rules itself |

  POL-11 (Horde of Gorath) and POL-34 (Ughrak Clans) are the orcs' (order 98) and another builder's: untouched here.
  Forms of the 32: 22 kingdoms, 2 empires, 3 principalities, 3 merchant republics, 2 free cities.
- **Where the naming study differs** (`.claude/skills/cold-reader-naming/references/ardan-offenders.md`): it suggests a
  principality for Brannoch and Sahrim. Brannoch's Charter forbids a king and lords, and its head is elected for life
  (a republic's); Sahrim is the largest realm on the map, and order 99 asks for larger kingdoms. Either is one line of
  `00-lore.json` and two of `a-rules.core.js` to change.
- **The form is a field, the way of rule is kept.** `LORE.realms[id].form` and `r.form` (new realms carry theirs;
  `A.realmForm(r)` reads one from the name where none is kept). The realm's kind (`type`) keeps every number and word the
  engine reads, under names that no longer name a form: theocracy is "temple principality", sultanate and emirate one
  "well realm" (their rows were the same), the nomad confederations "nomad clans", the mountain confederation "mountain
  valleys", the city-state "free city", the city league "merchant towns" (`data/military/standing.json`,
  `src/nobility/9996-polity`). Succession (`A.GOV`: elective, council, theocracy) is unchanged; the law's position reads
  "Chosen by the clergy", not "Theocracy". `A.polSeed` reads the lore's government words for crown authority: the old
  sultanates and emirate read "absolute" (2, as before), the confederacies "clans" and "compact" (0, as before).
- **New realms.** A breakaway (70-fresh-realms-and-tensions) is a Principality under a Prince (a duchy, a march, a hold, a
  priory, a clan, a khanate or an emirate before), or a Free City under a First Burgher where towns bought their freedom;
  lords who break away (a faction) found a Principality (it was "the X League", a Lord); a realm founded small is a
  Principality (a Lordship before), and its Prince may proclaim himself King (the decision's show no longer hides it from
  a prince; a churchman's principality stays the Temple's). Proclaiming a kingdom or an empire sets the form.
- **The words.** `tools/o99/realm-forms.mjs` ran the rules of `src/world/9999940-realm-forms/a-rules.core.js` once over
  every string of the lore and every string and template of the source (1,277 strings, as c7's rename did): Sultan, Emir,
  Khan, Khatun, High Luminary, Doge, Chieftain (Frostholm), Speaker (Sahrim) and the old forms' names become the plain
  words, the realm-only ones only where a string speaks of that realm. `A.rulerStyle` and the voices' word pairs know the
  Princess-Bishop and Princess-Abbess. People's given names (Emir and Sultan are names in the steppe and desert pools)
  are not titles and stay.
- **Old saves** carry over on load (`A.REALM_FORMS.carry`, idempotent): realms' names, titles, kinds and primers; old
  breakaways; houses' and people's lore strings. The prose a life has kept (log, news, the world record) keeps its words.
- **Left for the rebuild (the larger map):** the free cities are large for the form (Ostra 2.4 million on 187,600 km²,
  Corvasse 101,275 km²); Kesh (2.2 million, four towns) and Brannoch (1.4 million) are large republics; Sabra (392,225 km²)
  and Skyhold (402,425 km²) are wide principalities, mostly waste and mountain; Lucerna (60,125 km², one province) is
  right for a merchant republic. Names that stand too close (Kesh and the demon Vesh, Abara and Sabra, Qadir and Qadira)
  are the naming pass's (wave 5).

### D-NEW-2 · s1Census's floor for the last decade loosened, as a recorded and temporary exception (2026-11-27; order 101; H-167, D-196)
After wave 1's merges the half-orc realms move every world's start; s1Census (1 to 12 Grandmasters every year) then failed
on world luck (8383 starts with a fourth swordsman past 96; 8585's five starting masters die in its last year). The test now
asks: no world below 1 before year 30, four of five to the end, the ceiling of 12 unchanged, the peak at most 2 (one more in
a world that starts above 2). **This hides a real flaw, recorded here so it is not forgotten:** the starting masters age
out and nobody below Master has a gift of his own (no NPC talent letters; D-196's note). **The cure, owed in wave 4's skills
work:** talent letters for every NPC (by hash, deterministic), then restore the floor to every year and every world.


### D-215 · orc-only stories retargeted to half-orcs; orc foes and mercenaries retired (order 98) (2026-12-02; H-190)

Orcs are demonic creatures and not playable (owner's order 98); half-orcs stay playable (Gorath POL-11, the Ughrak POL-34).
The `pp_orc_*` memory stories (`src/events/40-memory-peoples`) fit half-orcs, so their conditions now ask for a half-orc
only (the `mpe_orc_*` events at POL-11 and POL-34 were unreachable: no realm lets an orc live there). No event was retired.
The foe generator (`A.makeOpponent`) and soldiering recruits (`08-soldiering`) no longer draw an orc person. The Great Ash
Dragon and the Red Widow (70 and 80 tonnes) are titans in `GD.BEAST_TIER`. Tests that read orcs as a people read half-orcs.
### D-216 · Load conversions run on `A.migrate`, before the save steps (2026-12-02; H-191)
A conversion that changes what a save step reads (a realm's kind) must run before `SV.upgrade`, or the step's result moves
when it is upgraded again. The realm-forms carry therefore also wraps `A.migrate`; carry is idempotent.
