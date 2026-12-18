/* xmas.js – Weihnachtszeit (1. Dezember bis 6. Januar, jedes Jahr wieder).
   Enthält: Schnee im Zimmer, Girlande, weihnachtliche Sprüche, Bescherung am 24. bis 26. Dezember,
   zehn Weihnachtsschätze fürs Sammelalbum und das Minispiel "Plätzchen verzieren".

   Zum Ausprobieren außerhalb der Saison: Die Adresse mit ?xmas=1 öffnen (Weihnachtszeit an),
   ?xmas=gift (zusätzlich die Bescherung) oder ?xmas=0 (Weihnachtszeit aus).
   Den Zeitraum ändert man in xmas(). Alles, was die Weihnachtszeit brachte, bleibt dem Spielstand erhalten. */

const XM_FORCE = (function () { const m = /[?&]xmas=(\w+)/.exec(location.search); return m ? m[1] : null })();
function xmas() {
  if (XM_FORCE === '0') return false;
  if (XM_FORCE) return true;
  const mode = typeof state !== 'undefined' && state && state.v4 ? state.v4.xmasMode : 'auto';   // Schalter in den Einstellungen
  if (mode === 'on') return true;
  if (mode === 'off') return false;
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  return m === 11 || (m === 0 && day <= 6);
}

/* ---------- Weihnachtstage: die Weihnachtssachen kommen nach und nach ----------
   Gezählt werden die Tage, an denen die App geöffnet wurde, solange Weihnachten an ist (state.v4.xd.n).
   Jeder Tag bringt ein paar neue Sachen. Was nicht im Plan steht, gibt es ab Tag 1.
   Zum Anpassen: XM_PLAN (Tag 1 = erste Zeile) und XM_GAMES_DAY (Weihnachtsspiele und ihre Stufen). */
const XM_PLAN = [
  ['f_x_tree', 'o_santa'],
  ['f_x_presents', 'x_cookie'],
  ['o_nose', 'x_candy'],
  ['fl_x_snow', 'x_fir'],
  ['f_x_wreath', 'o_scarf', 'f_x_cocoa'],
  ['f_x_candyrug', 'x_snowman'],
  ['o_antlers', 'x_present', 'f_x_fireplace'],
  ['f_x_stockings', 'o_elf'],
  ['w_x_winter', 'x_tang', 'o_pompom'],
  ['f_x_snowman', 'o_bell', 'f_x_starlamp'],
  ['f_x_doorwreath', 'o_beard', 'x_santa'],
  ['f_x_icicles', 'o_halo', 'x_ski', 'f_x_reindeer'],
  ['f_x_sleigh', 'o_bow', 'x_shoot', 'f_x_window'],
  ['f_x_straw', 'o_treehat', 'x_song', 'f_x_nutcracker'],
  ['w_x_ginger', 'f_x_bed'],
  // ab hier Silvester und Neujahr
  ['o_partyhat', 'o_starglasses', 'x_party', 'f_x_balloons'],
  ['f_x_lucky', 'o_bowtie', 'x_clover'],
  ['w_x_fireworks', 'f_x_rockets', 'o_mustache', 'x_rocket']
];
// Weihnachts-Minispiele: ab welchem Weihnachtstag das Spiel und seine Stufen (Leicht, Mittel, Schwer) offen sind
const XM_GAMES_DAY = { cookie: [3, 7, 11], catch: [5, 9, 13] };
const isXmGame = k => !!XM_GAMES_DAY[k];
const XM_DAY = {}; XM_PLAN.forEach((l, i) => l.forEach(k => { XM_DAY[k] = i + 1 }));
const XM_LAST = XM_PLAN.length;
function xmasDay() { const n = (state.v4.xd && state.v4.xd.n) || 0; return xmas() ? Math.max(1, n) : n }
const xmasReached = k => xmasDay() >= (XM_DAY[k] || 1);
const xmasShown = k => state.owned.indexOf(k) >= 0 || xmasReached(k);   // sichtbar (gekauft oder schon freigeschaltet)
const xmasLevelOpen = (i, k) => xmasDay() >= XM_GAMES_DAY[k][i];
const xmasGameOpen = k => xmasDay() >= XM_GAMES_DAY[k][0];
const xmasNewToday = k => xmasDay() > 1 && xmasDay() === XM_DAY[k];
const xmasHidden = () => { const all = Object.keys(XM_DAY).filter(k => FURN[k] || WALLS[k] || FLOORS[k] || OUTFITS[k]); return all.filter(k => !xmasShown(k)).length };
function xmasDayTick() {
  if (!state.hatched || !xmas() || !uiOn('room')) return;   // beim Einsteigerpfad erst, wenn das Zimmer freigeschaltet ist
  const x = state.v4.xd, k = dayKey(); if (x.last === k) return;
  if (x.last && parseDay(k) < parseDay(x.last)) return;   // Uhr zurückgestellt
  x.n++; x.last = k; save();
}
function xmasNewNames(n) {
  const out = [];
  Object.keys(XM_DAY).forEach(k => {
    if (XM_DAY[k] !== n) return;
    if (OUTFITS[k]) out.push('👕 ' + OUTFITS[k].name + ' <small>(Kleiderschrank)</small>');
    else if (FURN[k]) out.push('🎄 ' + FURN[k].name + ' <small>(Zimmer, Tab Fest)</small>');
    else if (WALLS[k] || FLOORS[k]) out.push('🎄 ' + catalogDef(k).name + ' <small>(Zimmer, Tab Fest)</small>');
    else if (ITEMS[k]) out.push(ITEMS[k].e + ' ' + ITEMS[k].n + ' <small>(Pip kann es finden)</small>');
  });
  Object.keys(XM_GAMES_DAY).forEach(k => XM_GAMES_DAY[k].forEach((d, i) => { if (d === n) out.push(i === 0 ? XMAS_GAMES[k].icon + ' Neues Minispiel: ' + XMAS_GAMES[k].name : XMAS_GAMES[k].icon + ' ' + XMAS_GAMES[k].name + ': Stufe ' + LEVELS[i].n) }));
  return out;
}
/* Zeigt einmal pro Weihnachtstag, was neu ist */
function checkXmasNews() {
  if (!state.hatched || !xmas() || overlayOpen()) return;
  const x = state.v4.xd; if (x.seen >= x.n) return;
  const n = x.n; x.seen = n; save();
  const names = xmasNewNames(n);
  log('Weihnachtstag ' + n + ': ' + (names.length ? 'Neu: ' + names.map(t => t.replace(/<[^>]+>/g, '').replace(/^\S+\s/, '')).join(', ') : 'nichts Neues'));
  const intro = n === 1 ? '<p class="notice">Jeden Tag, an dem ihr Pip besucht, kommt etwas Neues dazu. Lasst euch überraschen!</p>' : '';
  const outro = n >= XM_LAST ? '<p><b>Jetzt ist alles da. Frohe Weihnachten! 🎄</b></p>' : '<p class="notice">Morgen gibt es wieder etwas Neues.</p>';
  ov('<div class="result"><h2>🎄 Weihnachtstag ' + n + '</h2>' + intro + (names.length ? '<p>Neu heute:</p><ul class="xmnew">' + names.map(t => '<li>' + t + '</li>').join('') + '</ul>' : '') + outro + '<button class="bigbtn" data-xclose="1">Super!</button></div>');
  $('ovWho').textContent = '🎄 Neu heute'; queueAnim('tada');
}
function xmasChecks() { xmasDayTick(); checkXmasNews(); checkXmasGift(); checkSilvester() }

/* Einsteigerpfad: einmal pro Spieltag zeigen, was neu erscheint (Knöpfe, Tabs, Spiele) */
function guideNews() {
  if (!state.hatched || !guideOn() || overlayOpen()) return;
  const v = state.v4, d = dayNo(); if (v.uiSeen >= d) return;
  let names = []; for (let i = (v.uiSeen || 1) + 1; i <= d; i++) names = names.concat(guideNames(i));
  v.uiSeen = d; save();
  if (!names.length) return;
  log('Spieltag ' + d + ': Neu: ' + names.map(t => t.replace(/^\S+\s/, '')).join(', '));
  ov('<div class="result"><h2>🌟 Spieltag ' + d + '</h2><p>Neu heute:</p><ul class="xmnew">' + names.map(t => '<li>' + t + '</li>').join('') + '</ul><p class="notice">Jeden Tag kommt etwas Neues dazu.</p><button class="bigbtn" data-xclose="1">Super!</button></div>');
  $('ovWho').textContent = '🌟 Neu heute'; queueAnim('tada');
}
/* Alle Tagesmeldungen nacheinander: erst Einsteigerpfad, dann Weihnachten, dann Bescherung */
function dayChecks() { guideNews(); xmasChecks() }

/* Weihnachtsschätze: werden nur in der Weihnachtszeit gefunden (xm). Nur Emojis bis Unicode 8. */
const XMAS_FINDS = {
  x_cookie: { e: '🍪', n: 'Lebkuchen', find: 1, xm: 1 }, x_candy: { e: '🍬', n: 'Zuckerbonbon', find: 1, xm: 1 },
  x_fir: { e: '🌲', n: 'Tannenzweig', find: 1, xm: 1 }, x_snowman: { e: '⛄', n: 'Schneemann', find: 1, xm: 1 },
  x_santa: { e: '🎅', n: 'Weihnachtsmann', find: 1, xm: 1 }, x_present: { e: '🎁', n: 'Päckchen', find: 1, xm: 1 },
  x_shoot: { e: '🌠', n: 'Sternschnuppe', find: 1, xm: 1 }, x_tang: { e: '🍊', n: 'Mandarine', find: 1, xm: 1 },
  x_ski: { e: '🎿', n: 'Ski', find: 1, xm: 1 }, x_song: { e: '🎶', n: 'Weihnachtslied', find: 1, xm: 1 },
  x_party: { e: '🎉', n: 'Konfetti', find: 1, xm: 1 }, x_clover: { e: '🍀', n: 'Glücksklee', find: 1, xm: 1 },
  x_rocket: { e: '🎆', n: 'Silvesterrakete', find: 1, xm: 1 }
};
const XMAS_PHRASES = [
  'Riecht ihr die Plätzchen? Mmmh!', 'Ob der Weihnachtsmann heute Nacht vorbeikommt?', 'Schaut mal, draußen schneit es!',
  'Ich habe mir etwas für euch ausgedacht … psst!', 'Ich liebe Weihnachten. Alles glitzert!', 'Singen wir ein Lied? Oh Tannenbaum …',
  'Backen wir Plätzchen? Ich helfe gern!', 'Ich wünsche mir nur eines: Zeit mit euch.', 'Der Schnee knirscht so schön!',
  'Kerzen, Lichter, Lebkuchen … was für eine Zeit!', 'Ich habe heute einen Stern am Himmel gesehen!', 'Alles duftet nach Zimt und Tanne.'
];
function xmasSpeech() {
  if (!xmas()) return null;
  const b = Math.floor(Date.now() / 300000); if (b % 3 !== 0) return null;
  const d = new Date();
  if (d.getMonth() === 11 && d.getDate() < 24 && b % 6 === 0) { const n = 24 - d.getDate(); return 'Noch ' + n + (n === 1 ? ' Mal' : ' Mal') + ' schlafen bis Heiligabend!' }
  return XMAS_PHRASES[b % XMAS_PHRASES.length];
}

/* ---------- Stimmung: Schnee und Girlande ---------- */
const XM_CSS = `
.garland{display:none;justify-content:space-around;align-items:flex-start;height:20px;margin:-6px 6px 4px;border-top:2px solid rgba(122,104,89,.35);border-radius:0 0 50% 50%/0 0 14px 14px}
body.xmas .garland{display:flex}
.garland i{display:block;width:9px;height:13px;margin-top:-1px;border-radius:50% 50% 50% 50%/55% 55% 45% 45%;animation:twk 1.7s ease-in-out infinite;animation-delay:var(--dl,0s)}
.garland i:nth-child(4n+1){background:#ff7a8a}.garland i:nth-child(4n+2){background:#ffd36b}.garland i:nth-child(4n+3){background:#7fd8a6}.garland i:nth-child(4n){background:#8fbfff}
#snow{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:3;overflow:hidden;display:none}
body.xmas.snowon #snow{display:block}
#snow i{position:absolute;top:-8px;border-radius:50%;background:#fff;opacity:0;width:var(--sz,5px);height:var(--sz,5px);animation:snowf var(--d,9s) linear infinite;animation-delay:var(--dl,0s)}
@keyframes snowf{0%{transform:translate(0,0);opacity:0}10%{opacity:.95}90%{opacity:.85}100%{transform:translate(var(--dx,20px),calc(var(--rw,340px)*.68));opacity:0}}
.ck-wrap{display:flex;gap:10px;margin:8px 0}
.ck-card{flex:1;background:#fff;border-radius:16px;padding:8px;box-shadow:var(--shadow);text-align:center;font-size:12px;font-weight:700;min-width:0}
.ckv{width:100%;max-width:150px;height:auto;display:block;margin:4px auto}
.ck-pal{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0}
.ck-b{width:48px;height:48px;border-radius:14px;border:3px solid #fff;box-shadow:0 0 0 2px #dce9dd;background:#fff;padding:3px}
.ck-b.sel{box-shadow:0 0 0 3px #3f8f66}.ck-b svg{width:100%;height:100%;display:block}
.ck-g{border-radius:50%}
#ckDone{display:block;margin:12px auto 0}
.xmnew{list-style:none;margin:6px 0 10px;padding:0;text-align:left;display:inline-block}.xmnew li{margin:5px 0;font-weight:700;font-size:15px}.xmnew small{font-weight:400;color:var(--muted)}\n.legends .lg{display:block;height:64px;overflow:hidden}.legends .lg svg{width:100%;height:64px}.legends .lg i{font-style:normal;font-size:28px;line-height:64px}
.catch-field{position:relative;height:270px;border-radius:18px;overflow:hidden;background:linear-gradient(#1f2f5a,#46659c 70%,#e8f2ff 70.5%);touch-action:none;margin:6px 0;-webkit-user-select:none;user-select:none}
.cpip{position:absolute;left:0;bottom:6px;width:70px;will-change:transform}.cpip svg{width:100%;height:auto;display:block}.cpip.hit{opacity:.5}
.citem{position:absolute;left:0;top:0;font-size:28px;line-height:1;will-change:transform;pointer-events:none}
.catch-field .pt.good{color:#ffe27a}.catch-field .pt.bad{color:#ff9a9a}
.fwbox{position:relative;height:90px;overflow:hidden}.fwk{position:absolute;font-size:34px;opacity:0;animation:fwb 1.8s ease-out infinite}
@keyframes fwb{0%{opacity:0;transform:scale(.3)}25%{opacity:1}100%{opacity:0;transform:scale(1.6)}}
.ck-msg{min-height:26px;font-weight:800;font-size:15px;margin:4px 0}
.ck-time{height:6px;background:#e7ede7;border-radius:6px;overflow:hidden;margin-top:4px}.ck-time i{display:block;height:100%;background:#f0b24a;width:100%}
@media (prefers-reduced-motion:reduce){#snow{display:none!important}.garland i{animation:none}}
`;
function xmasInit() {
  const st = document.createElement('style'); st.textContent = XM_CSS; document.head.appendChild(st);
  const top = document.querySelector('.top');
  if (top) { const g = document.createElement('div'); g.className = 'garland'; g.id = 'garland'; g.innerHTML = Array.from({ length: 14 }, (_, i) => '<i style="--dl:' + (i * .21).toFixed(2) + 's"></i>').join(''); top.parentNode.insertBefore(g, top.nextSibling) }
  const rv = document.getElementById('roomview');
  if (rv) { const s = document.createElement('div'); s.id = 'snow'; s.innerHTML = Array.from({ length: 18 }, (_, i) => '<i style="left:' + ((i * 37) % 100) + '%;--sz:' + (3 + (i * 5) % 4) + 'px;--d:' + (7 + (i * 3) % 6) + 's;--dl:-' + ((i * 7) % 10) + 's;--dx:' + (((i * 11) % 30) - 10) + 'px"></i>').join(''); rv.appendChild(s) }
}
function xmasUI() {
  const on = xmas();
  document.body.classList.toggle('xmas', on);
  document.body.classList.toggle('snowon', on && state.v4.snow !== false);
  const lg = document.querySelector('.logo'); if (lg) lg.textContent = (on ? '🎄' : '🌿') + ' Pips Zuhause';
  const wb = document.getElementById('wardOpen'); if (wb) wb.style.display = on || state.owned.some(k => OUTFITS[k]) ? '' : 'none';
  const sl = document.getElementById('snowLine'); if (sl) sl.style.display = on ? '' : 'none';
}

/* ---------- Bescherung am 24., 25. und 26. Dezember ---------- */
function checkXmasGift() {
  if (!state.hatched || overlayOpen()) return;
  const d = new Date(); let key = null;
  if (XM_FORCE === 'gift') key = 'test'; else if (d.getMonth() === 11 && d.getDate() >= 24 && d.getDate() <= 26) key = d.getFullYear() + '-' + d.getDate();
  if (!key) return;
  const v = state.v4; v.xg = v.xg || {}; if (v.xg[key]) return; v.xg[key] = 1;
  const lines = [];
  [0, 1].forEach(i => {
    const p = state.players[i], pool = Object.keys(ITEMS).filter(k => ITEMS[k].xm && state.owned.indexOf(k) < 0 && ['x_party', 'x_clover', 'x_rocket'].indexOf(k) < 0);
    addStars(25); p.stars += 25; let t = '⭐ 25';
    if (pool.length) { const id = pick(pool); addItem(id); t += ' und ' + ITEMS[id].e + ' ' + ITEMS[id].n } else { addStars(10); t += ' und noch ⭐ 10' }
    lines.push('<p><b>' + esc(p.name) + '</b>: ' + t + '</p>');
  });
  log('Bescherung: ' + state.name + ' hat Weihnachtsgeschenke für ' + state.players[0].name + ' und ' + state.players[1].name + ' gebracht!');
  checkProgress(); queueAnim('tada');
  ov('<div class="result"><h2>🎄 Frohe Weihnachten!</h2><div class="bigstars">🎁</div><p>' + esc(state.name) + ' hat etwas für euch:</p>' + lines.join('') + '<button class="bigbtn" data-xclose="1">Danke, ' + esc(state.name) + '!</button></div>');
  $('ovWho').textContent = '🎄 Bescherung'; render();
}

/* ---------- Minispiel: Plätzchen verzieren ---------- */
const XMAS_GAMES = {
  cookie: { name: 'Plätzchen verzieren', icon: '🍪', desc: 'Verziere Weihnachtsplätzchen genau nach Bestellung.' },
  catch: { name: 'Geschenke fangen', icon: '🎁', desc: 'Zieh Pip hin und her und fange fallende Geschenke. Kohle ist gefährlich!' }
};
const XMAS_LEVEL_TEXT = {
  catch: ['25 Sekunden, gemütlich. Kohle zählt nicht minus.', '28 Sekunden, schneller. Kohle kostet 2 Punkte, Sterne ⭐ zählen dreifach.', '30 Sekunden, 3 Leben, flotte Geschenke. Jede Kohle kostet ein Leben.'],
  cookie: ['4 Aufträge. Die Bestellung bleibt sichtbar.', '5 Aufträge, 4 Zutaten. Die Bestellung verschwindet nach 7 Sekunden.', '6 Aufträge mit 6 Verzierungen. Bestellung nur 5 Sekunden, 45 Sekunden pro Plätzchen.'] };
const CK_SHAPES = {
  star: { d: 'M50 5L61 38L96 38L68 59L79 93L50 72L21 93L32 59L4 38L39 38Z', slots: [[50, 44], [50, 20], [24, 41], [76, 41], [34, 74], [66, 74]] },
  tree: { d: 'M50 5L79 42L64 42L90 72L57 72L57 94L43 94L43 72L10 72L36 42L21 42Z', slots: [[50, 32], [40, 54], [60, 54], [26, 68], [74, 68], [50, 84]] },
  heart: { d: 'M50 92C8 62 4 30 26 18C40 11 50 22 50 32C50 22 60 11 74 18C96 30 92 62 50 92Z', slots: [[31, 36], [69, 36], [50, 52], [38, 64], [62, 64], [50, 78]] },
  round: { d: 'M50 6A44 44 0 1 1 49.9 6Z', slots: [[50, 26], [28, 44], [72, 44], [50, 52], [34, 72], [66, 72]] }
};
const CK_GLAZE = [['Rosa', '#ffb3c8'], ['Weiß', '#ffffff'], ['Blau', '#a9d4ff'], ['Grün', '#b7e8a8'], ['Gelb', '#ffe27a'], ['Schoko', '#b98a64']];
const CK_TOPS = ['ball', 'star', 'pearl', 'heart', 'tree', 'choc'];
const CK_TOPNAME = { ball: 'Kugel', star: 'Stern', pearl: 'Perle', heart: 'Herz', tree: 'Tanne', choc: 'Schoko' };
function ckTop(t, x, y) {
  let g = '';
  if (t === 'ball') g = '<circle r="7" fill="#e5484d" stroke="#a32a2e" stroke-width="1.5"/><circle cx="-2.4" cy="-2.6" r="1.8" fill="#fff" opacity=".8"/>';
  else if (t === 'star') g = '<path d="' + starP(0, 0, 9) + '" fill="#ffd23f" stroke="#c9971c" stroke-width="1.2"/>';
  else if (t === 'pearl') g = '<circle r="5.5" fill="#fff" stroke="#8d9aa8" stroke-width="1.5"/>';
  else if (t === 'heart') g = '<path d="M0 6C-10 -1-6-9 0-4C6-9 10-1 0 6Z" fill="#ff5d8f" stroke="#c2255c" stroke-width="1.3"/>';
  else if (t === 'tree') g = '<path d="M0-8L7.5 5H-7.5Z" fill="#3fae5a" stroke="#2a7a3d" stroke-width="1.3" stroke-linejoin="round"/>';
  else if (t === 'choc') g = '<rect x="-6" y="-6" width="12" height="12" rx="2.5" fill="#6b3f26" stroke="#3f2415" stroke-width="1.3"/>';
  return '<g transform="translate(' + x + ' ' + y + ')">' + g + '</g>';
}
function ckSvg(shape, glaze, tops, n, o) {
  o = o || {}; const S = CK_SHAPES[shape];
  let s = '<svg viewBox="0 0 100 100" class="ckv"><path d="' + S.d + '" fill="#e6b873" stroke="#b58848" stroke-width="3" stroke-linejoin="round"/>';
  if (glaze >= 0) s += '<path d="' + S.d + '" transform="translate(50 50) scale(.84) translate(-50 -50)" fill="' + CK_GLAZE[glaze][1] + '" stroke="rgba(0,0,0,.2)" stroke-width="1.5"/>';
  for (let i = 0; i < n; i++) {
    const p = S.slots[i]; if (tops[i]) s += ckTop(tops[i], p[0], p[1]);
    if (o.slots) s += '<circle class="ckslot" data-s="' + i + '" cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="rgba(255,255,255,.001)" stroke="' + (tops[i] ? 'none' : 'rgba(120,90,50,.6)') + '" stroke-width="1.6" stroke-dasharray="3 3"/>';
  }
  return s + '</svg>';
}
function cookie(level) {
  const C = [{ rounds: 4, n: 3, gl: 3, tp: 3, view: 0, limit: 0 }, { rounds: 5, n: 4, gl: 4, tp: 4, view: 7, limit: 0 }, { rounds: 6, n: 6, gl: 5, tp: 5, view: 5, limit: 45 }][level];
  const glz = shuffle([0, 1, 2, 3, 4, 5]).slice(0, C.gl), tps = shuffle(CK_TOPS).slice(0, C.tp), shapes = Object.keys(CK_SHAPES);
  const orders = Array.from({ length: C.rounds }, () => ({ shape: pick(shapes), glaze: pick(glz), tops: Array.from({ length: C.n }, () => pick(tps)) }));
  let r = 0, mine, selTop = tps[0], busy = false, left = C.limit, over = false, scores = [], perfect = 0;
  ov('<h2>🍪 Plätzchen verzieren</h2><div class="gstat">Auftrag <b id="ckR">1</b>/' + C.rounds + (C.limit ? ' · Zeit: <b id="ckT">' + C.limit + '</b> s' : '') + '</div>' +
    '<div class="ck-wrap"><div class="ck-card">Bestellung<div id="ckOrder"></div>' + (C.view ? '<div class="ck-time"><i id="ckBar"></i></div>' : '') + '</div><div class="ck-card">Dein Plätzchen<div id="ckMine"></div></div></div>' +
    '<div class="ck-msg" id="ckMsg"></div>' +
    '<div class="ck-pal" id="ckGl">' + glz.map(g => '<button class="ck-b ck-g" data-gl="' + g + '" style="background:' + CK_GLAZE[g][1] + '" aria-label="Zuckerguss ' + CK_GLAZE[g][0] + '"></button>').join('') + '</div>' +
    '<div class="ck-pal" id="ckTp">' + tps.map(t => '<button class="ck-b" data-tp="' + t + '" aria-label="' + CK_TOPNAME[t] + '"><svg viewBox="-12 -12 24 24">' + ckTop(t, 0, 0) + '</svg></button>').join('') + '</div>' +
    '<button class="bigbtn" id="ckDone">Fertig ✓</button>');
  const drawMine = () => { $('ckMine').innerHTML = ckSvg(orders[r].shape, mine.glaze, mine.tops, C.n, { slots: true }); document.querySelectorAll('#ckTp .ck-b').forEach(b => b.classList.toggle('sel', b.dataset.tp === selTop)); document.querySelectorAll('#ckGl .ck-b').forEach(b => b.classList.toggle('sel', Number(b.dataset.gl) === mine.glaze)) };
  const showOrder = () => { const o = orders[r]; $('ckOrder').innerHTML = ckSvg(o.shape, o.glaze, o.tops, C.n) };
  const hideOrder = () => { $('ckOrder').innerHTML = '<svg viewBox="0 0 100 100" class="ckv"><text x="50" y="68" font-size="60" font-weight="800" text-anchor="middle" fill="#c9d3cc" font-family="sans-serif">?</text></svg>' };
  const startRound = () => {
    mine = { glaze: -1, tops: Array(C.n).fill('') }; busy = false; left = C.limit; $('ckR').textContent = r + 1; $('ckMsg').textContent = '';
    showOrder(); drawMine();
    if (C.view) { const b = $('ckBar'); b.style.transition = 'none'; b.style.width = '100%'; void b.offsetWidth; b.style.transition = 'width ' + C.view + 's linear'; b.style.width = '0%'; const my = r; gTimer(() => { if (r === my && !busy && !over) hideOrder() }, C.view * 1000) }
  };
  const submit = () => {
    if (busy || over) return; busy = true;
    const o = orders[r]; let ok = mine.glaze === o.glaze ? 1 : 0; for (let i = 0; i < C.n; i++) if (mine.tops[i] === o.tops[i]) ok++;
    const sc = ok / (1 + C.n); scores.push(sc); if (sc === 1) perfect++;
    showOrder(); $('ckMsg').textContent = sc === 1 ? 'Perfekt! 🍪' : ok + ' von ' + (1 + C.n) + ' richtig';
    gTimer(() => { r++; if (r >= C.rounds) { over = true; const perf = scores.reduce((a, b) => a + b, 0) / scores.length; finishGame('cookie', level, perf, perfect + ' von ' + C.rounds + ' Plätzchen perfekt.') } else startRound() }, 1300);
  };
  $('ovBody').onclick = e => {
    if (busy || over) return; const t = e.target;
    const sl = t.closest ? t.closest('.ckslot') : null, gl = t.closest ? t.closest('[data-gl]') : null, tp = t.closest ? t.closest('[data-tp]') : null, dn = t.closest ? t.closest('#ckDone') : null;
    if (sl) { const i = Number(sl.getAttribute('data-s')); mine.tops[i] = mine.tops[i] === selTop ? '' : selTop; drawMine() }
    else if (gl) { mine.glaze = Number(gl.dataset.gl); drawMine() }
    else if (tp) { selTop = tp.dataset.tp; drawMine() }
    else if (dn) submit();
  };
  if (C.limit) gInterval(() => { if (busy || over) return; left--; const el = $('ckT'); if (el) el.textContent = Math.max(0, left); if (left <= 0) submit() }, 1000);
  startRound();
}

/* ---------- Minispiel: Geschenke fangen ---------- */
function catchGame(level) {
  const C = [
    { t: 25, sp: 900, v: 115, bad: .14, gold: 0, lives: 0, target: 16, pen: 0 },
    { t: 28, sp: 700, v: 150, bad: .22, gold: .1, lives: 0, target: 30, pen: 2 },
    { t: 30, sp: 520, v: 190, bad: .28, gold: .1, lives: 3, target: 50, pen: 0 }][level];
  let score = 0, left = C.t, lives = C.lives, over = false, items = [], last = 0, raf = 0, px = .5;
  ov('<h2>🎁 Geschenke fangen</h2><div class="gstat">Zeit: <b id="cTime">' + C.t + '</b> s · Punkte: <b id="cScore">0</b>' + (C.lives ? '<span class="lives" id="cLives"></span>' : '') + '</div>'
    + '<div class="catch-field" id="cField"><div class="cpip" id="cPip">' + creatureSVG({ stage: Math.min(3, state.stage || 0), m: 'joy', sl: false, dirty: false, uid: 'cg' }) + '</div></div>'
    + '<p class="notice">Zieh Pip hin und her. Fange 🎁 🍪 und ⭐, weiche der Kohle 🌑 aus!</p>');
  const field = $('cField'), pipEl = $('cPip');
  function upd() { $('cScore').textContent = score; if (C.lives) $('cLives').textContent = '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(Math.max(0, C.lives - lives)) }
  function move(e) { const r = field.getBoundingClientRect(); px = Math.max(.08, Math.min(.92, (e.clientX - r.left) / r.width)); if (e.cancelable) e.preventDefault() }
  field.addEventListener('pointerdown', move); field.addEventListener('pointermove', move);
  function pt(x, y, txt, cls) { const p = document.createElement('span'); p.className = 'pt ' + cls; p.textContent = txt; p.style.left = x + 'px'; p.style.top = y + 'px'; field.appendChild(p); gTimer(() => { if (p.parentNode) p.parentNode.removeChild(p) }, 750) }
  function spawn() {
    if (over) return;
    const r = Math.random(), bad = r < C.bad, gold = !bad && r < C.bad + C.gold, W = field.clientWidth;
    const el = document.createElement('span'); el.className = 'citem'; el.textContent = bad ? '🌑' : gold ? '⭐' : pick(['🎁', '🎁', '🍪']);
    field.appendChild(el); items.push({ el, x: 6 + Math.random() * (W - 40), y: -30, k: bad ? 'b' : gold ? 'g' : 'n', f: Math.random() * .3 });
  }
  function end(text) { over = true; cancelAnimationFrame(raf); stopGame(); gTimer(() => finishGame('catch', level, score / C.target, text + ' (' + score + ' Punkte, Ziel ' + C.target + ')'), 300) }
  function frame(ts) {
    if (over || !document.body.contains(field)) return;
    const dt = Math.min(.05, ((ts - last) / 1000) || 0); last = ts;
    const W = field.clientWidth, H = field.clientHeight, pipX = px * W, top = H - 56;
    pipEl.style.transform = 'translate3d(' + Math.round(pipX - 35) + 'px,0,0)';
    items = items.filter(it => {
      it.y += C.v * (.85 + it.f) * dt; it.el.style.transform = 'translate3d(' + Math.round(it.x) + 'px,' + Math.round(it.y) + 'px,0)';
      if (it.y + 28 >= top && it.y <= H - 8 && Math.abs(it.x + 14 - pipX) < 38) {
        if (it.k === 'b') {
          score = Math.max(0, score - C.pen); pt(it.x, H - 70, C.pen ? '−' + C.pen : 'Autsch', 'bad');
          if (C.lives) { lives--; if (lives <= 0) { upd(); if (it.el.parentNode) it.el.parentNode.removeChild(it.el); end('Alle Leben sind weg.'); return false } }
          pipEl.classList.add('hit'); gTimer(() => pipEl.classList.remove('hit'), 300);
        } else { const g = it.k === 'g' ? (level ? 3 : 2) : 1; score += g; pt(it.x, H - 70, '+' + g, 'good') }
        upd(); if (it.el.parentNode) it.el.parentNode.removeChild(it.el); return false;
      }
      if (it.y > H) { if (it.el.parentNode) it.el.parentNode.removeChild(it.el); return false }
      return true;
    });
    if (!over) raf = requestAnimationFrame(frame);
  }
  upd(); gInterval(spawn, C.sp); spawn();
  gInterval(() => { left--; $('cTime').textContent = left; if (left <= 0 && !over) end('Die Zeit ist um.') }, 1000);
  raf = requestAnimationFrame(frame);
}

/* ---------- Silvester und Neujahr (31. Dezember und 1. Januar) ---------- */
function checkSilvester() {
  if (!state.hatched || !xmas() || overlayOpen()) return;
  const d = new Date(); let key = null;
  if (XM_FORCE === 'silv') key = 'test-silv'; else if ((d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() === 1)) key = 'silv' + (d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear());
  if (!key) return;
  const v = state.v4; v.xg = v.xg || {}; if (v.xg[key]) return; v.xg[key] = 1;
  const lines = [];
  [0, 1].forEach(i => {
    const p = state.players[i], pool = Object.keys(ITEMS).filter(k => ['x_party', 'x_clover', 'x_rocket'].indexOf(k) >= 0 && state.owned.indexOf(k) < 0);
    addStars(20); p.stars += 20; let t = '⭐ 20';
    if (pool.length) { const id = pick(pool); addItem(id); t += ' und ' + ITEMS[id].e + ' ' + ITEMS[id].n } else { addStars(10); t += ' und noch ⭐ 10' }
    lines.push('<p><b>' + esc(p.name) + '</b>: ' + t + '</p>');
  });
  log('Silvester: ' + state.name + ' hat ein Feuerwerk für euch gezündet! Frohes neues Jahr!');
  checkProgress(); queueAnim('tada');
  const fw = ['🎆', '🎇', '✨', '🎉', '🎆', '🎇'].map((e, i) => '<span class="fwk" style="left:' + (8 + (i * 17) % 80) + '%;top:' + (6 + (i * 23) % 46) + '%;animation-delay:' + (i * .35).toFixed(2) + 's">' + e + '</span>').join('');
  ov('<div class="result"><div class="fwbox">' + fw + '</div><h2>🎆 Frohes neues Jahr!</h2><p>' + esc(state.name) + ' hat ein Feuerwerk für euch gezündet und etwas Glück mitgebracht:</p>' + lines.join('') + '<button class="bigbtn" data-xclose="1">Auf ein tolles Jahr!</button></div>');
  $('ovWho').textContent = '🎆 Silvester'; render();
}
