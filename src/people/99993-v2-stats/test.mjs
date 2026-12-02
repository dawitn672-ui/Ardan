// v2 stats: the body adapter, attempt() rolls, v2 fighting worth, faith for those who take it up, and words, not numbers.
export default {
  // height follows the v2 growth curve from birth; an adult's stays put
  async v2sHeight(pg) {
    const r = await pg.evaluate(() => {
      T.enter({ seed: 31, race: 'human', sex: 'M', startAge: 0 });
      const pc = A.pc(), out = [];
      for (const age of [0, 1, 3, 6, 10, 14, 18, 25, 40]) { const born = pc.born; pc.born = A.S.year - age; A.V2S.cache = new WeakMap(); out.push([age, A.V2S.height(pc)]); pc.born = born; }
      A.V2S.cache = new WeakMap();
      return { out, adult: pc.app.height };
    });
    const h = r.out.map(x => x[1]);
    const grows = h.slice(0, 7).every((v, i) => i === 0 || v > h[i - 1]);
    const ok = grows && h[0] < 0.35 * r.adult && Math.abs(h[7] - r.adult) <= 1 && h[8] === h[7];
    return { ok, detail: `height by age ${r.out.map(x => `${x[0]}:${x[1]}cm`).join(' ')} (adult ${r.adult})` };
  },

  // strength rises, peaks and declines; the old 0-100 stat is derived from the body and still read by C.stat
  async v2sDerive(pg) {
    const r = await pg.evaluate(() => {
      T.enter({ seed: 32, race: 'human', sex: 'M', startAge: 0 });
      // the body's growth is measured, not the child's luck: on Story no year's death roll takes a child (CI 107: the world
      // re-rolled by later steps took seed 32's boy at six)
      A.S.settings.diff = 'story';
      const pc = A.pc(), byAge = [];
      // (P3 CI: the body's own strength, pc.st.str, not A.stat's, which a wound lowers: the re-rolled world gave seed 32's
      // sailor a strained back at 20, str 34 at 18 and 33 at 25 though his body went on growing, 31.9 -> 35.7)
      for (let y = 0; y < 30; y++) { T.play(1); if (!pc.alive) break; if ([5, 12, 18, 25].includes(A.age(pc))) byAge.push([A.age(pc), Math.round(pc.st.str), Math.round(A.V2S.stats(pc).lift)]); }
      // headroom under the old engine's cap (1.02 x potential), which fx and training both stop at
      if (pc.st.str >= pc.pot.str * 1.02 - 3) { pc.st.str -= 8; A.V2S.sync(pc); }
      const before = { c: pc.v2.c.lift, st: pc.st.str, cstat: A.C.stat(pc, 'str') };
      A.applyFx(pc, { str: 3 }, {});
      A.V2S.sync(pc);
      const after = { c: pc.v2.c.lift, st: pc.st.str, cstat: A.C.stat(pc, 'str') };
      // decline: the same body read at 70
      const born = pc.born; pc.born = A.S.year - 70; A.V2S.cache = new WeakMap(); const old = Math.round(A.V2S.stats(pc).lift); pc.born = born; A.V2S.cache = new WeakMap();
      const peak = Math.round(A.V2S.stats(pc).lift), alive = pc.alive;
      // two more lives, read for the same ages (CI 148: seed 32's man lifted 80 kg at 18 and 79 at 25, his strength up 20 ->
      // 22: a lift is strength times conditioning, and a life that stops lifting loses conditioning. The growth of a body is
      // the rule, so the lift is read over three lives, summed, and each life's strength alone must never fall)
      const more = [];
      for (const seed of [33, 34]) {
        T.enter({ seed, race: 'human', sex: 'M', startAge: 0 }); A.S.settings.diff = 'story';
        const q = A.pc(), rows = [];
        for (let y = 0; y < 30; y++) { T.play(1); if (!q.alive) break; if ([5, 12, 18, 25].includes(A.age(q))) rows.push([A.age(q), Math.round(q.st.str), Math.round(A.V2S.stats(q).lift)]); }
        more.push(rows);
      }
      return { byAge, more, before, after, old, peak, alive };
    });
    const lives = [r.byAge].concat(r.more || []).filter(x => x.length === 4);
    const s = r.byAge.map(x => x[1]), l = [0, 1, 2, 3].map(i => lives.reduce((a, x) => a + x[i][2], 0));
    const rises = lives.length >= 2 && lives.every(x => x.every((v, i) => i === 0 || v[1] >= x[i - 1][1])) && l.every((v, i) => i === 0 || v > l[i - 1]);
    const ok = r.alive && rises && r.after.c > r.before.c && r.after.st > r.before.st && r.after.cstat > r.before.cstat && r.old < r.peak;
    return { ok, detail: `str/lift by age ${r.byAge.map(x => `${x[0]}: ${x[1]}, ${x[2]} kg`).join('; ')} (three lives' lifts summed by age: ${l.join(', ')} kg; ${lives.length} lives to 25); fx str +3: cond ${r.before.c} -> ${r.after.c}, st ${r.before.st} -> ${r.after.st}, C.stat ${r.before.cstat} -> ${r.after.cstat}; lift ${r.peak} kg now, ${r.old} kg at 70` };
  },

  // races are different bodies: in conscripts a giant beats a half-orc (orcs are demonic creatures, not people, order 98) beats a man beats an elf, and the old scale follows
  async v2sRaces(pg) {
    const r = await pg.evaluate(() => {
      const by = {};
      for (const seed of [33, 34]) {
        T.enter({ seed });
        for (const p of Object.values(A.S.people)) {
          if (!p.alive || !p.st || A.age(p) < (GD.RACES[p.race].grown || 20)) continue;
          const o = by[p.race] || (by[p.race] = { lv: [], w: [], lift: [], h: [] });
          o.lv.push(A.V2S.conscriptsOf(p)); o.w.push(A.fightWorth(p)); o.lift.push(A.V2S.stats(p).lift); o.h.push(A.V2S.height(p));
        }
      }
      const med = a => { a = a.slice().sort((x, y) => x - y); return a[a.length >> 1]; }, out = {};
      for (const k in by) out[k] = { n: by[k].lv.length, lv: +med(by[k].lv).toFixed(2), worth: med(by[k].w), lift: Math.round(med(by[k].lift)), h: Math.round(med(by[k].h)) };
      // v2's calibration (tests/v2 'fighting worth'): an ordinary adult giant, and a human master with a breakthrough in order gear
      const H = A.V2.body, avg = { lift: 1, sprint: 1, march: 1, reaction: 1, toughness: 1, liftCeil: 1, sprintCeil: 1, marchCeil: 1, reactionCeil: 1, toughnessCeil: 1, heightZ: 0, build: 1 };
      const mk = (race, age, sk, hrs, cond, gear) => ({ race, sex: 'male', age, genes: Object.assign(H.makeGenes(A.V2.rng.makeRng(5), race, 'male'), avg), body: Object.assign(H.newBody(), { skills: { [sk]: hrs }, cond: Object.assign({ lift: 1, sprint: 1, march: 1, reaction: 1, toughness: 1 }, cond) }), gear });
      const giant = H.fightingWorth(mk('ardan_giant', 60, 'axe', 30, {}, 'club'), 'axe', 'club').worth;
      const hero = H.fightingWorth(mk('ardan_human', 30, 'sword', 12000, { lift: 4, sprint: 1.6, reaction: 1.4, toughness: 3 }, 'order'), 'sword', 'order').worth;
      return { out, giant: +giant.toFixed(1), hero: +hero.toFixed(1) };
    });
    const o = r.out;
    const ok = o.giant.lv > 5 * o.human.lv && o.halforc.lv > 1.15 * o.human.lv && o.dwarf.lv > o.human.lv && o.giant.worth > o.human.worth + 20 &&
      o.giant.h > 300 && o.dwarf.h < o.human.h && o.giant.lift > 10 * o.human.lift && r.giant > 12 && r.giant < 30 && r.hero >= r.giant * 0.8;
    return { ok, detail: Object.entries(o).map(([k, v]) => `${k} (${v.n}) ${v.lv} conscripts, worth ${v.worth}, lift ${v.lift} kg, ${v.h} cm`).join('; ') + `; an ordinary giant ${r.giant} conscripts, a master human with a breakthrough in order gear ${r.hero}` };
  },

  // every event check goes through A.V2.odds.attempt(): 200 events with checks, one check choice each
  async v2sAttempt(pg) {
    const r = await pg.evaluate(() => {
      T.enter({ seed: 34, startAge: 25 });
      const pc = A.pc();
      const ids = Object.keys(A.EV).filter(id => (A.EV[id].choices || []).some(c => c && c.check)).sort();
      const step = Math.max(1, Math.floor(ids.length / 400));
      let tried = 0, routed = 0, missed = [];
      // A.V2.odds is a module namespace (read-only), so count the adapter's calls into it
      const N = A.V2S.N; let calls = 0;
      try {
        for (let i = 0; i < ids.length && tried < 200; i += step) {
          const id = ids[i], q = { type: 'event', ev: id, ctx: {} };
          A.S.queue.unshift(q);
          let v; try { v = A.eventView(q); } catch (e) { v = null; }
          const idx = v && !v.skip ? v.choices.findIndex(vc => vc.i >= 0 && A.EV[id].choices[vc.i] && A.EV[id].choices[vc.i].check) : -1;
          if (idx < 0) { A.S.queue = A.S.queue.filter(x => x !== q); continue; }
          const c0 = N.attempts; tried++;
          try { A.eventChoose(idx); } catch (e) {}
          if (N.attempts === c0 + 1) routed++; else missed.push(id);
          A.S.queue = A.S.queue.filter(x => x !== q);
          if (!pc.alive) { pc.alive = true; pc.health = 80; }
          if (pc.prison) pc.prison = null;
        }
      } finally { calls = N.attempts; }
      return { tried, routed, missed: missed.slice(0, 5), N: A.V2S.N };
    });
    return { ok: r.tried >= 200 && r.routed === r.tried, detail: `${r.routed} of ${r.tried} sampled event checks rolled by attempt()${r.missed.length ? '; missed ' + r.missed.join(', ') : ''}; blunders ${r.N.blunders}, surges ${r.N.surges}, breakthroughs ${r.N.breakthroughs} in ${r.N.attempts} attempts` };
  },

  // attempt() keeps the chance it is given (the first draw decides as A.chance did), and judgment and will matter
  async v2sOddsShape(pg) {
    const r = await pg.evaluate(() => {
      const V = A.V2S, n = 4000, at = (p, pct, m) => { let w = 0; const save = V.minds; V.minds = () => m; try { for (let i = 0; i < n; i++) w += V.attempt(null, pct / 100, { stakes: 0.8 }).success ? 1 : 0; } finally { V.minds = save; } return w / n; };
      // (H-082: the line read A.S.rngState into a name never used, and threw when the test ran before the title's world was
      // made, a tick after the content is ready (menuStartsVaried's race); the world is made first, as the game's entries do)
      if (!A.S) UI.ensureWorld();
      const avg = { judgment: 100, will: 100, fatigue: 0, mood: 0 };
      return { p50: at(null, 50, avg), p80: at(null, 80, avg), p20: at(null, 20, avg),
        fool: at(null, 85, { judgment: 60, will: 100, fatigue: 0.6, mood: 0 }), sage: at(null, 85, { judgment: 135, will: 100, fatigue: 0, mood: 0 }),
        weak: at(null, 10, { judgment: 100, will: 70, fatigue: 0, mood: 0 }), iron: at(null, 10, { judgment: 100, will: 140, fatigue: 0, mood: 0 }) };
    });
    const ok = Math.abs(r.p50 - 0.5) < 0.05 && Math.abs(r.p80 - 0.8) < 0.06 && Math.abs(r.p20 - 0.2) < 0.06 && r.fool < r.sage - 0.03 && r.iron > r.weak + 0.02;
    return { ok, detail: `won at 50/80/20: ${r.p50}/${r.p80}/${r.p20}; at 85 a tired fool ${r.fool}, a sage ${r.sage}; at 10 a weak will ${r.weak}, an iron will ${r.iron}` };
  },

  // an old save (no v2 body) migrates once, by percentile: the old stats come out of the body as they went in
  async v2sMigrate(pg) {
    const r = await pg.evaluate(async () => {
      T.enter({ seed: 35, race: 'dwarf', sex: 'F', startAge: 40, status: 'artisan' });
      T.play(2);
      const pc = A.pc();
      delete pc.v2; for (const k in pc.skills) pc.skills[k] = pc.skills[k];
      const enc = await SAVES.encode(A.S, A.J), d = await SAVES.decode(enc.bytes);
      const P = d.S.people[d.S.pc], before = {}; for (const s of GD.STATS) before[s] = P.st[s];
      const real = A.S; A.S = d.S;
      let after, v2, stats0 = {}, stats1 = {};
      try {
        for (const s of GD.STATS) stats0[s] = A.stat(P, s);
        A.V2S.sync(P);
        v2 = P.v2 && { v: P.v2.v, mig: P.v2.mig, lift: P.v2.c.lift };
        after = {}; for (const s of GD.STATS) { after[s] = P.st[s]; stats1[s] = A.stat(P, s); }
        A.V2S.sync(P); var again = GD.STATS.every(s => Math.abs(P.st[s] - after[s]) < 0.02);
      } finally { A.S = real; }
      return { before, after, stats0, stats1, v2, again, tier: A.V2S.tierOf(40).name };
    });
    const drift = Math.max(...Object.keys(r.before).map(s => Math.abs(r.stats1[s] - r.stats0[s])));
    return { ok: !!r.v2 && r.v2.v === 1 && drift <= 1 && r.again, detail: `migrated (v ${r.v2 && r.v2.v}, ${r.v2 && r.v2.mig}): the stats checks read moved by at most ${drift}; ${Object.keys(r.before).map(s => `${s} ${Math.round(r.stats0[s])}->${Math.round(r.stats1[s])}`).join(' ')}; a skill of 40 reads as ${r.tier}` };
  },

  // piety is not everyone's: a commoner has none on the sheet, pinned neutral; taking up the faith brings it back
  async v2sFaith(pg) {
    const r = await pg.evaluate(() => {
      T.enter({ seed: 36, startAge: 18, status: 'peasant' });
      const pc = A.pc();
      const no = !A.V2S.hasFaith(pc);
      A.applyFx(pc, { piety: 6 }, {});
      const pinned = pc.piety, pull = A.V2S.pull(pc);
      UI.tab = 'life'; UI.render();
      const side = UI.renderProfile();
      const shows = /Piety/.test(side.replace(/<[^>]+>/g, ' '));
      A.V2S.takeFaith(pc);
      const after = pc.piety, has = A.V2S.hasFaith(pc), side2 = UI.renderProfile();
      return { no, pinned, pull, shows, after, has, shows2: /Piety/.test(side2.replace(/<[^>]+>/g, ' ')), ev: !!A.EV.v2s_seek_faith };
    });
    const ok = r.no && r.pinned === 30 && r.pull === 6 && !r.shows && r.has && r.after === 36 && r.shows2 && r.ev;
    return { ok, detail: `faithless by default ${r.no}; piety +6 kept at ${r.pinned}, pull ${r.pull}; piety on the sheet ${r.shows}; after taking up the faith piety ${r.after}, on the sheet ${r.shows2}` };
  },

  // the sheet speaks in units and words; minds as rarity; skills as tiers with hours
  async v2sSheet(pg) {
    const r = await pg.evaluate(() => {
      T.enter({ seed: 37, startAge: 24 });
      T.play(3);
      UI.tab = 'life'; UI.render();
      const h = UI.renderProfile(), t = h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      // the playtest's two layout bugs: a second "Body" heading beside 49-body-mind's (the phone's "On this page" listed it
      // twice), and a skill row whose tier sat in the release's number column; each row now has exactly a tier and hours
      const heads = (h.match(/<div class="group-h">([^<]*)<\/div>/g) || []).map(x => x.replace(/<[^>]+>/g, ''));
      const full = UI.profBlock(A.pc());
      // S1b (D-072): a skill row is its name and its level in words (36-skills' .skrow); the hours are gone
      const rows = (full.match(/<div class="skrow[^"]*"[\s\S]*?<span class="skl">[^<]*<\/span>/g) || []);
      const rowsOk = rows.length > 0 && rows.every(x => /<span class="skl">(Rusty · )?[DCBAS] · Lv \d{1,2}<\/span>/.test(x) && !/\d hours/.test(x) && !/<b>\d+<\/b>/.test(x));
      // C9 (D-040, order 34): the body in words on the measured scale, no real units (kg, m/s, km a day, ms) at all
      return { t: t.slice(0, 1600), words: /Strength\s*(feeble|weak|slight|average|strong|very strong|mighty|off the chart)/.test(t), kg: /\d+ kg/.test(t), ms: /\d+(\.\d)? m\/s/.test(t), km: /km a day/.test(t), react: /\d+ ms/.test(t), mind: /Wits/.test(t), tier: /\b[DCBAS] · Lv \d{1,2}\b/.test(t) && !/\b(Beginner|Intermediate|Advanced|Expert|Grandmaster|Legend) [IV]+\b/.test(t) && !/\d hours/.test(t), oldBars: /Strength \d+|Combat Instincts/.test(t),
        dupHeads: heads.length !== new Set(heads).size, heads, rowsOk, rows: rows.length };
    });
    const ok = r.words && !r.kg && !r.ms && !r.km && !r.react && r.mind && r.tier && !r.oldBars && !r.dupHeads && r.rowsOk;
    return { ok, detail: ok ? r.t.slice(r.t.indexOf('Height'), r.t.indexOf('Height') + 520) : JSON.stringify(r).slice(0, 900) };
  },

  // no percentage reaches the player across a played life: events, results, every tab, the profile and skills
  async v2sNoPct(pg) {
    const r = await pg.evaluate(async () => {
      T.enter({ seed: 38, startAge: 16 });
      const found = [], tick = () => new Promise(res => setTimeout(res, 0));
      const scan = async where => {
        await tick();
        const t = document.body.innerText;
        for (const m of t.match(/[^\n]{0,40}\d\s?%[^\n]{0,20}/g) || []) found.push(where + ': ' + m);
        for (const el of document.querySelectorAll('[title],[aria-label]')) { const v = (el.getAttribute('title') || '') + ' ' + (el.getAttribute('aria-label') || ''); if (/\d\s?%/.test(v)) found.push(where + ' (attribute): ' + v.slice(0, 60)); }
      };
      let evs = 0;
      for (let y = 0; y < 12 && A.pc() && A.pc().alive; y++) {
        const end = A.S.year + 1;
        for (let g = 0; g < 100 && A.S.year < end; g++) {
          const rr = A.advance(400); let h, k = 0;
          while ((h = A.headReady()) && k++ < 60) {
            if (h.type === 'event') { UI.ov = null; UI.render(); if (evs < 120) await scan('event ' + h.ev); evs++; A.eventAuto(); UI.render(); if (evs < 120) await scan('result ' + h.ev); }
            else A.skipPrompt();
          }
          if (rr.why === 'dead' || !A.pc() || !A.pc().alive) break;
        }
        if (y % 4 === 3) { for (const tab of T.tabs()) { UI.tab = tab; UI.render(); await scan('tab ' + tab); } for (const ov of ['profile', 'profs']) { try { UI.A.ov(ov); UI.render(); await scan('ov ' + ov); } catch (e) {} } UI.ov = null; UI.tab = 'life'; UI.render(); }
      }
      return { evs, found: [...new Set(found)] };
    });
    return { ok: r.found.length === 0 && r.evs > 20, detail: `${r.evs} scenes and every tab over 12 years: ${r.found.length ? r.found.length + ' percentages, e.g. ' + r.found.slice(0, 6).join(' | ') : 'no percentage on screen'}` };
  },

  // no bare 0-100 number in the views g-bands did not reach (complaint 11, playtest 1 #7, playtest 2 old 7): 35-moods'
  // needs (card, 91-visual-style's box, popovers), the training pickers and log, the profile's age line and wound costs, the
  // perks, the War Room's division grid and order of battle (an enemy's when scouted, and your own), infamy under
  // World > Diplomacy. Each view is drawn and swept as the page does; drawing none of it draws a die or changes the state.
  async v2sNumbers(pg) {
    const r = await pg.evaluate(async () => {
      const tick = () => new Promise(res => setTimeout(res, 0)), bad = [], VS = A.V2S;
      const swept = h => { const el = document.createElement('div'); el.innerHTML = h; document.body.appendChild(el); VS.sweep(el); const t = el.innerText; el.remove(); return t; };
      // a bare 0-100 number: digits not part of a date, a count with its unit, a speed in km or a "N more"
      const BARE = /(?<![\d.,:/×-])\b(\d{1,3})(?:\.\d+)?\b(?![\d,.:/]\d)(?!\s*(?:km|kg|cm|m\/s|ms|suns?|years?|days?|months?|men|more|hours?|initiative|of \d))/;
      // (a year, a log line's day and month, a count of friends are not scales) (round 4: nor a count of provinces, "Hold 25 provinces", on the Goals tab)
      // (a skill's level, "C · Lv 3", is the one number a player reads: skills-v2 §8, the skills rebuild's switch)
      const LVL = /\b[DCBAS] ?· ?Lv \d{1,2}\b/g;
      const plain = l => l.replace(LVL, '').replace(/\b1[01]\d\d\b/g, '').replace(/^\s*\d{1,2} [A-Z][a-z]{2}/, '').replace(/\d+ friends?|\(up to \d+\)|at its best at \d+|until about \d+|fading since about \d+|\bHold \d+ provinces\b/g, '');
      const check = (where, t) => { for (const line of String(t).split('\n')) if (BARE.test(plain(line))) bad.push(`${where}: ${line.trim().slice(0, 90)}`); };
      // verifier, round 5: titles and aria-labels went only through the ruler pass's scanR, which reads a line only when it
      // names a realm measure, so a skill row's aria-label ("Melee: 24", 59-descriptions' profile hook) was never read. Every
      // title and aria-label of each scanned tab is checked now, in both passes. Not scales: a portrait's age ("Portrait
      // of X, 28"), the clock's "age 19", "Initiative 3.0 of 5"; dates ("18 March", "December 3"); counts with their unit
      // (loads, times, galleys, "3 carted in", "caravans brought 2"), a fold's count of entries ("Activities, 32",
      // "Family (26)"), a chapter's number ("The ladder (Part 12)"), a count of provinces ("Provinces since 1105: 4 to 5"), and what BARE already lets through.
      const MON = '(?:January|February|March|April|May|June|July|August|September|October|November|December)';
      const DATE = new RegExp(`\\b\\d{1,2} ${MON}\\b|\\b${MON} \\d{1,2}\\b`, 'g');
      const attrPlain = (v, el) => {
        let t = v.replace(LVL, '').replace(/^Portrait of [^,]*, \d{1,3}$/, '').replace(/\bInitiative [\d.]+ of \d+/g, '').replace(/,? age \d{1,3}\b/g, '')
          .replace(DATE, '').replace(/^Provinces since \d+: \d+ to \d+$/, '')
          // (S1b CI 139: an army is counted in men, not on the 0-100 scale; a host that fell to nothing reads "Army since 1105: 0 to 67k")
          .replace(/^Army since \d+: [\d.,]+k? to [\d.,]+k?$/, '')
          .replace(/\(Part \d+\)/g, '').replace(/<?\d[\d,]*(?: \/ \d+)? (?:[A-Z][a-z]+ )?(?:loads?|times|galleys?|ships?|carted|used)|\b\d+ of (?:\d+|those)\b|\bcaravans (?:brought|took) \d+/g, '');
        if (el.classList && (el.classList.contains('fold-h') || el.classList.contains('fold-x'))) t = t.replace(/(?:, \d+| \(\d+\))$/, '');
        return t;
      };
      // (and the profile's skill rows must say their tier to a screen reader, a name with "&" unescaped: "Survival & hunting:
      // Apprentice", not "Survival &amp; hunting: 37")
      let attrsRead = 0, skillAria = '';
      const checkAttrs = (where, root) => {
        for (const el of root.querySelectorAll('[title],[aria-label]')) for (const k of ['title', 'aria-label']) { const v = el.getAttribute(k); if (v) { attrsRead++; check(`${where} [${k}]`, attrPlain(v, el)); } }
        // a skill row is its name and level ("Riding and the lance, B · Lv 3, about half way to B · Lv 4"; the switch: no words)
        for (const el of root.querySelectorAll('.skrow[aria-label]')) if (!skillAria && /^[^\d&]+, (Rusty · )?[DCBAS] · Lv \d+/.test(el.getAttribute('aria-label'))) skillAria = el.getAttribute('aria-label');
      };
      T.enter({ seed: 9611, race: 'human', realm: 'POL-02', status: 'peasant', sex: 'F', startAge: 16 });
      const pc = A.pc(); A.plan(pc).train = 'survival';
      T.play(2);
      // the needs, low and high
      pc.needs = { rest: 22, company: 71, purpose: 48, comfort: 88 };
      // verifier, round 6: 999-confidants' pips on the People tab carry a hover title, "Friend, rank 1 of 5: ... Next rank:
      // shared history 16 (now 47), their opinion 30." (the opinion is -100..100, the history 55's ledger weight), and this
      // life never formed a bond in two years, so the title was never drawn. Give her one, a friend at rank 1, before the
      // tabs are drawn, and require that the pips' title was read and says the next rank in words.
      let cfTip = '', cfRegard = [];
      { const CF = A.CONFIDANTS, ids = Object.keys(pc.rel || {}).filter(id => { const t = A.P(id); return t && t.alive && A.isAdult(t); });
        let id = CF && ids.find(i => CF.role(pc.rel[i]) === 'friend');
        if (CF && !id && ids.length) { id = ids[0]; pc.rel[id].type = 'friend'; }
        if (id) { pc.rel[id].cf = 1; pc.rel[id].cfY = A.S.year; } }
      let rng0 = JSON.stringify(A.S.rng), h0 = T.hash(A.S), pure = true;
      UI.tab = 'life'; UI.ov = null; UI.render(); await tick();
      const card = document.querySelector('.moods'); check('needs card', card ? card.textContent.replace(/How you are/, '\n') : 'none 0');
      const box = UI.LOOK && UI.LOOK.needsBox ? UI.LOOK.needsBox(pc) : null; if (box) check('needs box', box.innerText);
      for (const k of ['rest', 'company', 'purpose', 'comfort']) check('need popover ' + k, swept(UI.TIPS.need(k)));
      check('needs popover', swept(UI.TIPS.needs())); check('mood popover', swept(UI.TIPS.mood('rest')) + '\n' + swept(UI.TIPS.mood('content')));
      if (UI.TIPS.act) check('activity popover', swept(UI.TIPS.act('tavern')));
      const wordsShown = !!card && /tired|worn out/.test(card.textContent) && /in good company/.test(card.textContent);
      // (every tab's titles and aria-labels, as the page draws and sweeps them)
      for (const tab of T.tabs()) { UI.ov = null; UI.tab = tab; UI.render(); await tick(); checkAttrs('peasant ' + tab, document.body);
        const cf = document.querySelector('#app .cf-pips'); if (cf && !cfTip) { const nx = cf.nextElementSibling, ib = nx && nx.classList.contains('tt-i') ? nx : null; cfTip = cf.getAttribute('title') || cf.getAttribute('data-v') || (ib && ib.getAttribute('data-v')) || (cf.parentElement && cf.parentElement.getAttribute('data-v')) || ''; } }   // B4: the title is lifted into a note (data-v)
      UI.ov = null; UI.tab = 'life'; UI.render(); await tick();
      // the training pickers and the season's log
      check('training picker', [...document.querySelectorAll('select[data-c="planTrain"] option')].map(o => o.textContent).join('\n'));
      // (B5: from 1100 px the story is a drawer, so read its lines as well as the page's)
      const log = [...document.getElementById('app').innerText.split('\n'), ...[...document.querySelectorAll('#logwrap .ll, #log .ll')].map(e => e.textContent)].filter(l => /got better at|This season/.test(l));
      check('training log', log.join('\n'));
      UI.tab = 'goals'; UI.render(); await tick();
      check('mentor picker', [...document.querySelectorAll('select[data-c="decArg"] option')].map(o => o.textContent).join('\n'));
      // (the line as 31-learn-by-doing writes it, percentage and all, read through the page's two sweeps; with
      // v2-wf-numbers2 merged its whole-sentence rule reads it, so the hand-written short form gave way to the real one)
      const logged = VS.deNum(VS.dePct('This season you got better at Survival & hunting +2.4, Farming & herding +1.0 and 2 more. 33% of it from doing, the rest from practice.'));
      check('log line', logged);
      // 996-coming-up's digest of the month
      check('digest line', VS.deNum('You got better at Melee +0.4, Riding & the lance +1.2. Nothing else moved.'));
      // the profile's age line and wound costs, the perks
      UI.A.ov('profile'); UI.render(); await tick();
      check('profile', (document.getElementById('modal') || document.body).innerText.split('\n').filter(l => /best|worth|holds until|speed|stamina|Perks/.test(l)).join('\n'));
      UI.A.ov('profs'); UI.render(); await tick();
      check('proficiencies', (document.getElementById('modal') || document.body).innerText.split('\n').filter(l => /Perks/.test(l)).join('\n'));
      UI.ov = null;
      check('wound line', VS.deNum('In a fight: Bad leg: worth 46 to 43 (speed -9). Legs Bad leg −9 speed, −3 stamina, ' + GD.SKILLS.athletics + ' −12'));
      // the sweep's other finds: the yard, a door's skill, an ambition's fighting worth, a staff candidate, a sparkline
      for (const t of ['The yard master sends you home: health worn, come back at 50', 'Too hurt for that: health worn, rest to 50 first', 'Needs Crossbow 30 (you have 2), or a bow',
        'Fighting worth 62 of 118: masters to learn from', 'Enzo Montessi — fit 70 · Master', 'They would not take you yet: your chance is under 2 in 100.']) check('phrase', VS.deNum(t));
      // (the verifier's own pips titles, round 6: a bond past its history, one short of it, a beloved at rank 3)
      for (const t of ['Friend, rank 1 of 5: Their regard for you will not fade below a floor. Next rank: shared history 16 (now 47), their opinion 30.',
        'Friend, rank 2 of 5: A gift. Next rank: shared history 26 (now 45), their opinion 40.', 'Beloved, rank 3 of 5: A gift. Next rank: shared history 38 (now 27), their opinion 50.']) {
        const el = document.createElement('div'); el.innerHTML = '<span class="cf-pips"></span>'; el.firstChild.setAttribute('title', t); document.body.appendChild(el); VS.sweep(el);
        check('pips title', el.firstChild.getAttribute('title').replace(/rank \d of 5/, '')); el.remove(); }
      // (verifier, round 7: the regard is weighed against the bar, not named by a band wider than it. A friend at 20 whose
      // next rank needs 30 is "friendly", yet not enough; one at 35 is enough)
      cfRegard = ['their opinion 30 (now 20).', 'their opinion 30 (now 35).', 'their opinion 50 (now 45).'].map(o => VS.deNum('Next rank: shared history 16 (now 47), ' + o));
      if (/already enough[^,]*$/.test(cfRegard[0]) || !/think better of you than they do now/.test(cfRegard[0])) bad.push('pips regard: ' + cfRegard[0]);
      if (!/their regard is already enough/.test(cfRegard[1])) bad.push('pips regard: ' + cfRegard[1]);
      if (/their regard is already enough/.test(cfRegard[2])) bad.push('pips regard: ' + cfRegard[2]);
      for (const x of cfRegard) check('pips regard', x);
      { const el = document.createElement('div'); el.innerHTML = '<span title="Stability since 1105: 46 to 61">~</span>'; document.body.appendChild(el); VS.sweep(el); check('sparkline title', el.firstChild.getAttribute('title').replace(/1105/, '')); el.remove(); }
      // infamy, under World > Diplomacy
      const rs = Object.values(A.S.realms).filter(x => x.alive);
      const keep = { coal: A.S.coalitions, inf: rs.slice(0, 3).map(x => x.infamy) };
      rs[0].infamy = 47; rs[1].infamy = 23; rs[2].infamy = 12; A.S.coalitions = { [rs[0].id]: [rs[1].id, rs[2].id] };
      UI.tab = 'world'; UI.worldView = 'dipl'; UI.render(); await tick();
      // (the view may sit in a closed fold: read its text nodes, one a line)
      const texts = []; { const w = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim()) texts.push(n.nodeValue.trim()); }
      const pol = texts.join('\n'), coal = pol.slice(pol.indexOf('Coalitions'), pol.indexOf('Restless lords'));
      // verifier: World > Map > the Infamy map mode drew 'Coalition bait (infamy 60+)' in its legend
      const mm0 = UI.mapMode; UI.worldView = 'map'; UI.mapMode = 'danger'; UI.render(); await tick();
      const lg = document.querySelector('#app .legend'), legend = lg ? lg.innerText : 'no legend 0';
      UI.mapMode = mm0;
      check('infamy map legend', legend);
      const legendWords = /so feared a coalition may march/.test(legend);
      UI.tab = 'life'; UI.worldView = null; UI.render();
      check('coalitions and most feared', coal);
      // verifier: the ruler's coalition letter named the infamy as a number
      check('coalition letter', VS.deNum('Aldmark has swallowed too much land (infamy 47). The neighbors are forming a league.'));
      const infamyWords = /feared: its neighbours band together/.test(coal) && /distrusted/.test(coal) && legendWords;
      A.S.coalitions = keep.coal; rs.slice(0, 3).forEach((x, i) => { x.infamy = keep.inf[i]; });
      pure = JSON.stringify(A.S.rng) === rng0 && T.hash(A.S) === h0;
      // the War Room: a scouted enemy division and one of your own
      A.startWar(pc.realm, A.neighbors(pc.realm)[0], null, 'conquest');
      rng0 = JSON.stringify(A.S.rng); h0 = T.hash(A.S);
      const R2 = A.cmdRole(pc), myR = UI.wrMyR(pc), divs = A.allDivs();
      const foe = divs.find(d => A.hostile(myR, d.r)), mine = divs.find(d => d.r === myR);
      const wi = UI.wrIntel; UI.wrIntel = () => true;
      let grid = '';
      try {
        for (const d of [foe, mine].filter(Boolean)) {
          const t = swept(UI.wrDivPanel([d.id], R2));
          grid += t;
          const g = t.slice(t.search(/SOFT ATK|Soft atk/i), t.search(/COMPOSITION|Composition/i));
          check('war room grid', g.replace(/\d+ km/g, ''));
          check('order of battle', t.split('\n').filter(l => /^(mo|xp|morale)\b|morale \d/.test(l)).join('\n'));
          check('organization', t.split('\n').filter((l, i, a) => a[i - 1] === 'Organization').join('\n'));
        }
      } finally { UI.wrIntel = wi; }
      const gridWords = /(far above|above|like|below|far below) (yours|your others|most)/.test(grid);
      pure = pure && JSON.stringify(A.S.rng) === rng0 && T.hash(A.S) === h0;
      // verifier, round 3: infamy reached a ruler as a number in more spellings than "(infamy N)": the Realm tab's bar
      // ("Infamy" with "47" in its own element) and its rule line ("At 40 ... above 60"), the coalition warning ("Keep
      // infamy below 60"), the infamy popover, the Life tab's advisor hint and its title ("Infamy 47: ..."),
      // pl_coalition_letter ("Your infamy is 47 — at 40 ..."), a war's cost ("infamy +6", "stability -5"), a realm's
      // card ("· infamy 61"), and the realm's other measures beside it. As a ruler with infamy 47: every text node and
      // title of each page, folded or open, and every popover the page offers, scanned for a bare number by these words.
      T.enter({ seed: 90210, race: 'human', realm: 'POL-02', status: 'royal', sex: 'M', startAge: 30 });
      const ru = A.pc(); A.makeRuler(ru, ru.realm, true); T.play(1);
      const rr = A.realm(ru.ruler), nbs = A.neighbors(rr.id);
      rr.infamy = 47; nbs.forEach((id, i) => { A.realm(id).infamy = i === 0 ? 61 : 23; }); A.S.coalitions = { [rr.id]: nbs.slice(0, 2) };
      // (verifier, round 4: the Realm tab's other three bars, Stability, Legitimacy and War weariness, kept their numbers)
      rr.stability = 29; rr.legit = 53; rr.exhaustion = 47;
      const RW = /infam|coalition|stabil|legitim|faction|discontent|loyalty|opinion|relations/i;
      // (the titles and, since round 4, the aria-labels: the People tab's opinion bars said "Opinion 79" to a screen reader)
      const nodes = root => { const a = []; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim()) a.push(n.nodeValue.trim()); for (const el of root.querySelectorAll('[title],[aria-label]')) for (const k of ['title', 'aria-label']) if (el.getAttribute(k)) a.push(el.getAttribute(k)); return a; };
      // (a count of houses or of heeded advice is a count)
      // (a popover's breakdown keeps its sums, "Legitimacy +0.8" a year, as j-numbers' README says of the tooltips'
      // sums: the measure's own figure in a label is still caught)
      const scanR = (where, lines) => { for (const l of lines) if (RW.test(l)) check(where, l.replace(/\b\d+ (?:houses?|of \d+)\b/g, '').replace(/ popover /.test(where) ? /[+−-]\d[\d,]*(?:\.\d+)?$/ : /$^/, '')); };
      const tipsOf = (where, root) => { const seen = new Set(); for (const el of root.querySelectorAll('[data-tt]')) { const k = el.getAttribute('data-tt'), v = el.getAttribute('data-v') || ''; if (seen.has(k + '|' + v) || !UI.TIPS[k]) continue; seen.add(k + '|' + v); let h = ''; try { h = UI.TIPS[k](v); } catch (e) {} if (typeof h === 'string' && h) scanR(where + ' popover ' + k, swept(h).split('\n')); } };
      // verifier, round 4: a value in an element of its own ("29" under "Stability") never matched RW as a text node, so it
      // was never checked. Every bar (its label with its value) and every element whose tooltip key is a realm measure
      // is read as one line now.
      const REALM_TT = new Set(['realmStab', 'realmLegit', 'realmWeary', 'infamy']);
      const scanEls = (where, root) => {
        for (const b of root.querySelectorAll('.barrow')) { const l = ((b.querySelector('.lbl') || {}).textContent || '').trim(), v = ((b.querySelector('.val') || {}).textContent || '').trim(); if (RW.test(l) || /weariness/i.test(l)) check(where + ' bar', `${l} ${v}`); }
        for (const el of root.querySelectorAll('[data-tt]')) if (REALM_TT.has(el.getAttribute('data-tt')) && !el.children.length && /\d/.test(el.textContent)) check(where + ' ' + el.getAttribute('data-tt'), `${el.getAttribute('data-tt')} ${el.textContent.trim()}`);
      };
      const shown = {};
      rng0 = JSON.stringify(A.S.rng); h0 = T.hash(A.S);
      // (round 4: the Goals and Path tabs too, whose Decide buttons carry "Still needed: ...; Legitimacy 70." as a title,
      // and the People tab, whose opinion bars carry "Opinion 79")
      for (const tab of ['life', 'realm', 'goals', 'path', 'people']) {
        UI.ov = null; UI.tab = tab; UI.render(); await tick();
        const app = document.getElementById('app'), t = nodes(app); shown[tab] = t.join('\n');
        scanR('ruler ' + tab, t); tipsOf('ruler ' + tab, app); scanEls('ruler ' + tab, app); checkAttrs('ruler ' + tab, document.body);
      }
      // (and every other tab's titles and aria-labels, as the verifier's probe drew them for a ruler)
      for (const tab of T.tabs()) { UI.ov = null; UI.tab = tab; UI.render(); await tick(); checkAttrs('ruler ' + tab, document.body); }
      UI.tab = 'realm'; UI.render(); await tick();
      const bars = [...document.querySelectorAll('#app .barrow')].map(b => b.innerText.replace(/\s+/g, ' ').trim()).join(' | ');
      const barWords = /Stability shaky/.test(bars) && /Legitimacy doubted/.test(bars) && /War weariness tiring/.test(bars) && /Infamy feared/.test(bars);
      const tipWeary = swept(UI.TIPS.realmWeary(rr.id)); scanR('war weariness popover', tipWeary.split('\n'));
      // 97-first-life-fixes' golden age step (a ruler's ambition, the Life tab and the log)
      const golden = VS.deNum('Bring a golden age: Stability 29 of 85 and 1,008,000 suns of 4,896,000 suns in the treasury.');
      check('golden age step', golden);
      // the peace table's line on the foe
      const peace = VS.deNum('Aldmark is tiring (war weariness 47). What they will accept depends on the war score.');
      check('peace table', peace);
      // a title as sweepTitles reads it (the element itself too)
      let ttl; { const el = document.createElement('button'); el.title = 'Still needed: Hold 25 provinces; A tributary realm; Legitimacy 70.'; document.body.appendChild(el); VS.sweep(el); ttl = el.title; el.remove(); }
      check('decide title', ttl);
      const tipInf = swept(UI.TIPS.infamy(rr.id)); scanR('infamy popover', tipInf.split('\n'));
      { const el = document.createElement('div'); el.innerHTML = UI.diplCard(rr, A.realm(nbs[0])); document.body.appendChild(el); VS.sweep(el); scanR('realm card', nodes(el)); shown.card = nodes(el).join('\n'); el.remove(); }
      UI.ov = { type: 'warDecl', id: nbs[0] }; UI.render(); await tick();
      { const m = document.getElementById('modal') || document.body; scanR('war cost', nodes(m)); shown.war = nodes(m).join('\n'); }
      UI.ov = null; UI.tab = 'world'; UI.worldView = 'dipl'; UI.render(); await tick(); scanR('ruler diplomacy', nodes(document.getElementById('app')));
      UI.worldView = 'map'; UI.mapMode = 'danger'; UI.render(); await tick(); scanR('ruler map', nodes(document.getElementById('app')));
      UI.mapMode = mm0; UI.tab = 'life'; UI.render();
      pure = pure && JSON.stringify(A.S.rng) === rng0 && T.hash(A.S) === h0;
      // the letter, as the page draws the event
      A.S.queue.unshift({ type: 'event', ev: 'pl_coalition_letter', ctx: {} });
      const hd = A.headReady(); UI.ov = null; UI.render(); await tick();
      const letter = hd && hd.ev === 'pl_coalition_letter' ? nodes(document.getElementById('modal') || document.body).join('\n') : 'no letter 0';
      scanR('coalition letter event', letter.split('\n'));
      // (P3 CI, order 54: the Life tab's "Infamy: feared" came from What now's "Mind your infamy", a suggestion handed to
      // the player, retired with fix 2; a ruler's infamy is shown in words where he governs, the Realm tab's bar (the first
      // check), its popover and the realm card. The Life tab is held to carrying no suggestion of it.)
      const rw = [/Infamy\s*\n?\s*feared/.test(shown.realm), !/Mind your infamy/.test(shown.life), /Infamy feared/.test(tipInf), /infamy: hated/.test(shown.card),
        /infamy up /.test(shown.war), /feared abroad/.test(letter), !/near collapse/.test(shown.war),
        // round 4: the three bars, the war weariness popover, the golden age step, the peace table, the Decide title
        barWords, /War weariness tiring/.test(tipWeary), /Stability shaky \(it must be rock steady\) and/.test(golden),
        peace === 'Aldmark is tiring. What they will accept depends on the war score.', /Legitimacy accepted\.$/.test(ttl)], rulerWords = rw.every(Boolean);
      return { bad: [...new Set(bad)], wordsShown, infamyWords, rulerWords, rw: rw.map(Number).join('') + ' bars: ' + bars.slice(0, 160), letter: letter.split('\n').filter(l => /infam|feared/.test(l)).join(' ').slice(0, 200), coal: coal.replace(/\n/g, " ").slice(0, 160), gridWords, foe: !!foe, log: log.length, logged, pure, attrsRead, skillAria, cfTip };
    });
    const ok = r.bad.length === 0 && r.wordsShown && r.infamyWords && r.rulerWords && r.gridWords && r.foe && r.log > 0 && r.pure && r.attrsRead > 100 && /^[^\d]+, (Rusty · )?[DCBAS] · Lv \d+/.test(r.skillAria) && /^[^\d]*rank 1 of 5: .*Next rank: [^\d]*$/.test(r.cfTip);
    return { ok, detail: `${r.bad.length ? r.bad.length + ' bare numbers, e.g. ' + r.bad.slice(0, 6).join(' | ') : 'no bare 0-100 number'}; needs in words ${r.wordsShown}; infamy in words ${r.infamyWords} ("${r.coal}"), for a ruler ${r.rulerWords} (${r.rw}: "${r.letter}"); War Room grid compared ${r.gridWords}; ${r.attrsRead} titles and aria-labels read (a skill row: "${r.skillAria}"; a confidant's pips: "${r.cfTip}"); ${r.log} training log lines, e.g. "${r.logged}"; no draw ${r.pure}` };
  },

  // playtest 2 (old 7, new 11, old 20, old 22): no bare 0-100 number beside a stat word on the pages a bot life visits.
  // Two lives (a commoner in a post, a noble captain) over 9 years: every tab, World's five views, the profile, the
  // proficiencies, the pages of family, the ruler and office holders, the War Room, and a duel. Three checks: a line of
  // text with a stat word and a bare number; an element whose tooltip key names a 0-100 measure (perf, rep, merit,
  // board, coMo, worth, fame, opinion, loyalty …) and still holds digits; a bar whose value is a bare number. Plus the
  // playtest's own lines, read through the same words. (35-moods' needs and the drill bars belong to other groups' fixes.)
  async v2sNoBareNumbers(pg) {
    const r = await pg.evaluate(async () => {
      const W = '(strength|speed|instincts?|stamina|wits|will|willpower|intelligence|renown|opinion(?: of you)?|command(?: skill)?|morale|performance|reputation|merit(?: in your post)?|blood|wind|health|happiness|looks|honou?r|piety|loyalty|discontent|infamy)';
      const LINE = new RegExp(`\\b${W}\\b[:\\s·—–-]{0,3}\\(?[+−-]?\\d{1,4}(?:\\.\\d)?(?:\\s*/\\s*\\d+)?\\b(?!\\s*(?:suns?|years?|days?|months?|men\\b|km|kg|cm|ms|m/s|hours?|conscripts|blows|AR\\b|of \\d|in \\d))`, 'i');
      // (CI 90: the exact-sum check is j-numbers' hearsay rule's other side, "a sum that passes between crowns" told to
      // one who is no party to it: it flagged a learned secret, "He owes 4,785 suns to a moneylender in" a town, a
      // count of suns (a real unit) owed by one man to another, which names no realm and is no 0-100 scale. The check
      // now reads, as the rule does, only a line that names a realm other than the player's own.)
      const SUM = /\b(?!\d0*(?:,000)+\b)\d{1,3}(?:,\d{3})+ suns (?:to|from)\b/;
      const realmIn = l => { const p = A.pc(), own = p && p.ruler; return Object.values(A.S.realms || {}).some(x => x && x.id !== own && [x.name, x.short].some(n => typeof n === 'string' && n.length >= 3 && new RegExp(`(?:^|[^A-Za-z\\u00C0-\\u024F])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z\\u00C0-\\u024F])`).test(l))); };
      const FOREIGN_SUM = { test: l => SUM.test(l) && realmIn(l) };
      const MORE = [/\b\d{1,3} damage\b/, /\bfighter \(\d/, /\+\d+(?:\.\d)?[,.] (?:[a-z]|all|about|nearly)/, /\bmore faster\b/, /(?:assault|attack|charge|defence|defense|march) about (?:a|two|three|half)[^.,]* (?:more|less)\b/, FOREIGN_SUM];
      const KEYS = new Set(['perf', 'rep', 'merit', 'coMo', 'coDivMo', 'worth', 'fame', 'opinion', 'rulerOp', 'loyalty', 'facDisc', 'feud']);
      const BOARD = /\|(merit|cmd|skill|rep)$/, NEEDS = /^(Rest|Company|Purpose|Comfort)$/;
      const found = [], tick = () => new Promise(res => setTimeout(res, 0));
      // (CI 143: a person's row on the People tab is "bond · age · post", and 99994-v2-family words a subordinate's bond
      // "Under your command": "Under your command · 54 · Soldier" is a man of 54, not a command of 54. Seed 38's world
      // gives the life a subordinate on a page the test reads since the market fix shifted the stream. The bond word is read
      // apart from the age that follows it.)
      // (the skills rebuild's switch: a skill's level, "C · Lv 3", is the one number a player reads, skills-v2 §8)
      const ROW = l => l.replace(/^under your command · \d{1,3} · /i, '').replace(/\b[DCBAS] ?· ?Lv \d{1,2}\b/g, '');
      const NOLV = t => t.replace(/\b[DCBAS] ?· ?Lv \d{1,2}\b/g, '');
      const scan = async where => {
        await tick();
        const root = document.querySelector('#modal') && document.querySelector('#modal').innerText.trim() ? document.querySelector('#modal') : document.querySelector('#tabbody');
        const roots = [root, document.querySelector('#profile')].filter(Boolean);
        for (const R of roots) {
          for (const line of R.innerText.split('\n')) if (/\d/.test(ROW(line)) && (LINE.test(ROW(line)) || MORE.some(x => x.test(ROW(line))))) found.push(`${where}: ${line.trim().slice(0, 90)}`);
          for (const el of R.querySelectorAll('[data-tt]')) {
            const k = el.getAttribute('data-tt'), v = el.getAttribute('data-v') || '';
            if (!(KEYS.has(k) || (k === 'board' && BOARD.test(v))) || el.children.length) continue;
            // a worth is said in conscripts, a real unit ("about 25 conscripts")
            if (/\d/.test(NOLV(el.textContent)) && !(k === 'worth' && /\bconscripts?$/.test(el.textContent.trim()))) found.push(`${where} [${k}]: ${el.textContent.trim().slice(0, 40)}`);
          }
          for (const el of R.querySelectorAll('.barrow > .val')) {
            const l = ((el.parentNode.querySelector('.lbl') || {}).textContent || '').trim();
            if (/^\s*[+−-]?\d{1,3}\s*$/.test(el.textContent) && !NEEDS.test(l)) found.push(`${where} [bar ${l.slice(0, 20)}]: ${el.textContent.trim()}`);
          }
        }
      };
      // the log: the story's own lines (a season's practice, merit, a battle's reckoning)
      const scanLog = where => { for (const line of (document.querySelector('#log') || { innerText: '' }).innerText.split('\n')) if (/\d/.test(NOLV(line)) && (LINE.test(NOLV(line)) || MORE.some(x => x.test(NOLV(line))))) found.push(`${where} log: ${line.trim().slice(0, 90)}`); };
      let pages = 0;
      for (const st of [{ seed: 38, startAge: 16 }, { seed: 41, startAge: 17, status: 'noble' }]) {
        T.enter(st);
        for (let y = 0; y < 9 && A.pc() && A.pc().alive; y++) {
          T.play(1);
          if (y % 3 !== 2) continue;
          const at = `${st.seed}/${A.S.year}`;
          for (const tab of T.tabs()) { UI.ov = null; UI.tab = tab; UI.render(); await scan(`${at} ${tab}`); pages++; if (tab === 'life') scanLog(at); }
          for (const v of ['dipl', 'realms', 'wars', 'news', 'history']) { UI.ov = null; UI.tab = 'world'; UI.worldView = v; UI.render(); await scan(`${at} world ${v}`); pages++; }
          UI.worldView = 'map';
          for (const ov of ['profile', 'profs']) { UI.A.ov(ov); UI.render(); await scan(`${at} ${ov}`); pages++; }
          const pc = A.pc(), ids = new Set([pc.father, pc.mother, pc.spouse].filter(Boolean)), realm = A.realm(pc.realm);
          if (realm && realm.ruler) ids.add(realm.ruler);
          for (const q of Object.values(A.S.people).filter(q => q.alive && q.id !== pc.id && q.realm === pc.realm && (q.office || q.job)).slice(0, 5)) ids.add(q.id);
          for (const id of ids) { UI.A.ov('person:' + id); UI.render(); await scan(`${at} person ${id}`); pages++; }
          UI.ov = { type: 'warroom' }; UI.render(); await scan(`${at} warroom`); pages++;
          UI.ov = null; UI.tab = 'life'; UI.render();
        }
      }
      // a duel, four rounds in
      A.newGame({ seed: 11, race: 'human', realm: 'POL-01', status: 'peasant', sex: 'M', startAge: 22 }); UI.screen = 'game'; UI.ov = null; A.S.queue = []; UI.set.cutins = false; UI.render();
      const pc = A.pc(), foe = A.makeFoe({ realm: pc.realm, tier: 2 }); foe.npcTemp = false; A.S.people[foe.id] = foe; A.S.queue = [];
      A.startDuel(pc, foe, { kind: 'duel', lethal: false, toYield: true }); UI.render(); await tick();
      for (let i = 0; i < 4; i++) { const b = document.querySelector('#modal .actbtns > button'); if (!b) break; b.click(); await tick(); }
      await scan('duel'); pages++;
      // the playtest's own lines, through the same words
      const V = A.V2S, w = t => V.deNum(V.dePct(t));
      const RS = Object.values(A.S.realms).filter(x => x && x.alive && x.short && x.id !== A.pc().ruler).map(x => x.short);
      const lines = ['This season you got better at Farming & herding +2.3. 100% of it from doing, the rest from practice.',
        'This season you got better at Riding & the lance +4.7, Command +2.6, Tactics & siegecraft +2.3 and 2 more. 80% of it from doing, the rest from practice.',
        'After the battle, the captains reckon it: your counterattack countered their frontal assault +20%, drill, kit and experience −12%.',
        // (the playtest's realms were Solenne, Gorath, Abara and Zanara; this world's own realms stand in for them)
        `${RS[0]} sends 881,788 suns to ${RS[1]} for its war: the siege, in 1110.`, `${RS[2]} owes ${RS[1]} 402,000 suns from a loan of 1104, and has paid none of it back.`,
        'You take a hit — 7 damage.', 'Your superiors notice the extra hours. (Merit +15)', 'For Commander: merit 379/600, command skill 28/35, months at your present rank 1/16.',
        'In a fight: Crushed knee that never bends right: worth 45 to 43 (speed -7, stamina -3).', 'Captain Godric of Highwold (Cunning, command 56)'].map(w);
      const traits = Object.keys(GD.ORDERS || {}).flatMap(k => A.orderTraits(k));
      for (const l of lines.concat(traits)) if (LINE.test(NOLV(l)) || MORE.some(x => x.test(NOLV(l))) || /%|\+\d/.test(l)) found.push('line: ' + l.slice(0, 90));
      // verifier: the captain rule ate the release's head count ("You command 4,500 men" -> "You command Untrained,500
      // men") and the hearsay rule hedged the player's own sums and sums already hedged ("about some 2,000 suns").
      // These lines must come through unchanged.
      const keep = [`You command 4,500 men of ${RS[0]} at Highwold.`, 'You command 300 men on the left.', 'Under your command 40 spears hold the ford.',
        "A knight's ransom runs about 2,000 suns.", `He asks a loan of you for ${RS[0]}'s war. All told, about 2,000 suns.`, 'You lent your cousin 1,250 suns.',
        'Pay the ransom (2,400 suns)', `${RS[0]} pays you 3,500 suns for the horses.`, 'House Varre owes Brother Anselm 3,400 suns.',
        "Its general's command 45 ÷ 12", 'The armies meet (300 vs 250).'];
      const kept = keep.map(l => [l, w(l)]).filter(([a, b]) => a !== b).map(([a, b]) => `${a} -> ${b}`);
      // the release's war games give both rolls, or neither: "(your tactics 47 vs 52)", lost "(47 vs 52)"
      const games = ['The war games go your way: your men outmaneuver the "enemy" (your tactics 61 vs 52). The high command takes note.',
        'The war games go badly: the umpires rule you "destroyed" (47 vs 52). Still, you learn.', 'Sir Hal · command 45 · tactics 30 · logistics 20'].map(w);
      for (const l of games) if (/\d/.test(NOLV(l))) found.push('line: ' + l.slice(0, 90));
      return { pages, found: [...new Set(found)], lines, kept, games, traits: traits.filter(t => /faster|Charge/.test(t)).slice(0, 2) };
    });
    // (the season's practice line is j-numbers.core.js's: i-numbers' training-log rule leaves a line that says "of it
    // from doing" to it, so on the one layout of both groups the line is again "(some). All of it came from doing.", and
    // the bar is wf-numbers' exact one again, not the looser one the swapped layout needed)
    const ok = r.pages > 60 && r.found.length === 0 && r.kept.length === 0 && /\(some\)\. All of it came from doing\.$/.test(r.lines[0]) && /some 900,000 suns/.test(r.lines[3]) && /some 400,000 suns/.test(r.lines[4]) && /— a cut\.$/.test(r.lines[5]) && /your tactics beat theirs/.test(r.games[0]);
    return { ok, detail: `${r.pages} pages: ${r.found.length ? r.found.length + ' bare numbers, e.g. ' + r.found.slice(0, 30).join(' | ') : 'no bare 0-100 number by a stat word'}; ${r.kept.length ? 'changed what it must not: ' + r.kept.join(' | ') + '; ' : ''}${r.lines.slice(0, 5).join(' | ')} | ${r.games.join(' | ')} | ${r.traits.join(' | ')}` };
  },

  // the odds badge on a check choice is words and a tipped balance
  async v2sBadge(pg) {
    const r = await pg.evaluate(async () => {
      A.newGame({ seed: 39, race: 'human', realm: 'POL-01', status: 'artisan', sex: 'M', startAge: 30 });
      const ev = Object.values(A.EV).find(e => !e.trigger && (e.choices || []).some(c => c.check) && typeof e.text === 'string' && !/\{/.test(e.text + e.title) && !('_mwOwnSetup' in e ? e._mwOwnSetup : e.setup));
      const q = { type: 'event', ev: ev.id, forced: true, ctx: {} };
      A.S.queue = [q];
      const html = String(UI.eventModal(q) || '');
      const box = document.createElement('div'); box.id = 'v2s-badge-test'; box.innerHTML = html; document.body.appendChild(box);
      await new Promise(res => setTimeout(res, 0));
      const b = [...box.querySelectorAll('button[data-a="evChoose"]')].map(x => x.innerText.replace(/\s+/g, ' ').trim());
      const svg = box.querySelectorAll('button[data-a="evChoose"] .v2-scale').length;
      box.remove(); A.S.queue = [];
      return { id: ev.id, b, svg, digits: /\d+\s?%/.test(html.replace(/<[^>]+>/g, ' ')) };
    });
    const words = /(a certainty|heavily in your favour|in your favour|evenly matched|against you|long odds|hopeless)/;
    const ok = r.svg >= 1 && r.b.some(t => words.test(t)) && !r.b.some(t => /\d\s?%/.test(t)) && !r.digits;
    return { ok, detail: `${r.id}: ${r.b.join(' | ')} (${r.svg} balance icon${r.svg === 1 ? '' : 's'}; digits in the HTML: ${r.digits})` };
  },

  // the conscripts agree with the release's worth for humans (the fit), a human's worth is unchanged, and the other races
  // carry the v2 difference of their bodies (a giant far above a man), in the duel engine's fighter as in A.fightWorth
  async v2sWorthFit(pg) {
    const r = await pg.evaluate(() => {
      T.enter({ seed: 77 });
      const xs = [], ys = [], same = [], shift = {};
      for (const p of Object.values(A.S.people)) {
        if (!p.alive || A.age(p) < 16) continue;
        const old = A.V2S.oldWorth(p), now = A.fightWorth(p);
        if (p.race === 'human') { xs.push(Math.log(A.V2S.v2Conscripts(p))); ys.push(old); same.push(now === old); }
        else (shift[p.race] = shift[p.race] || []).push(now - old);
      }
      const m = a => a.reduce((x, y) => x + y, 0) / a.length, mx = m(xs), my = m(ys);
      let c = 0, vx = 0, vy = 0; for (let i = 0; i < xs.length; i++) { c += (xs[i] - mx) * (ys[i] - my); vx += (xs[i] - mx) ** 2; vy += (ys[i] - my) ** 2; }
      const med = {}; for (const k in shift) { const a = shift[k].sort((x, y) => x - y); med[k] = a[a.length >> 1]; }
      return { n: xs.length, r: c / Math.sqrt(vx * vy), same: same.every(Boolean), med };
    });
    const ok = r.r > 0.75 && r.same && r.med.giant > 25 && r.med.halforc > 4 && r.med.dwarf > 0 && r.med.elf <= 1;
    return { ok, detail: `${r.n} humans: r = ${r.r.toFixed(3)} between ln v2 conscripts and the release's worth; a human's worth unchanged: ${r.same}; median shift by race ${Object.entries(r.med).map(([k, v]) => k + ' ' + (v > 0 ? '+' : '') + v).join(', ')}` };
  },

  // playtest round 1: whole phrases in words, 0-100 scales as bands, no tap target on a choice, v2's conscripts for a
  // master, a small child not rated, piety for the faithless said as a pull, the odds popover words only
  async v2sPlaytest1(pg) {
    const r = await pg.evaluate(async () => {
      const V = A.V2S, w = t => V.deNum(V.dePct(t));
      const phrases = [w('+30% pay and +30% from your own house of trade'), w('your stats lend 4 + 30% of their average'), w('Each point of skill above it is worth 1.6%.'),
        w('100% of it from doing, the rest from practice.'), w('Health 97 · Happiness 66'), w('Master fighter (95), a steady officer'), w('Blood 76 / Wind 100')];
      // a sword master: a body of ordinary make (at least half a muster untrained; a frail man of strength 20 is under one
      // muster even as a master, rightly) with a sword in his hand (a cudgel is not moved by the sword skill)
      let pc = null;
      // (the first body of the twenty worlds that is worth over a muster as a master: which one it is depends on the stream)
      let master = 0;
      for (let seed = 41; seed < 61; seed++) {
        T.enter({ seed, startAge: 30 }); pc = A.pc(); A.V2S.cache = new WeakMap();
        if (V.shownConscripts(pc) < 0.5) continue;
        for (const k of ['sword', 'melee']) pc.skills[k] = 80;
        pc.gear = Object.assign({}, pc.gear, { weapon: 'sword' });
        A.V2S.cache = new WeakMap();
        master = V.shownConscripts(pc);
        if (master > 1) break;
      }
      const chip = UI.SCENE && UI.SCENE.chipHtml ? UI.SCENE.chipHtml({ k: 'them', d: 36, label: "Merewyn's regard" }) : '';
      const bar = UI.barRow('Health', 97, 100);
      const e = Object.values(A.EV).find(e => !e.trigger && (e.choices || []).some(c => c.check && !c.check.fight) && typeof e.text === 'string' && !/\{/.test(e.text + e.title) && !('_mwOwnSetup' in e ? e._mwOwnSetup : e.setup));
      A.S.queue = [{ type: 'event', ev: e.id, forced: true, ctx: {} }]; UI.ov = null; UI.render(); await new Promise(res => setTimeout(res, 0));
      const taps = document.querySelectorAll('button[data-a="evChoose"] [data-tt-tap], button[data-a="evChoose"][data-tt-tap]').length;
      const v = A.eventView(A.S.queue[0]), vi = v.choices.findIndex(c => c.odds != null), pop = vi >= 0 ? UI.TIPS.odds(vi) : '';
      A.S.queue = []; UI.render();
      T.enter({ seed: 42, startAge: 1 });
      const baby = V.statWord(A.pc(), 'spd', 6), faithless = !V.hasFaith(A.pc()), piety = V.dePiety('▲▲ much more piety');
      return { phrases, master, chip, bar, taps, pop, popWords: !/\d/.test(pop.replace(/<[^>]+>/g, '')), baby, faithless, piety };
    });
    const p = r.phrases;
    const ok = p[0] === 'about a third more pay and about a third more from your own house of trade' && p[1] === 'your stats lend 4 and about a third of their average' &&
      /worth a little/.test(p[2]) && p[3] === 'all of it from doing.' && p[4] === 'Health hale · Happiness content' && p[5] === 'Master fighter, a steady officer' && p[6] === 'Blood bloodied / Wind fresh' &&
      r.master > 1 && r.master < 40 && /a great deal more/.test(r.chip) && !/\+36/.test(r.chip) && />hale</.test(r.bar) && r.taps === 0 && r.popWords &&
      r.baby === 'too young to tell' && (!r.faithless || r.piety === '▲▲ a strong pull toward the faith');
    return { ok, detail: `${p.join(' | ')}; a sword master ${r.master.toFixed(1)} conscripts; chip ${r.chip.replace(/<[^>]+>/g, '')}; tap targets on choices ${r.taps}; popover words only ${r.popWords}; a 1-year-old's speed "${r.baby}"; piety for the faithless "${r.piety}"` };
  },

  // playtest 2, new 1 and 2: what a failed check costs, read as the engine will play it. A.punish for treason, a queued
  // gallows and a hurt that would kill this person now are deadly losses: the roll's stakes rise for them (will can
  // carry a lost check), and VS.lossOf says what they are. The reading draws nothing and writes nothing.
  async v2sLossStakes(pg) {
    const r = await pg.evaluate(() => {
      const VS = A.V2S, out = {};
      T.enter({ seed: 9751, race: 'human', realm: 'POL-01', status: 'peasant', sex: 'M', startAge: 20 });
      const pc = A.pc(), hp0 = pc.health, rng0 = A.rngState, h0 = T.hash(A.S);
      // (watch: a blow on the night watch as written, 12 health and no wound, so only the health it takes can raise the stakes)
      const plot = A.EV.ct_plot_invite.choices[0], watch = { check: { s: 'melee', d: 40 }, lose: { fx: { health: -12, cause: 'a blow' } } }, ask = { check: { s: 'persuasion', d: 45 }, lose: { fx: { happy: -2 } } };
      out.plot = VS.stakesOf(plot.check, plot, pc);
      out.plotWords = VS.lossWords(VS.lossOf(plot.lose.fx, pc), pc);
      pc.health = 90; out.hale = VS.stakesOf(watch.check, watch, pc);
      pc.health = 5; out.low = VS.stakesOf(watch.check, watch, pc); out.lowWords = VS.lossWords(VS.lossOf(watch.lose.fx, pc), pc);
      pc.health = 90;
      out.ask = VS.stakesOf(ask.check, ask, pc);
      out.gallows = VS.lossWords(VS.lossOf({ event: 'gallows' }, pc), pc);
      out.desert = VS.lawFor(pc, 'desertion').w;
      pc.health = hp0;
      out.pure = A.rngState === rng0 && T.hash(A.S) === h0;
      return out;
    });
    const ok = r.plot === 0.8 && /treason trial: the gallows or a deep cell/.test(r.plotWords.join(', ')) && r.hale === 0.5 && r.low === 0.8 &&
      /could kill you/.test(r.lowWords.join(', ')) && r.ask === 0.5 && r.gallows.includes('the gallows') && /gallows|fingers/.test(r.desert) && r.pure;
    return { ok, detail: `Join the plot: stakes ${r.plot}, "${r.plotWords.join(', ')}"; a blow of 12: stakes ${r.hale} hale, ${r.low} near death, "${r.lowWords.join(', ')}"; a talk that costs spirits ${r.ask}; a queued gallows "${r.gallows.join(', ')}"; desertion in Aldmark "${r.desert}"; no draw ${r.pure}` };
  },

  // playtest 2 (new 8, old 13, old 17): the body by age. A child is measured against others of its age, an infant is not
  // measured at all, an untrained youth lifts what a youth lifts, and no row contradicts the one beside it.
  async v2sPlaytest2Body(pg) {
    const r = await pg.evaluate(() => {
      const V = A.V2S, txt = h => h.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' ');
      const out = { rows: [], bad: [], kgs: { 10: [], 13: [], 17: [] } };
      const BAD = [/grown m[ae]n/, /ordinary man/, /fells any man/, /toddler/, /as fast as a child/];
      // (H-082: the human boy's lifts are read at 10, 13 and 17. Story mode spares most children, not all: a boy who dies
      // before 17 is followed by the next seed's, up to four; the sheet's words are read for every year any of them lived)
      for (const [seed, race] of [[32, 'human'], [33, 'human'], [34, 'human'], [35, 'human'], [36, 'human'], [37, 'human'], [42, 'halforc']]) {
        T.enter({ seed, race, sex: 'M', startAge: 0 });
        A.S.settings.diff = 'story';   // growth, not the child's luck (CI 107: seed 32's boy died at six in a re-rolled world)
        const pc = A.pc();
        for (let y = 0; y < 26 && pc.alive; y++) {
          const a = A.age(pc), t = txt(V.sheetHtml(pc)), adult = a >= (GD.RACES[pc.race].grown || 20);
          if ([1, 6, 10, 13, 17, 25].includes(a)) out.rows.push(`${race} ${a}: ${t.slice(0, 150)}`);
          if (a < V.MEASURE_AGE && (!/too young to measure/.test(t) || /lifts|muster/i.test(t))) out.bad.push(`${race} ${a}: measured as a babe: ${t.slice(0, 120)}`);
          if (a < 6 && /A conscript:/.test(t)) out.bad.push(`${race} ${a}: the muster legend with no fight row`);
          if (!adult) for (const re of BAD) if (re.test(t)) out.bad.push(`${race} ${a}: "${re.source}" in ${t.slice(0, 200)}`);
          if (a >= 6 && !adult && !/your age/.test(t)) out.bad.push(`${race} ${a}: no comparison with others of the same age`);
          // a lift that names a person ("about a grown man") read as a strength comparison
          if (/lifts \d+ kg about a (grown )?man/.test(t)) out.bad.push(`${race} ${a}: ${t.slice(0, 120)}`);
          // the mind word and its rarity agree
          for (const w of ['Wavering', 'Faint-hearted', 'Quick', 'Dull', 'Slow', 'Determined']) if (new RegExp(w + ' like most').test(t)) out.bad.push(`${race} ${a}: "${w} like most"`);
          // the growth curve, read with the hurts set aside for the reading (CI 139: seed 32's boy in the world after S1
          // took a bad back at 12 and lifted 27, 27 and 49; his raw strength still rose 8, 12, 17). A wound's own cost is
          // body.js's woundFactor and A.stat's, tested where they live; this row asks only that a boy grows.
          if (race === 'human' && (a === 10 || a === 13 || a === 17)) { const w0 = pc.wounds; pc.wounds = []; out.kgs[a].push(Math.round(V.stats(pc).lift)); pc.wounds = w0; }
          T.play(1);
        }
      }
      // the fight row's words and rank read the same bands
      for (let lv = 0.5; lv < 3.5; lv += 0.05) { const w = V.conscriptWords(lv), k = V.conscriptRank(lv); if (/one and a half|about [23] conscripts/.test(w) && /a conscript's worth/.test(k)) out.bad.push(`${w}: ${k}`); }
      const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };
      out.kg10 = med(out.kgs[10]); out.kg13 = med(out.kgs[13]); out.kg17 = med(out.kgs[17]);
      return out;
    });
    // H-193: one boy's build is luck (seeds 32-37 lift 42-82, 70-123 and 113-206 kg at 10, 13 and 17; seed 32 alone read 82, 113, 173
    // once the 34 realms moved the world), so the bars read the MEDIAN of the boys who lived (here 61, 87, 135), the bars unchanged
    // an untrained human boy: 10 about 30-60 kg, 13 about 45-100, 17 about 80-170 (playtest 2 saw 92, 144 and 250 kg)
    const kgOk = r.kg10 < 65 && r.kg13 < 105 && r.kg17 < 180 && r.kg10 < r.kg13 && r.kg13 < r.kg17;
    const ok = !r.bad.length && kgOk;
    return { ok, detail: `${r.bad.length} contradictions${r.bad.length ? ' (' + r.bad.slice(0, 5).join(' | ') + ')' : ''}; human median lifts ${r.kg10}, ${r.kg13}, ${r.kg17} kg at 10, 13, 17 (${r.kgs[17].length} boys to 17); ${r.rows.join(' || ').slice(0, 1400)}` };
  },

  // playtest 2 (new 14, the stats part): on a 420 px phone the vitals' band words are whole ("middling", "known to the
  // neighbours"), not "middlin", "know / neighb" in the 36 px number column; the label keeps its icon and tooltip
  async v2sPhoneBands(pg, errs, { browser, file }) {
    const { pathToFileURL } = await import('node:url');
    const ctx = await browser.newContext({ viewport: { width: 420, height: 900 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300)));
    let r;
    try {
      await p.goto(pathToFileURL(file).href);
      await p.waitForFunction(() => window.ARDAN_CONTENT_READY === true, null, { timeout: 120000 });
      r = await p.evaluate(async () => {
        A.newGame({ seed: 77, race: 'human', realm: 'POL-01', status: 'peasant', sex: 'M', startAge: 22 }); UI.screen = 'game'; UI.ov = null; A.S.queue = []; UI.set.cutins = false; UI.set.hints = false;
        UI.tab = 'you'; UI.render();
        await new Promise(res => setTimeout(res, 100));
        const rows = [...document.querySelectorAll('.barrow')].filter(x => x.querySelector('.lbl [data-tt="health"],.lbl [data-tt="happy"],.lbl [data-tt="looks"],.lbl [data-tt="fame"],.lbl [data-tt="honor"]') && x.offsetParent);
        return { phone: !!document.querySelector('#game.phone'), rows: rows.map(x => {
          const v = x.querySelector('.val'), rb = x.getBoundingClientRect(), vb = v.getBoundingClientRect();
          return { word: v.textContent.trim(), clipped: v.scrollWidth > v.clientWidth + 1 || vb.right > rb.right + 1, lines: Math.round(vb.height / parseFloat(getComputedStyle(v).lineHeight || 20)) || 1, icon: !!x.querySelector('.lbl .ico-l') };
        }) };
      });
    } finally { await ctx.close(); }
    const ok = r.phone && r.rows.length >= 4 && r.rows.every(x => !x.clipped && !/\d/.test(x.word) && x.icon);
    return { ok, detail: `${r.phone ? 'phone' : 'not the phone layout'}: ${r.rows.map(x => `${x.word}${x.clipped ? ' (cut off)' : ''}${x.icon ? '' : ' (no icon)'}`).join(', ')}` };
  },
  // playtest 2 (old 17) without a new scale: the tier chip says v2's conscripts alone (the tier name was the release's worth,
  // which ranks people a little differently: "Elite · about one and a half conscripts"), the short chip the tier alone, and
  // the conscripts stay on v2's scale (V2_SPEC row 12: an order knight 15-25 conscripts, and only a Master with breakthroughs
  // stands level with a giant's 20; playtest 1, complaint 8, set orders at 18.8-23.6 a member). A verifier measured a
  // curve on the worth at 19.9 conscripts for a plain Elite and 30.4 for a Master: kept from coming back.
  async v2sConscriptScale(pg) {
    const r = await pg.evaluate(() => {
      const V = A.V2S, txt = h => h.replace(/<[^>]+>/g, '').trim(), tiers = GD.TIERS.map(t => t.n);
      A.newGame({ seed: 4701, race: 'human', realm: 'POL-01', status: 'peasant', sex: 'M', startAge: 24 });
      const human = Object.keys(A.S.realms).filter(id => A.makeFoe({ realm: id, tier: 2 }).race === 'human');
      const med = {}, bad = [];
      for (const tier of [2, 4, 5, 6]) {
        const lv = [];
        for (let i = 0; lv.length < 30 && i < 120; i++) {
          const p = A.makeFoe({ realm: human[i % human.length], tier });
          if (p.race !== 'human') continue;
          const s = V.shownConscripts(p);
          if (Math.abs(s - V.v2Conscripts(p)) > 1e-9) bad.push(`shown ${s} is not v2's ${V.v2Conscripts(p)}`);
          lv.push(s);
        }
        lv.sort((a, b) => a - b); med[tier] = +lv[lv.length >> 1].toFixed(1);
      }
      const chips = [];
      for (const p of Object.values(A.S.people).filter(p => p.alive && p.st && A.age(p) >= 16).slice(0, 40)) {
        const full = UI.tierChip(p), short = UI.tierChip(p, true), t = txt(full), ts = txt(short), lw = V.conscriptWords(V.shownConscripts(p));
        if (t !== lw) bad.push(`chip "${t}" is not "${lw}"`);
        // a count of conscripts is a real unit; the worth (0-100) is not said, in the text or the label
        const al = h => (h.match(/aria-label="([^"]*)"/) || [])[1] || '';
        if (tiers.some(n => t.includes(n) || al(full).includes(n)) || /worth \d/.test(al(full))) bad.push(`chip "${t}" (${al(full)})`);
        if (!tiers.includes(ts) || /\d|lev/.test(al(short))) bad.push(`short chip "${ts}" (${al(short)})`);
        if (chips.length < 4) chips.push(t);
      }
      return { med, bad, chips };
    });
    // the release's tiers on v2's scale: an Elite a few knights' worth, a Master below an order member, a tier-6 at most
    // about a giant
    const ok = !r.bad.length && r.med[2] < 3 && r.med[4] < 10 && r.med[5] < 16 && r.med[6] < 25 && r.med[2] < r.med[4] && r.med[4] < r.med[5];
    return { ok, detail: `median conscripts of 30 humans by tier ${JSON.stringify(r.med)}; chips ${JSON.stringify(r.chips)}; ${r.bad.length} problems ${r.bad.slice(0, 4).join(' | ')}` };
  },
};
