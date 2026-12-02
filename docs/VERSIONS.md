# Versions

Every foundational or significant change to Ardan is a version: a row in the table below naming the commit that holds
that version's game: its built `index.html` up to X5, its source from then on (X5, D-109: the built file is not committed;
`get` rebuilds it from the commit's own source and checks it against the build hash the row records). Annotated git tags of the same names exist where they can be pushed (this
session's git proxy refuses tag pushes, so the table is the record). Any version can be played exactly as it was:

```sh
node tools/version.mjs list                         # every version
node tools/version.mjs get v1.5.0                   # writes versions/ardan-v1.5.0.html (ignored by git); open it in a browser
node tools/version.mjs new v2.1.0-alpha.14 "Title" --at=<sha> [--ci=<check run>,<long run>] [--only-before=<sha>] [--sample=<recipe>]
                                                    # D-134: the tested commit: tag, row (with the build's hash), CHANGELOG
                                                    # section, sample save; prints the release-branch push
node tools/version.mjs make-save v2.1.0-alpha.13 [--sample=<recipe>]   # a version's sample save, from its own game,
                                                    # played to a moment that shows its change (tools/version-samples.json;
                                                    # tests/saves/README.md lists each save and how to see it, D-141)
node tools/version.mjs check                        # rows, release branches, changelog headings, sample saves agree
```

**The basis for versions (D-175, the owner's request of 2026-11-26: "have your own basis on how to create and adjust versions; when to go to v3, v4").** The integrator decides by these rules and says which rule a version follows in its row:

- **Patch** (v2.1.**1**): fixes only, nothing new a player could notice beyond a bug gone.
- **Pre-release step** (v2.1.0-alpha.**17**): each batch green on both tiers that adds, replaces or rebalances something a
  player meets. Cut one from every green batch (D-134), so the owner always has the newest playable build.
- **Minor** (v2.**2**.0-alpha.1): a whole workstream lands for the player (the skills switched on, professions, a war core).
- **Alpha, beta, rc:** alpha while the major's systems are still landing; beta once its systems are all in and the owner has
  played it; rc when only fixes remain before calling it done.
- **Major**: the game a player meets changes its nature, so that an old life would not read the same. The majors from here:
  - **v2**, today: the realistic medieval life refined (the owner's v2 spec, Phase 1).
  - **v3: the world of levels and monsters.** The first build in which the player sees the new world: the level ladder
    for every being, the bestiary and the legends, the map locked, and skills shown in levels (the skills rebuild's switch,
    its step 5). v3.0.0-alpha.1 is cut when those four are in and green. (This replaces `docs/V3_SPEC.md`'s older "living
    world" meaning; its economy and armoury work moves to v4's professions.)
  - **v4: the high-fantasy world.** Magic, new playable races, the canon rewrite, professions and pathways (sections 17
    and 18 in full).
  - **v5: the phone release.** The App Store build: Capacitor, accounts and saves, the store's packs; its first store
    release is the store's "1.0".
  A later major only when the owner sets a new design of that size.

**What gets a version** (also in CLAUDE.md):

| Part | When it changes | Examples |
|---|---|---|
| Major | A new design the owner set | v1 is the shipped release and the rounds built on it; v2 is the owner's v2 spec (`docs/V2_SPEC.md`) |
| Minor | A round, cycle or step that adds or replaces a system | |
| Patch | Fixes only | |
| Pre-release (`-alpha.N`, `-beta.N`, `-rc.N`) | While a major is being built | One alpha for each v2 step; a beta once the playtest loop finds nothing structural |

Tag a commit whose CI is green, or the end of a step the owner asked for. Say in its title what changed for the player.

| Version | Date | Commit | What changed |
|---|---|---|---|
| v1.0.0 | 2026-10-12 | `876aac4` | The shipped release (b593143), as uploaded |
| v1.1.0 | 2026-10-13 | `9740bca` | The build system: the release untouched in `vendor/`, features that patch it, the fix layer |
| v1.2.0 | 2026-10-16 | `918d01d` | Road to Ten round 6: 61 features (AI, chronicle, honest odds, sieges, squads, schemes, arcs, realm bibles) |
| v1.3.0 | 2026-10-17 | `984c01b` | Road to Ten round 7: 69 features, 383 tests, every balance band held |
| v1.4.0 | 2026-10-27 | `bd1fb3e` | Redesign and the Great Continent: folds, Woodblock & Light, anime portraits, 2,033 provinces, world scaling |
| v1.5.0 | 2026-10-29 | `89dfb45` | Cycle 1: journeys, atlas, identity, chapters, share cards, trade roads, the Polity, war to the last company (CI run 80 green) |
| v1.6.0 | 2026-11-01 | `dd737d8` | Cycle 2: stakes, advisors and fixes from four reviews (closed for the owner's test) |
| v2.0.0-alpha.1 | 2026-11-01 | `437efa6` | v2 step 1: the v2 engine in the build, its tests in the release check |
| v2.0.0-alpha.2 | 2026-11-04 | `f933c89` | v2 step 2: one generated continent; the Far Lands out of the build |
| v2.0.0-alpha.3 | 2026-11-04 | `b179bad` | v2 step 3: Next month only; cards one at a time; five places |
| v2.0.0-alpha.4 | 2026-11-04 | `c526d79` | v2 step 4: bodies in real units; checks through `attempt()`; words, not percentages |
| v2.0.0-alpha.5 | 2026-11-04 | `98926ec` | v2 step 5: three generations of kin; no birth picker; one relation resolver; house law |
| v2.0.0-alpha.6 | 2026-11-04 | `4a0a889` | v2 step 6: courts from `buildHierarchy` (with the border-seat fix) |
| v2.0.0-alpha.7 | 2026-11-04 | `6bdd16f` | v2 step 7: diplomacy as named reasons ticked monthly |
| v2.0.0-alpha.8 | 2026-11-04 | `db821a1` | v2 step 8: no spectating; you play your rank; elite orders |
| v2.0.0-alpha.9 | 2026-11-04 | `a42fbbd` | v2 step 9: v2 state in the versioned save, one migration |
| v2.0.0-alpha.10 | 2026-11-05 | `2ccd001` | v2 playtest 1, fixes round 1: soft-locks, spectating leaks, words for numbers, labels, regrants, blocs, map labels |
| v2.0.0-beta.1 | 2026-11-06 | `86d8cc2` | Playtest 2 and CI round 2 fixed: 21 groups (cards tell the stakes, war by rank, kingdom names, bodies by age, family and clans, numbers in words, map, layout, war pace) |
| v2.1.0-alpha.1 | 2026-11-12 | `af27000` | Round 2 begins: repo by system with a memory, the critique and work order, A0 (the lag's main cause and the two-lords crash fixed), name and military prep |
| v2.1.0-alpha.2 | 2026-11-13 | `f37c62f` | Foundations: X6 naming pass, A3a coherency net, B4 click-to-open, A1 one redraw a press, B6 Next month or Next year, CI fixes |
| v2.1.0-alpha.3 | 2026-11-13 | `2f9a031` | X1: the release is readable source; all 203 patches baked in; proven the same program |
| v2.1.0-alpha.4 | 2026-11-13 | `f9c349f` | C8b: the approved character art in the game, face and build maker; B5 part 1: a calmer screen |
| v2.1.0-alpha.5 | 2026-11-14 | `3801932` | v2.1 foundations: one holder per post (A2 stage 1), profile page, bodies that make sense (C9), honest cards (X3), no war score and war at your rank (W0, D10), renamed legendaries; CI 108-111 green |
| v2.1.0-alpha.6 | 2026-11-15 | `f87617d` | A2 stage 2 (the optional Marshal, every command one holder), X7 part 1 (phone start about twice as fast), B5 part 2 (screens fit the life: UI.scope, one goal list), X2 (named stages); CI 118 green |
| v2.1.0-alpha.7 | 2026-11-15 | `0e0996a` | C6: households at birth, how you met, no kin minted, one house resolver, parish faces, nine-month births; CI 121 green |
| v2.1.0-alpha.8 | 2026-11-15 | `d5abc55` | C7: names and cultures (plain English names with each realm's lean, far peoples' own pools, names mixed along borders and trade, no twins, fiefs in their own tongue, four realms named for their governments); CI 124 green |
| v2.1.0-alpha.9 | 2026-11-16 | `2aaf1ba` | C8c dress, class and regalia; X3 part 2 honest cards (station words, place, counsel by letter, children, pronouns, previews, a fatal illness arc); CI 129 green on 7aee21c |
| v2.1.0-alpha.10 | 2026-11-18 | `b8a779a` | W1-1 no Marshal (five ranks, hosts, senior General); W1-2 A.WHY (every decision with reasons, temper and feelings); P3 playtest fixes (new life, free will, crown crimes, first mission, steps finish); S1 skills with levels, experience, concepts and breakthroughs (proficiencies retired); R2 every relationship needs a base; D9 the map's ground (roads, fords, passes, names; travel, supply, crossings); honest duel odds; the designs for war (D12a-2), growth (G0) and the iPhone route; CI 145 and long 15 green |
| v2.1.0-alpha.11 | 2026-11-18 | `65eb7ba` | I1-2 iPhone readiness: viewport-fit and safe areas, no selection/zoom/bounce, dvh, one AudioContext unlocked on first tap and paused in the background, storage through UI.store, a native export hook, every control at least 44 points; CI 146 and long 17 green |
| v2.1.0-alpha.12 | 2026-11-18 | `059d686` | Lords with their own armies: the summons and its answers, no levies, conscription only for a named need, desertion and mutiny for reasons |
| v2.1.0-alpha.13 | 2026-11-18 | `a88513b` | Wars end only by surrender or defeat: a ruler's reasons to ask for terms, envoys on the road, terms of real land, coin and crowns |
| v2.1.0-alpha.14 | 2026-11-19 | `6f325bf4` | The realm's peace (stability, factions, coups, private wars, all with reasons); the military path (the muster, units that differ, careers, each weapon's road); a lighter save |
| v2.1.0-alpha.15 | 2026-11-19 | `b405db5a` | Everyone ages and the houses go on; the game built by CI; versions cut one way · build `sha256:f65cd1ebd2d1099814f04f5a68fde903d214d6d333321a8599e06f9640e7d1d1` |
| v2.1.0-alpha.16 | 2026-11-25 | `4a97b98d` | Phase 1: the Emilio fixes, the exploit stopgaps (breakthroughs, the throne plot), outlaws hunted, one time button · build `sha256:4b0c1b3322597085871ac858a55f7abc03590a4881dec1b3a1e42bacc11eea5d` |
| v2.1.0-alpha.17 | 2026-11-26 | `82bcc376` | The world grows: the level ladder for every being, 270 species and 16 legends (Sarnavoth, the Primordial Archdemons, the Sword Saint), encounters in the wilds, skills read in rank and level · build `sha256:81dec1eae3f61b45bee0f015bb3c6f0c7704af2f0800333af397f2bbd2e9d6dd` |
| v2.1.0-alpha.18 | 2026-11-26 | `5f7fd2f3` | Skills that do things (effects and their caps, step 6) and a person's level on the ladder, earned by defeating people and beasts, with stat points to place · build `sha256:4f9ccbb023375130631e177fa90961ec40103c170acc37f0b543efaedaa2ad0a` |
| v2.1.0-alpha.19 | 2026-11-26 | `a0fa8892` | Skills evolve at level 10, two can merge, a rare leap once a life; titles earned by hidden deeds, stacked under the same limits · build `sha256:cb227305970c7d7c4a037ca593eeda0d03fc26c044069899fd4206aef73c2ae9` |
| v2.1.0-alpha.20 | 2026-11-26 | `b748817f` | Three kinds of skill: actives, passives and buffs in duels, readied in slots, with honest odds · build `sha256:16baaf6a9a8ddb887fc5850642be9cb23c649031255d17118ed9e82dd5de9b50` |
| v2.1.0-alpha.21 | 2026-12-02 | `dcc2084e` | Order 100 wave 1 (orders 98, 99): one rarity ladder; Primordials Noir, Red, Blanc; Vaskareth the storm ancient; demons by rank in Hell, orcs demonic and not playable; 'Legend' only for the 800-1000 beings; the Sword Saint in the lore; kings' personal levels; NPCs grow at their posts; 34 realms in five forms; the council's rows two lines · build `sha256:f47231599f56743ba9fa06ea0a0e415ab933b0f6506327157b083899d81434c0` |
<!-- versions:end -->

**Release branches (D-134).** From v2.1.0-alpha.10 on, `release/<version>` points at exactly the row's commit, the one CI
tested green; the records follow on `v2-integration`. The old way, kept as it is: alpha.1 to alpha.4 name their records
commit; alpha.5 to alpha.9's release branches are one records commit past the row's commit. `node tools/version.mjs check`
holds the rule.

v1.0.0 is the release file as uploaded; from v1.1.0 on, every version's `index.html` is built from that commit's
features (`features/` until beta.1, `src/<system>/` from round 2) by `tools/build.mjs` (CI checked the committed file matched its
build). From X5 (D-109) the file is not committed: a row ends with the build's hash (`· build \`sha256:...\``), and `get`
builds the version's commit in a scratch folder and checks the hash (a release branch points at exactly the version's
commit, D-134, and holds no built file).
