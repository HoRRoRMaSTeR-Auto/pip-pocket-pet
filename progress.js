/* progress.js – Langzeit-Motivation: Spieltage, Freischalt-Plan, Tagesaufgaben, Erfolge, Sammelalbum.

   Das Wichtigste: Neue Sachen werden nach SPIELTAGEN freigeschaltet (Tage, an denen die App geöffnet wurde), nicht nach Sternen.
   Sterne kann man deshalb nicht "durchspielen": Bis alles frei ist, dauert es ca. 55 Tage.
   Wer einen Tag auslässt, verliert nichts, es dauert nur länger. Die Serie (Tage in Folge) bringt Extra-Belohnungen.

   Schalter zum Anpassen: UNLOCK (ab welchem Spieltag etwas im Laden ist), LEVEL_DAY, GAME_DAY, STAGE_DAY, EXP_CAP, GAME_STAR_CAP, PRICE_MULT. */

const PRICE_MULT = 3;      // alle Preise (Möbel, Wände, Böden, Kleinkram) mit dem Faktor multiplizieren
const EXP_CAP = 30;        // höchstens so viele Wachstumspunkte pro Tag
const GAME_STAR_CAP = 6;   // so viele Spiele pro Tag bringen volle Sterne, danach nur noch 1 ⭐
const LEVEL_DAY = [1, 3, 7];                       // Spieltag, ab dem Leicht / Mittel / Schwer spielbar ist
const GAME_DAY = { memory: 1, bugs: 1, math: 1, echo: 4 };
/* ---------- Einsteigerpfad: Oberfläche und Spiele erscheinen nach und nach ----------
   Bei einem neuen Spiel ist am Anfang nur das Nötigste zu sehen. Jeden Spieltag kommt etwas dazu.
   Schalter: state.v4.guide ('on' | 'off', im Tab Setup). Alte Spielstände starten mit 'off' (alles sichtbar).
   Zum Anpassen: UI_DAY (Knöpfe, Karten, Tabs), GUIDE_GAME_DAY (Spiele), GUIDE_LEVEL_DAY (Stufen). */
const UI_DAY = { feed: 1, pet: 1, clean: 1, sleep: 1, play: 2, hug: 2, today: 2, gift: 3, games: 3, about: 3, room: 4, goals: 6, shop: 7, team: 8, battery: 2, fun: 5 };
const UI_NAME = { play: '⚽ Toben', hug: '🤗 Umarmen', today: '🎯 Tagesaufgaben', gift: '🎁 Geschenk', games: '🎮 Minispiele', about: '✨ Über Pip und Wachstum', room: '🏠 Zimmer gestalten', goals: '🏆 Ziele und Erfolge', shop: '🏪 Laden (Sterne ausgeben, Glücksrad, Boxen)', team: '👥 Team', battery: '🔋 Akku-Anzeige', fun: '😂 Spaßecke (Witze, Rätsel, Zungenbrecher)' };
const GUIDE_GAME_DAY = { memory: 3, bugs: 5, math: 7, echo: 9 };
const GUIDE_LEVEL_DAY = [1, 8, 12];
const guideOn = () => !!(state.v4 && state.v4.guide !== 'off');
const uiOn = f => !guideOn() || dayNo() >= (UI_DAY[f] || 1);
const gameDayOf = k => (guideOn() ? GUIDE_GAME_DAY : GAME_DAY)[k] || 1;
const levelDayOf = i => (guideOn() ? GUIDE_LEVEL_DAY : LEVEL_DAY)[i];
function guideNames(day) {
  const out = [];
  Object.keys(UI_DAY).forEach(f => { if (UI_DAY[f] === day && day > 1 && (f !== 'battery' || BAT.ok)) out.push(UI_NAME[f]) });
  Object.keys(GUIDE_GAME_DAY).forEach(g => { if (GUIDE_GAME_DAY[g] === day) out.push('🎲 Spiel: ' + GAMES[g].name) });
  GUIDE_LEVEL_DAY.forEach((d, i) => { if (d === day && i > 0) out.push('🎚 Spielstufe ' + LEVELS[i].n) });
  return out;
}
const STAGE_DAY = [1, 4, 9, 18, 35];               // frühester Spieltag je Wachstumsstufe
const STAGE_AT = [0, 70, 210, 450, 850];           // Wachstumspunkte je Stufe

/* Ab welchem Spieltag gibt es etwas im Laden? (Kostenloses ist immer ab Tag 1 da.) */
const UNLOCK = {
  f_stool: 1, f_cactus: 1, f_blocks: 1, balloon: 2,
  f_plant: 2, f_pic_hills: 2, f_rug_rect: 2,
  w_stripe: 3, f_drum: 3, f_bed_pillow: 3,
  f_pic_heart: 4, f_beanbag: 4, f_lamp_table: 4, mushroom: 4,
  fl_carpet: 5, f_armchair: 5, f_night: 5,
  f_table: 6, f_mirror: 6, ball: 6,
  w_dots: 7, f_teddy: 7, f_rug_flower: 7,
  f_chest: 8, f_pic_cat: 8, cactus: 8,
  fl_pink: 9, f_poster: 9,
  f_win_round: 10, f_rug_star: 10, books: 10,
  w_clouds: 11, f_clock: 11,
  f_lamp_floor: 12, f_globe: 12,
  lamp: 13,
  f_bed_wood: 14,
  f_shelf: 15, fl_checker: 15,
  f_dresser: 16, picture: 16,
  w_brick: 17, f_wshelf: 17,
  f_desk: 18, f_rug_cloud: 18,
  f_bunting: 19, fl_stone: 19,
  f_horse: 20, w_forest: 20,
  music: 21,
  f_win_arch: 22, f_pendant: 22,
  f_sofa: 24, fl_grass: 24,
  f_decal: 26, w_ocean: 26,
  teddy: 27,
  f_bed_hammock: 28, f_string: 28,
  f_palm: 30, w_stars: 30,
  f_lava: 33, fl_cloud: 33,
  fish: 34,
  f_mobile: 36, f_bed_tent: 36,
  f_aquarium: 40, w_space: 40,
  telescope: 42,
  f_fire: 45,
  f_proj: 50,
  f_bed_star: 55
};

/* Zusätzliche Fundstücke fürs Sammelalbum. fd = frühester Spieltag, an dem Pip sie finden kann. Nur Emojis bis Unicode 8. */
const EXTRA_FINDS = {
  sunflower: { e: '🌻', n: 'Sonnenblume', find: 1, fd: 3 },
  blossom: { e: '🌸', n: 'Kirschblüte', find: 1, fd: 5 },
  maple: { e: '🍁', n: 'Ahornblatt', find: 1, fd: 7 },
  ladybug: { e: '🐞', n: 'Marienkäfer', find: 1, fd: 9 },
  lolli: { e: '🍭', n: 'Lolli', find: 1, fd: 11 },
  bell: { e: '🔔', n: 'Glöckchen', find: 1, fd: 14 },
  snowflake: { e: '❄️', n: 'Schneeflocke', find: 1, fd: 17 },
  rainbow: { e: '🌈', n: 'Regenbogen', find: 1, fd: 20 },
  tree: { e: '🎄', n: 'Tannenbaum', find: 1, fd: 23 },
  hat: { e: '🎩', n: 'Zylinder', find: 1, fd: 27 },
  key: { e: '🔑', n: 'Schlüssel', find: 1, fd: 31 },
  anchor: { e: '⚓', n: 'Anker', find: 1, fd: 35 },
  butterfly: { e: '🦋', n: 'Schmetterling', find: 1, fd: 40 },
  crystal: { e: '🔮', n: 'Kristallkugel', find: 1, fd: 46 }
};

/* Preise der Möbel, Wände und Böden einmalig anheben (Ausdauer statt Schnellkauf) */
(function () { [FURN, WALLS, FLOORS].forEach(T => Object.keys(T).forEach(k => { if (T[k].price) T[k].price = Math.round(T[k].price * PRICE_MULT) })) })();

/* ---------- Spieltage ---------- */
function dayNo() { return (state.v4 && state.v4.days) || 1 }
function unlockDay(k) { const d = catalogDef(k); if (d && d.xm) return 1; return (d && d.price === 0 && !d.trophy) ? 1 : (UNLOCK[k] || 1) }
function isUnlocked(k) { const d = catalogDef(k); if (!d) return false; if (d.trophy) return state.owned.indexOf(k) >= 0; if (d.xm) return isOwned(k) || (xmas() && xmasReached(k)); return isOwned(k) || dayNo() >= unlockDay(k) }
const levelOpen = (i, key) => isXmGame(key) ? xmasLevelOpen(i, key) : dayNo() >= levelDayOf(i);
const gameOpen = k => isXmGame(k) ? (xmas() && xmasGameOpen(k) && uiOn('games')) : (uiOn('games') && dayNo() >= gameDayOf(k));
function parseDay(k) { const p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]) }
function addStars(n) { state.stars += n; state.v4.earned += n }
/* Wachstumspunkte, aber höchstens EXP_CAP pro Tag, damit Pip nicht an einem Tag groß gespielt werden kann */
function addExp(n) {
  const v = state.v4, k = dayKey(); if (!v.expd || v.expd.key !== k) v.expd = { key: k, n: 0 };
  const g = Math.max(0, Math.min(n, EXP_CAP - v.expd.n)); v.expd.n += g; state.exp += g; return g;
}
function unlockNames(day) {
  const out = [];
  Object.keys(UNLOCK).forEach(k => { if (UNLOCK[k] === day) { const d = catalogDef(k); if (d) out.push(d.name) } });
  LEVEL_DAY.forEach((x, i) => { if (x === day && i > 0) out.push('Spielstufe ' + LEVELS[i].n) });
  Object.keys(GAME_DAY).forEach(g => { if (GAME_DAY[g] === day && day > 1) out.push('Spiel ' + GAMES[g].name) });
  return out;
}
/* Gibt die nächsten Freischaltungen zurück: [{day, names}] */
function nextUnlocks(n) {
  const res = [];
  for (let d = dayNo() + 1; d <= 100 && res.length < n; d++) { const nm = unlockNames(d); if (nm.length) res.push({ day: d, names: nm }) }
  return res;
}
function dayTick() {
  const v = state.v4, k = dayKey(); if (v.lastDay === k) return;
  if (v.lastDay) {
    const a = parseDay(v.lastDay), b = parseDay(k);
    if (b < a) return; // Uhr zurückgestellt: nicht zählen
    const nx = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 1);
    if (nx.getTime() === b.getTime()) v.streak++;
    else {
      const missed = Math.round((b - a) / 86400000) - 1;
      if (v.streak > 1 && missed >= 1 && missed <= 2 && shopShieldUse(missed)) { v.streak++; v.cnt.shield = (v.cnt.shield || 0) + 1; log('🛡 Der Serien-Schutz hat eure Serie gerettet!'); setTimeout(() => toast('🛡 Serien-Schutz benutzt: Eure Serie ist gerettet!'), 1800) }
      else v.streak = 1;
    }
    v.days++;
  } else v.streak = Math.max(1, v.streak);
  v.lastDay = k; v.bestStreak = Math.max(v.bestStreak, v.streak);
  newQuests();
  if (v.days > 1) {
    const nm = unlockNames(v.days);
    if (nm.length) { log('Spieltag ' + v.days + ': Neu im Laden: ' + nm.join(', ')); toast('🔓 Tag ' + v.days + ': neu ' + nm.slice(0, 3).join(', ') + (nm.length > 3 ? ' …' : '')) }
    else toast('📅 Spieltag ' + v.days + '. Schön, dass ihr da seid!');
  }
  checkProgress();
}

/* ---------- Tagesaufgaben ---------- */
const QUEST = {
  feed: { t: 'Füttere Pip', n: 1, get: p => p.feed || 0 },
  clean: { t: 'Wasche Pip', n: 1, get: p => p.clean || 0 },
  pet: { t: 'Streichle Pip 3 Mal', n: 3, get: p => p.pet || 0 },
  hug: { t: 'Umarme Pip 2 Mal', n: 2, get: p => p.hug || 0 },
  play: { t: 'Tobt mit Pip', n: 1, get: p => p.play || 0 },
  game: { t: 'Spielt ein Minispiel', n: 1, get: p => p.game || 0 },
  game3: { t: 'Spielt 3 Minispiele', n: 3, get: p => p.game || 0 },
  star4: { t: 'Holt in einem Spiel 4 ⭐', n: 1, get: p => p.star4 || 0 },
  cookie: { t: 'Verziert Plätzchen (Minispiel)', n: 1, get: p => p.g_cookie || 0 },
  gift: { t: 'Überrascht Pip mit einem Geschenk', n: 1, get: p => p.gift || 0 },
  sleep: { t: 'Bringt Pip ins Bett', n: 1, get: p => p.sleep || 0 },
  edit: { t: 'Verändert etwas im Zimmer', n: 1, get: p => p.edit || 0 },
  both: { t: 'Beide Kinder helfen Pip', n: 1, get: () => (state.day.key === dayKey() && state.day.did[0] && state.day.did[1]) ? 1 : 0 }
};
const QGROUPS = [['feed', 'clean', 'pet', 'play', 'hug'], ['game', 'game3', 'star4'], ['both', 'edit', 'gift', 'sleep']];
function newQuests() {
  const k = dayKey(); let h = 7; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 100003;
  const groups = QGROUPS.map((g, i) => (i === 1 && xmas()) ? ['cookie', 'game', 'cookie', 'star4'] : g);
  const QOK = { feed: 'feed', clean: 'clean', pet: 'pet', hug: 'hug', play: 'play', sleep: 'sleep', gift: 'gift', edit: 'room' };
  const okq = id => id === 'cookie' ? gameOpen('cookie') : id === 'star4' ? (uiOn('games') && levelOpen(1)) : (id === 'game' || id === 'game3') ? uiOn('games') : id === 'both' ? true : uiOn(QOK[id]);
  const fb = ['pet', 'clean', 'sleep', 'feed'];
  const ids = [];
  groups.forEach((g, i) => { const l = g.filter(okq).filter(x => ids.indexOf(x) < 0); ids.push(l.length ? l[Math.floor(h / (i * 7 + 1)) % l.length] : (fb.filter(x => ids.indexOf(x) < 0 && okq(x))[0] || 'feed')) });
  state.v4.q = { key: k, ids: ids, done: [false, false, false], prog: {}, bonus: false };
}
function track(ev, n) {
  const v = state.v4; if (!state.hatched) return;
  v.cnt[ev] = (v.cnt[ev] || 0) + (n || 1);
  if (!v.q || v.q.key !== dayKey()) newQuests();
  v.q.prog[ev] = (v.q.prog[ev] || 0) + (n || 1);
  checkProgress();
}

/* ---------- Erfolge ---------- */
const cnt = k => () => (state.v4.cnt[k] || 0);
const ACH = [], FAMS = [];
function tier(fam, icon, name, desc, stat, goals, rewards, trophies) {
  FAMS.push(fam);
  goals.forEach((g, i) => ACH.push({ id: fam + g, fam, icon, name: name + ' ' + ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i], desc: desc.replace('#', g), stat, goal: g, reward: Math.max(2, Math.round(rewards[i] * 0.5)), trophy: (trophies || {})[i] }));
}
const ownedRoom = () => state.owned.filter(k => (FURN[k] && !FURN[k].trophy) || WALLS[k] || FLOORS[k]).length;
const albumCount = () => Object.keys(ITEMS).filter(k => ITEMS[k].find && !ITEMS[k].xm && state.owned.indexOf(k) >= 0).length;
const albumTotal = () => Object.keys(ITEMS).filter(k => ITEMS[k].find && !ITEMS[k].xm).length;
const xmasCount = () => Object.keys(ITEMS).filter(k => ITEMS[k].xm && state.owned.indexOf(k) >= 0).length;
const xmasTotal = () => Object.keys(ITEMS).filter(k => ITEMS[k].xm).length;
tier('days', '📅', 'Treue Freunde', 'Spieltag # erreichen', () => dayNo(), [3, 7, 14, 21, 30, 45, 60, 100], [5, 12, 25, 30, 40, 50, 60, 100], { 6: 'f_trophy', 7: 'f_crownrug' });
tier('streak', '🔥', 'Serie', '# Tage in Folge spielen', () => state.v4.bestStreak, [3, 7, 14, 30], [5, 12, 25, 50]);
tier('feed', '🍎', 'Feinschmecker', 'Pip # Mal füttern', cnt('feed'), [10, 50, 150, 400], [3, 8, 18, 40]);
tier('play', '⚽', 'Tobemeister', '# Mal mit Pip toben', cnt('play'), [10, 40, 120, 300], [3, 8, 18, 40]);
tier('pet', '✋', 'Streichelprofi', 'Pip # Mal streicheln', cnt('pet'), [25, 100, 300], [3, 8, 20]);
tier('hug', '🤗', 'Kuschelbär', 'Pip # Mal umarmen', cnt('hug'), [15, 60, 200], [3, 8, 20]);
tier('clean', '🛁', 'Saubermann', 'Pip # Mal waschen', cnt('clean'), [10, 40, 120], [3, 8, 18]);
tier('gift', '🎁', 'Geschenke-Fan', '# Mal ein Geschenk öffnen', cnt('gift'), [10, 40], [4, 12]);
tier('sleep', '🌙', 'Gute Nacht', 'Pip # Mal ins Bett bringen', cnt('sleep'), [10, 40, 100], [3, 8, 18]);
tier('game', '🎮', 'Spielkinder', '# Minispiele spielen', cnt('game'), [5, 25, 75, 200], [4, 10, 25, 50]);
tier('perfect', '💯', 'Perfekt!', '# Spiele fast fehlerfrei schaffen', cnt('perfect'), [3, 15, 50], [6, 18, 40], { 2: 'f_rainbow' });
tier('hard', '💎', 'Mutprobe', 'Die Stufe Schwer # Mal schaffen', cnt('hard'), [3, 15, 50], [8, 20, 50]);
tier('g_memory', '🃏', 'Memory-Meister', '# Memory-Spiele spielen', cnt('g_memory'), [10, 40], [6, 16]);
tier('g_bugs', '🐞', 'Käferfänger', '# Käferfang-Spiele spielen', cnt('g_bugs'), [10, 40], [6, 16]);
tier('g_math', '🔢', 'Rechenprofi', '# Rechen-Snack-Spiele spielen', cnt('g_math'), [10, 40], [6, 16]);
tier('g_echo', '🎵', 'Echo-Ohr', '# Farbenecho-Spiele spielen', cnt('g_echo'), [10, 40], [6, 16]);
tier('earned', '⭐', 'Sternensammler', '# Sterne insgesamt sammeln', () => state.v4.earned, [100, 400, 1000, 2500], [5, 12, 30, 60]);
tier('album', '📖', 'Sammler', '# Schätze im Album', albumCount, [5, 12, 20, 25], [4, 10, 20, 50], { 3: 'f_goldstar' });
tier('stage', '🌱', 'Groß geworden', 'Pip erreicht Stufe #', () => state.stage, [1, 2, 3, 4], [5, 15, 30, 80]);
tier('team', '🤝', 'Teamgeist', '# Teamgeschenke bekommen', () => state.teamGifts, [3, 10, 30], [6, 18, 40]);
tier('room', '🏠', 'Einrichter', '# Möbel, Wände oder Böden besitzen', ownedRoom, [5, 15, 30, 60], [4, 10, 25, 50]);
tier('legend', '👑', 'Legendensammler', 'Mit # Tierarten die Stufe Legende erreichen', () => state.v4.legends.length, [1, 3, 8], [20, 50, 150]);
tier('gen', '🥚', 'Neue Runde', 'Die Runde # erreichen', () => state.v4.gen || 1, [2, 3, 5], [20, 40, 80]);
tier('g_cookie', '🍪', 'Plätzchenbäcker', '# Plätzchen-Spiele spielen (Weihnachtszeit)', cnt('g_cookie'), [3, 12], [10, 25]);
tier('g_catch', '🎁', 'Geschenkefänger', '# Geschenke-Fang-Spiele spielen (Weihnachtszeit)', cnt('g_catch'), [3, 12], [10, 25]);
tier('xmasfind', '🎄', 'Weihnachtsschätze', '# Weihnachtsschätze finden (Weihnachtszeit)', xmasCount, [3, 6, 10, 13], [8, 15, 30, 40]);
tier('xmasgift', '🎁', 'Frohe Weihnachten', 'Die Bescherung von Pip erleben', () => Object.keys(state.v4.xg || {}).length, [1], [20]);
const SEASON_FAMS = ['g_cookie', 'g_catch', 'xmasfind', 'xmasgift'];
tier('charge', '🔌', 'Stromer', 'Das Handy # Mal für Pip anstecken', cnt('charge'), [3, 10, 30], [4, 10, 25]);
tier('fun', '😂', 'Spaßvogel', '# Runden in der Spaßecke spielen', cnt('fun'), [5, 20, 60], [4, 10, 25]);
tier('tickle', '😆', 'Kitzelmeister', 'Pip # Mal zum Lachen kitzeln', cnt('tickle'), [3, 10, 30], [3, 8, 20]);
tier('evt', '🎭', 'Retter in der Not', '# lustige Pip-Ereignisse meistern', cnt('evt'), [3, 10, 30], [4, 10, 25]);
tier('edit', '🎨', 'Innenarchitekt', 'Das Zimmer # Mal umgestalten', cnt('edit'), [3, 15, 40], [3, 8, 20]);

function checkProgress() {
  const v = state.v4; if (!state.hatched) return;
  if (!v.q || v.q.key !== dayKey()) newQuests();
  const q = v.q;
  q.ids.forEach((id, i) => {
    if (q.done[i]) return;
    const Q = QUEST[id];
    if (Q.get(q.prog) >= Q.n) { q.done[i] = true; addStars(3); log('Tagesaufgabe geschafft: ' + Q.t + ' (+3 ⭐)'); toast('🎯 Geschafft: ' + Q.t + ' · +3 ⭐') }
  });
  if (!q.bonus && q.done.every(Boolean)) { q.bonus = true; addStars(5); log('Alle Tagesaufgaben geschafft! +5 ⭐'); toast('🎉 Alle drei Aufgaben! +5 ⭐') }
  ACH.forEach(a => {
    if (v.ach[a.id] || a.stat() < a.goal) return;
    v.ach[a.id] = now(); addStars(a.reward);
    let extra = '';
    if (a.trophy && state.owned.indexOf(a.trophy) < 0) { state.owned.push(a.trophy); extra = ' · Neu im Zimmer-Editor: ' + FURN[a.trophy].name }
    log('Erfolg: ' + a.name + ' (' + a.desc + ') +' + a.reward + ' ⭐' + extra);
    toast('🏆 ' + a.name + '! +' + a.reward + ' ⭐' + extra);
  });
}

/* ---------- Anzeige ---------- */
function pbar(p) { return '<div class="bar"><div class="fill grow" style="width:' + Math.round(Math.max(0, Math.min(1, p)) * 100) + '%"></div></div>' }
function renderToday() {
  if (!state.hatched) { $('todayBody').innerHTML = '<span class="notice">Sobald Pip geschlüpft ist, gibt es hier jeden Tag drei Aufgaben.</span>'; return }
  const v = state.v4, q = v.q; if (!q) return;
  let h = q.ids.map((id, i) => { const Q = QUEST[id], g = Math.min(Q.n, Q.get(q.prog)); return '<div class="qrow' + (q.done[i] ? ' done' : '') + '"><span>' + (q.done[i] ? '✅' : '⬜') + '</span><span class="qt">' + esc(Q.t) + (Q.n > 1 && !q.done[i] ? ' <b>' + g + '/' + Q.n + '</b>' : '') + '</span><span class="qr">+3 ⭐</span></div>' }).join('');
  h += '<div class="notice" style="margin-top:6px">' + (q.bonus ? '🎉 Alle geschafft, +5 ⭐ Bonus geholt! Morgen gibt es neue Aufgaben.' : 'Alle drei geschafft: +5 ⭐ Bonus.') + '</div>';
  const nu = nextUnlocks(1)[0];
  if (nu) { const dd = nu.day - dayNo(); h += '<div class="teaser">🔓 ' + (dd === 1 ? 'Morgen' : 'In ' + dd + ' Tagen') + ' neu: ' + esc(nu.names.slice(0, 3).join(', ')) + (nu.names.length > 3 ? ' …' : '') + '</div>' }
  $('todayBody').innerHTML = h;
}
function stageInfo() {
  const st = Math.min(4, state.stage || 0); if (st >= 4) return 'Pip ist eine Legende! 🌟';
  const need = STAGE_DAY[st + 1] - dayNo();
  return state.exp >= STAGE_AT[st + 1] ? (need > 0 ? 'Bereit zum Wachsen, aber erst in ' + need + ' Tag' + (need === 1 ? '' : 'en') : 'Wächst gleich!') : 'Noch ' + (STAGE_AT[st + 1] - state.exp) + ' Wachstumspunkte, frühestens ab Spieltag ' + STAGE_DAY[st + 1];
}
function renderGoals() {
  const v = state.v4; let h = '';
  h += '<div class="gstats"><div><b>' + dayNo() + '</b>Spieltag</div><div><b>' + v.streak + ' 🔥</b>Serie</div><div><b>' + v.earned + '</b>Sterne gesamt</div></div>';
  h += '<p class="notice">' + esc(stageInfo()) + ' Nur Spieltage schalten Neues frei. Auslassen ist okay, es dauert dann nur länger.</p>';
  const nu = nextUnlocks(4);
  if (nu.length) h += '<h4>Bald im Laden</h4>' + nu.map(u => '<div class="qrow"><span>🔒</span><span class="qt">Tag ' + u.day + ': ' + esc(u.names.join(', ')) + '</span></div>').join('');
  const done = ACH.filter(a => v.ach[a.id]).length;
  h += '<h4>Erfolge · ' + done + ' von ' + ACH.length + '</h4>';
  const rows = [];
  FAMS.forEach(f => { if (SEASON_FAMS.indexOf(f) >= 0 && !xmas() && !ACH.some(a => a.fam === f && v.ach[a.id])) return; const list = ACH.filter(a => a.fam === f), nx = list.find(a => !v.ach[a.id]); if (nx) rows.push({ a: nx, p: Math.min(1, nx.stat() / nx.goal), n: list.filter(a => v.ach[a.id]).length, t: list.length }) });
  rows.sort((x, y) => y.p - x.p);
  h += rows.map(r => '<div class="arow"><span class="ai">' + r.a.icon + '</span><div class="ab"><div class="an"><b>' + esc(r.a.name) + '</b><span>+' + r.a.reward + ' ⭐' + (r.a.trophy ? ' 🏆' : '') + '</span></div><div class="ad">' + esc(r.a.desc) + ' · ' + Math.min(r.a.goal, r.a.stat()) + '/' + r.a.goal + '</div>' + pbar(r.p) + '</div></div>').join('');
  if (!rows.length) h += '<p class="notice">Wow, alle Erfolge geschafft!</p>';
  h += '<h4>Sammelalbum · ' + albumCount() + ' von ' + albumTotal() + '</h4><div class="album">' + Object.keys(ITEMS).filter(k => ITEMS[k].find).map(k => { const it = ITEMS[k], got = state.owned.indexOf(k) >= 0; return '<div class="alb' + (got ? ' got' : '') + '"><span class="e">' + (got ? it.e : '❔') + '</span><span class="n">' + (got ? esc(it.n) : (it.fd && it.fd > dayNo() ? 'ab Tag ' + it.fd : '???')) + '</span></div>' }).join('') + '</div>';
  h += '<p class="notice">Pip findet beim Erkunden und beim Spielen neue Schätze. Welche es gibt, hängt vom Spieltag ab.</p>';
  if (xmas() || xmasCount() > 0) h += '<h4>🎄 Weihnachtsalbum · ' + xmasCount() + ' von ' + xmasTotal() + '</h4><div class="album">' + Object.keys(ITEMS).filter(k => ITEMS[k].xm).map(k => { const it = ITEMS[k], got = state.owned.indexOf(k) >= 0; return '<div class="alb' + (got ? ' got' : '') + '"><span class="e">' + (got ? it.e : '❔') + '</span><span class="n">' + (got ? esc(it.n) : '???') + '</span></div>' }).join('') + '</div><p class="notice">Weihnachtsschätze findet Pip nur in der Weihnachtszeit, und es gibt sie jedes Jahr wieder. Wer sie behält, hat sie für immer.</p>';
  h += '<h4>👑 Ahnengalerie · ' + v.legends.length + ' von ' + SPECIES_ORDER.length + ' Legenden</h4><div class="album legends">' + SPECIES_ORDER.map(k => { const got = v.legends.indexOf(k) >= 0; return '<div class="alb' + (got ? ' got' : '') + '"><span class="lg">' + (got ? creatureSVG({ species: k, stage: 3, m: 'happy', sl: false, dirty: false, uid: 'l' + k }) : '<i>❔</i>') + '</span><span class="n">' + esc(SPECIES[k].name) + '</span></div>' }).join('') + '</div>';
  if (v.hall.length) h += v.hall.slice().reverse().slice(0, 8).map(e => '<div class="qrow"><span>🥚</span><span class="qt">' + esc(e.name) + ' (' + esc((SPECIES[e.species] || {}).name || '') + ') · Runde ' + e.gen + ' · ' + e.days + ' Tage · ' + esc(STAGE_NAMES[Math.min(4, e.stage)]) + '</span></div>').join('');
  h += '<p class="notice">Wer eine Tierart bis zur Legende bringt, trägt sie hier ein. Mit einer neuen Runde (Tab Setup) geht es von vorn los, aber Zimmer, Möbel, Erfolge und Album bleiben.</p>';
  $('goalsBody').innerHTML = h;
}

/* ---------- Neue Runde und Legenden ---------- */
function registerLegend() { const v = state.v4; if (v.legends.indexOf(state.species) < 0) { v.legends.push(state.species); log(state.name + ' ist jetzt eine Legende: ' + SPECIES[state.species].name + '!') } }
/* Pip geht in den Ruhestand, ein neues Ei kommt. Zimmer, Besitz, Erfolge, Album und Sterne bleiben. Gibt das Startgeschenk zurück. */
function newRound() {
  const v = state.v4, d = defaults();
  if (state.stage >= 4) registerLegend();
  v.hall.push({ name: state.name, species: state.species, stage: state.stage, days: v.days, gen: v.gen || 1 });
  v.gen = (v.gen || 1) + 1;
  Object.assign(state, { hatched: false, sleeping: false, stage: 0, exp: 0, stats: d.stats, createdAt: now(), lastAt: now(), lastGiftDay: '', message: '', messageAt: 0 });
  state.diary = [{ at: now(), text: 'Runde ' + v.gen + ' beginnt: Ein neues Ei ist aufgetaucht.' }].concat(state.diary).slice(0, 60);
  v.days = 1; v.streak = 0; v.lastDay = ''; v.q = null; v.expd = null; v.guide = 'off'; v.uiSeen = 1;   // wer schon eine Runde gespielt hat, sieht gleich alles
  const b = Math.min(100, 25 * (v.gen - 1)); if (b) addStars(b);
  return b;
}
