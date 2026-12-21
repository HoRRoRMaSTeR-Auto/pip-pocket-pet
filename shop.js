/* shop.js – Pips Laden: Hier geben die Kinder ihre Sterne aus.

   Bausteine (alle Zahlen stehen oben und lassen sich leicht ändern):
   - Wochenangebote: jede Woche eine neue Auswahl aus SHOP_ITEMS und SHOP_OUTFITS (shopitems.js), mit Countdown.
   - Tagesangebote: jeden Tag 2 bis 4 Möbel, Wände oder Böden aus dem Zimmer-Katalog mit Rabatt.
   - Überraschungsboxen: Bronze, Silber, Gold mit offen gezeigten Chancen, Tageslimit, Pech-Schutz und Trostpreis bei Doppelten.
   - Glücksrad: einmal am Tag gratis.
   - Serien-Schutz (rettet die Tage-in-Folge-Serie) und Sternen-Doppel (Minispiele bringen doppelt viele Sterne).
   - Sammelserien mit Bonus, Stempelkarte, Ladenrang (nach ausgegebenen Sternen) und Wunschzettel.
   Preise: Der Laden ist so gebaut, dass man in 100 Tagen nicht alles bekommt (siehe README, Abschnitt Preise).
   Gespeichert wird alles in state.v4.shop. Die Funktion noteSpend(n) wird bei jedem Kauf im Spiel aufgerufen (auch im Zimmer-Editor). */

const SHOP_RANKS = [
  { n: 'Neukunde', e: '🔰', at: 0 }, { n: 'Stammkunde', e: '🥉', at: 120 }, { n: 'Silberkunde', e: '🥈', at: 400 },
  { n: 'Goldkunde', e: '🥇', at: 900 }, { n: 'Platinkunde', e: '💠', at: 1700 }, { n: 'Diamantkunde', e: '💎', at: 2800 }
];
const SHOP_RANK_GIFT = ['', 'bronze', 'bronze', 'silver', 'silver', 'gold'];   // Gratis-Box beim Aufstieg
const SHOP_BOX = {
  bronze: { n: 'Bronze-Box', e: '📦', price: 30, rank: 0, odds: { c: 70, r: 25, e: 5, l: 0 }, col: '#d9a066' },
  silver: { n: 'Silber-Box', e: '🎁', price: 80, rank: 1, odds: { c: 38, r: 42, e: 17, l: 3 }, col: '#aab8c6' },
  gold: { n: 'Gold-Box', e: '💝', price: 170, rank: 3, odds: { c: 15, r: 45, e: 32, l: 8 }, col: '#f0c24a' }
};
const SHOP_BOX_DAY_MAX = 3;      // so viele bezahlte Boxen pro Tag (jede weitere am Tag kostet 50 % mehr)
const SHOP_PITY = 6;             // nach so vielen Boxen ohne Episches kommt garantiert eins
const SHOP_DUPE_BACK = .4;       // Doppelte geben diesen Anteil des Preises als Sterne zurück
const SHOP_DEAL_OFF = .25;       // Rabatt auf Tagesangebote
const SHOP_STAMPS = 8;           // so viele Stempel gibt es für eine Gratis-Bronze-Box (Stempel ab 15 ⭐ pro Kauf)
const SHOP_SHIELD = { price: 40, max: 2 };
const SHOP_BOOST = { price: 45, charges: 3, max: 6 };
const SHOP_WHEEL = [
  { w: 26, t: 's', v: 1 }, { w: 24, t: 's', v: 2 }, { w: 20, t: 's', v: 3 }, { w: 14, t: 's', v: 5 }, { w: 8, t: 's', v: 8 }, { w: 4, t: 's', v: 12 },
  { w: 2, t: 'shield' }, { w: 2, t: 'box' }
];

/* ---------- Grundfunktionen ---------- */
function shopFix(v) {
  if (!v.shop || typeof v.shop !== 'object') v.shop = {};
  const S = v.shop;
  ['spent', 'stamps', 'rank', 'pity', 'buys'].forEach(k => { S[k] = Number(S[k]) || 0 });
  S.seed = Number(S.seed) || (Math.floor(Math.random() * 1e9) + 1);
  S.t0 = Number(S.t0) || shopEpoch();
  if (!S.sets || typeof S.sets !== 'object') S.sets = {};
  if (!S.inv || typeof S.inv !== 'object') S.inv = {};
  S.inv.shield = Number(S.inv.shield) || 0; S.inv.boost = Number(S.inv.boost) || 0;
  if (!S.free || typeof S.free !== 'object') S.free = {};
  Object.keys(SHOP_BOX).forEach(k => { S.free[k] = Number(S.free[k]) || 0 });
  ['wheel', 'seenDay', 'wish', 'wishNote'].forEach(k => { if (typeof S[k] !== 'string') S[k] = '' });
  S.seenWk = Number.isFinite(S.seenWk) ? S.seenWk : -1;
  if (!S.bx || typeof S.bx !== 'object') S.bx = { day: '', n: 0 };
  if (S.wk && !Array.isArray(S.wk.ids)) S.wk = null;
  if (S.dl && !Array.isArray(S.dl.ids)) S.dl = null;
  if (!S.wk) S.wk = null; if (!S.dl) S.dl = null;
  return S;
}
function shopS() { const v = state.v4; if (!v.shop || !v.shop.sets) shopFix(v); return v.shop }
function shopEpoch() { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) }
function shopWeek() { return Math.max(0, Math.floor((shopEpoch() - shopS().t0) / 7)) }
function shopDaysLeft() { return 7 - (Math.max(0, shopEpoch() - shopS().t0) % 7) }
function shopRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
function shopHash(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h }
function shopRank() { const sp = shopS().spent; let r = 0; SHOP_RANKS.forEach((x, i) => { if (sp >= x.at) r = i }); return r }
const SHOP_POOL = Object.keys(SHOP_ITEMS).concat(Object.keys(SHOP_OUTFITS));
const shopOwned = id => state.owned.indexOf(id) >= 0;
function shopDef(id) {
  const it = SHOP_ITEMS[id];
  if (it) return { id, kind: 'item', n: it.n, e: it.e, rar: it.rar, set: it.set, price: it.price || SHOP_RAR[it.rar].p };
  const o = SHOP_OUTFITS[id];
  if (o) return { id, kind: 'outfit', n: o.name, slot: o.slot, rar: o.rar, price: o.price };
  return null;
}
function shopPreview(id, big) {
  const d = shopDef(id);
  if (d.kind === 'item') return '<span class="shem">' + d.e + '</span>';
  return '<span class="shpip">' + creatureSVG({ outfit: { [d.slot]: id }, stage: Math.min(3, state.stage || 0), m: 'happy', sl: false, dirty: false, uid: 'sh' + id + (big ? 'b' : '') }) + '</span>';
}
function catThumb(k) { return WALLS[k] ? wallThumb(k) : FLOORS[k] ? floorThumb(k) : pieceThumb(k, 'day') }

/* ---------- Ausgeben, Stempel, Rang ---------- */
function shopGift(type, why) {
  const S = shopS(); S.free[type]++;
  log('Gratis-' + SHOP_BOX[type].n + ' bekommen (' + why + ').');
}
function noteSpend(n) {
  if (!state.v4) return;
  const S = shopS(); S.spent += n;
  if (n >= 15) {
    S.stamps++;
    if (S.stamps >= SHOP_STAMPS) { S.stamps = 0; shopGift('bronze', 'Stempelkarte voll'); toast('🎟 Stempelkarte voll! Gratis-Bronze-Box im Laden.') }
  }
  const r = shopRank();
  if (r > S.rank) {
    S.rank = r; const g = SHOP_RANK_GIFT[r]; if (g) shopGift(g, 'Ladenrang');
    log('Neuer Ladenrang: ' + SHOP_RANKS[r].n + '!'); toast(SHOP_RANKS[r].e + ' Neuer Ladenrang: ' + SHOP_RANKS[r].n + '! Gratis-Box im Laden.');
  }
}
function shopPay(n) {
  if (state.stars < n) { toast('Dafür fehlen noch ' + (n - state.stars) + ' ⭐ – spielt ein Minispiel!'); return false }
  state.stars -= n; noteSpend(n); return true;
}

/* ---------- Angebote ---------- */
function weekPlan(w) {
  const r = shopRank(), p = ['c', 'c', 'r', w >= SHOP_RAR.e.wk ? 'e' : 'r'];
  if (r >= 3) p.push(w >= SHOP_RAR.l.wk ? 'l' : 'e');
  if (r >= 5) p.push(w >= SHOP_RAR.l.wk ? 'l' : 'e');
  return p;
}
function weekIds() {
  const S = shopS(), w = shopWeek();
  if (!S.wk || S.wk.n !== w) S.wk = { n: w, ids: [] };
  const plan = weekPlan(w), ids = S.wk.ids;
  while (ids.length < plan.length) {
    const i = ids.length, R = shopRng(S.seed * 7919 + w * 104729 + i * 31), r = plan[i];
    let cand = SHOP_POOL.filter(id => shopDef(id).rar === r && !shopOwned(id) && ids.indexOf(id) < 0);
    if (!cand.length) cand = SHOP_POOL.filter(id => !shopOwned(id) && ids.indexOf(id) < 0 && SHOP_RAR[shopDef(id).rar].wk <= w);
    if (!cand.length) break;
    ids.push(cand[Math.floor(R() * cand.length)]);
  }
  return ids;
}
function dealSlots() { const r = shopRank(); return 2 + (r >= 2 ? 1 : 0) + (r >= 4 ? 1 : 0) }
function dealCands() {
  const out = [];
  [FURN, WALLS, FLOORS].forEach(T => Object.keys(T).forEach(k => { const d = T[k]; if (d.price >= 12 && !d.trophy && !d.xm && isUnlocked(k) && !isOwned(k)) out.push(k) }));
  return out;
}
function dealIds() {
  const S = shopS(), key = dayKey(), n = dealSlots();
  if (!S.dl || S.dl.key !== key) S.dl = { key, ids: [] };
  const ids = S.dl.ids;
  while (ids.length < n) {
    const R = shopRng(S.seed + shopHash(key) * 17 + ids.length * 101), cand = dealCands().filter(k => ids.indexOf(k) < 0);
    if (!cand.length) break;
    ids.push(cand[Math.floor(R() * cand.length)]);
  }
  return ids;
}
const dealPrice = k => Math.round(catalogDef(k).price * (1 - SHOP_DEAL_OFF));
function priceOf(kind, id) { return kind === 'deal' ? dealPrice(id) : shopDef(id).price }
function nameOf(kind, id) { return kind === 'deal' ? catalogDef(id).name : shopDef(id).n }

/* ---------- Sammelserien ---------- */
function checkSets() {
  const S = shopS(), done = [];
  Object.keys(SHOP_SETS).forEach(s => {
    if (S.sets[s]) return; const st = SHOP_SETS[s];
    if (st.items.every(shopOwned)) { S.sets[s] = now(); addStars(st.bonus); log('Serie komplett: ' + st.n + '! +' + st.bonus + ' ⭐'); toast('🧩 Serie komplett: ' + st.n + '! +' + st.bonus + ' ⭐'); done.push(st) }
  });
  return done;
}
const setCount = s => SHOP_SETS[s].items.filter(shopOwned).length;

/* Etwas aus dem Laden bekommen (gekauft, gezogen, gewonnen) */
function shopGain(id) {
  const d = shopDef(id);
  if (d.kind === 'item') addItem(id);
  else { if (!shopOwned(id)) state.owned.push(id); state.v4.outfit[d.slot] = id }
  return checkSets();
}

/* ---------- Kauf ---------- */
function shopBuy(kind, id) {
  if (kind === 'deal') {
    if (isOwned(id)) return null; const p = dealPrice(id);
    if (!shopPay(p)) return null;
    state.owned.push(id); log(kid() + ' hat im Laden „' + catalogDef(id).name + '“ gekauft (Tagesangebot).');
  } else {
    if (shopOwned(id)) return null; const d = shopDef(id);
    if (!shopPay(d.price)) return null;
    log(kid() + ' hat im Laden „' + d.n + '“ gekauft.');
  }
  const S = shopS(); S.buys++; track('shopbuy');
  const sets = kind === 'deal' ? [] : shopGain(id);
  if (S.wish === id) { S.wish = ''; S.wishNote = '' }
  checkProgress(); render();
  return { sets };
}

/* ---------- Boosts ---------- */
function shopBoostUse() { const S = shopS(); if (S.inv.boost > 0) { S.inv.boost--; return true } return false }
function shopShieldUse(n) { const S = shopS(); if (S.inv.shield >= n) { S.inv.shield -= n; return true } return false }
function buyCons(t) {
  const S = shopS();
  if (t === 'shield') {
    if (S.inv.shield >= SHOP_SHIELD.max) { toast('Ihr habt schon ' + SHOP_SHIELD.max + ' Serien-Schutz.'); return false }
    if (!shopPay(SHOP_SHIELD.price)) return false; S.inv.shield++; log(kid() + ' hat einen Serien-Schutz gekauft.');
  } else {
    if (S.inv.boost >= SHOP_BOOST.max) { toast('Der Sternen-Doppel-Vorrat ist voll.'); return false }
    if (!shopPay(SHOP_BOOST.price)) return false; S.inv.boost = Math.min(SHOP_BOOST.max, S.inv.boost + SHOP_BOOST.charges); log(kid() + ' hat Sternen-Doppel gekauft.');
  }
  S.buys++; track('shopbuy'); checkProgress(); render(); return true;
}

/* ---------- Überraschungsboxen ---------- */
const boxesToday = () => { const b = shopS().bx; return b.day === dayKey() ? b.n : 0 };
const boxPrice = t => Math.round(SHOP_BOX[t].price * (1 + .5 * boxesToday()));
function boxOddsText(t) {
  const w = shopWeek(), o = SHOP_BOX[t].odds, ok = Object.keys(o).filter(r => o[r] > 0 && SHOP_RAR[r].wk <= w), tot = ok.reduce((a, r) => a + o[r], 0);
  return ok.map(r => '<span class="shrar r-' + r + '">' + SHOP_RAR[r].n + ' ' + Math.round(o[r] / tot * 100) + ' %</span>').join(' ');
}
function rollBox(t) {
  const S = shopS(), w = shopWeek(), o = SHOP_BOX[t].odds, ok = ['c', 'r', 'e', 'l'].filter(r => o[r] > 0 && SHOP_RAR[r].wk <= w);
  let rar;
  if (S.pity >= SHOP_PITY && ok.indexOf('e') >= 0) rar = 'e';
  else { const tot = ok.reduce((a, r) => a + o[r], 0); let x = Math.random() * tot; rar = ok[0]; for (const r of ok) { if (x < o[r]) { rar = r; break } x -= o[r] } }
  S.pity = (rar === 'e' || rar === 'l') ? 0 : S.pity + 1;
  const pool = SHOP_POOL.filter(id => shopDef(id).rar === rar);
  let id = pick(pool); if (shopOwned(id)) id = pick(pool);
  return id;
}
function openBox(t) {
  const S = shopS(), B = SHOP_BOX[t];
  if (shopRank() < B.rank) { toast('🔒 Diese Box gibt es ab Ladenrang ' + SHOP_RANKS[B.rank].n + '.'); return }
  const free = S.free[t] > 0;
  if (!free) {
    if (boxesToday() >= SHOP_BOX_DAY_MAX) { toast('Für heute reicht es mit den Boxen. Morgen gibt es wieder welche!'); return }
    if (!shopPay(boxPrice(t))) return;
    S.bx = { day: dayKey(), n: boxesToday() + 1 };
  } else S.free[t]--;
  const id = rollBox(t), d = shopDef(id), dupe = shopOwned(id);
  let back = 0, sets = [];
  if (dupe) { back = Math.max(1, Math.round(d.price * SHOP_DUPE_BACK)); addStars(back) } else sets = shopGain(id);
  S.buys++; track('box');
  log(kid() + ' hat eine ' + B.n + ' geöffnet: ' + (d.e || '👕') + ' ' + d.n + (dupe ? ' (doppelt, +' + back + ' ⭐)' : '') + '.');
  checkProgress(); render();
  const setLine = d.set ? '<p class="notice">Serie ' + esc(SHOP_SETS[d.set].n) + ': ' + setCount(d.set) + ' von ' + SHOP_SETS[d.set].items.length + '</p>' : '';
  ov('<div class="result shbox"><div class="shshake">' + B.e + '</div><div class="shreveal"><span class="shrar big r-' + d.rar + '">' + SHOP_RAR[d.rar].n + '</span><div class="shbig">' + shopPreview(id, true) + '</div><h2>' + esc(d.n) + '</h2>'
    + (dupe ? '<p><b>Doppelt!</b> Das hattet ihr schon. Zum Trost gibt es ✨ ' + back + ' ⭐ zurück.</p>' : '<p><b>NEU! 🎉</b>' + (d.kind === 'outfit' ? ' Pip trägt es gleich.' : ' Es steht jetzt in Pips Zimmer, wenn noch Platz ist.') + '</p>')
    + sets.map(s => '<p class="shsetdone">🧩 Serie komplett: ' + esc(s.n) + '! +' + s.bonus + ' ⭐</p>').join('') + setLine
    + '<button class="bigbtn" data-sho="box:' + t + '">Noch eine Box</button><button class="bigbtn ghost" data-sho="close">Fertig</button></div></div>');
  $('ovWho').textContent = '🏪 Laden'; $('ovBody').onclick = shopOv;
  queueAnim(d.rar === 'l' || d.rar === 'e' ? 'tada' : 'hop');
}
function boxInfo(t) {
  const S = shopS(), B = SHOP_BOX[t], free = S.free[t] > 0, lock = shopRank() < B.rank;
  const left = SHOP_BOX_DAY_MAX - boxesToday();
  ov('<h2>' + B.e + ' ' + B.n + '</h2><div class="shbig"><span class="shem">' + B.e + '</span></div><p>Darin steckt eine Überraschung aus dem Laden. Das sind die Chancen:</p><p>' + boxOddsText(t) + '</p>'
    + '<p class="notice">Doppeltes gibt ' + Math.round(SHOP_DUPE_BACK * 100) + ' % des Preises in ⭐ zurück. Nach ' + SHOP_PITY + ' Boxen ohne Episches kommt garantiert eins.</p>'
    + (lock ? '<p class="notice">🔒 Ab Ladenrang ' + SHOP_RANKS[B.rank].e + ' ' + SHOP_RANKS[B.rank].n + '.</p>'
      : free ? '<button class="bigbtn" data-sho="box:' + t + '">🎟 Gratis öffnen!</button>'
        : left <= 0 ? '<p class="notice">Für heute sind die Boxen aus. Morgen gibt es wieder welche!</p>'
          : '<button class="bigbtn' + (state.stars < boxPrice(t) ? ' off' : '') + '" data-sho="box:' + t + '">Öffnen · ⭐ ' + boxPrice(t) + '</button><p class="notice">Heute noch ' + left + ' von ' + SHOP_BOX_DAY_MAX + '. Jede weitere am Tag kostet mehr.</p>')
    + '<button class="bigbtn ghost" data-sho="shop">Zurück zum Laden</button>');
  $('ovWho').textContent = '🏪 Laden'; $('ovBody').onclick = shopOv;
}

/* ---------- Glücksrad ---------- */
const wheelReady = () => shopS().wheel !== dayKey();
function spinWheel() {
  const S = shopS(); if (!wheelReady()) { toast('Heute habt ihr schon gedreht. Morgen wieder!'); return }
  S.wheel = dayKey();
  const tot = SHOP_WHEEL.reduce((a, x) => a + x.w, 0); let x = Math.random() * tot, pz = SHOP_WHEEL[0];
  for (const p of SHOP_WHEEL) { if (x < p.w) { pz = p; break } x -= p.w }
  let txt;
  if (pz.t === 's') { addStars(pz.v); txt = '<b>⭐ ' + pz.v + '</b>' }
  else if (pz.t === 'shield') { if (S.inv.shield < SHOP_SHIELD.max) { S.inv.shield++; txt = '<b>🛡 Serien-Schutz!</b>' } else { addStars(5); txt = '<b>⭐ 5</b> (der Serien-Schutz ist schon voll)' } }
  else { shopGift('bronze', 'Glücksrad'); txt = '<b>🎟 Gratis-Bronze-Box!</b>' }
  track('wheel'); log(kid() + ' hat am Glücksrad gedreht: ' + txt.replace(/<[^>]+>/g, '') + '.'); checkProgress(); render();
  ov('<div class="result"><h2>🎡 Glücksrad</h2><div class="shwheel2"><span class="shspin">🎡</span></div><div class="shreveal2"><p class="shprize">' + txt + '</p><p class="notice">Morgen dürft ihr wieder drehen.</p><button class="bigbtn" data-sho="shop">Super!</button></div></div>');
  $('ovWho').textContent = '🏪 Laden'; $('ovBody').onclick = shopOv;
  queueAnim('hop');
}

/* ---------- Details ---------- */
function shopDetail(kind, id, msg) {
  const S = shopS(), own = kind === 'deal' ? isOwned(id) : shopOwned(id), price = priceOf(kind, id), name = nameOf(kind, id);
  let h = '<h2>' + esc(name) + '</h2>';
  let prev, rar = '', set = '';
  if (kind === 'deal') { prev = '<div class="shthumb big">' + catThumb(id) + '</div>'; rar = '<span class="shrar">Tagesangebot -' + Math.round(SHOP_DEAL_OFF * 100) + ' %</span>' }
  else { const d = shopDef(id); prev = '<div class="shbig">' + shopPreview(id, true) + '</div>'; rar = '<span class="shrar r-' + d.rar + '">' + SHOP_RAR[d.rar].n + '</span>'; if (d.set) set = '<p class="notice">Serie ' + esc(SHOP_SETS[d.set].n) + ': ' + setCount(d.set) + ' von ' + SHOP_SETS[d.set].items.length + ' (Bonus ⭐ ' + SHOP_SETS[d.set].bonus + ')</p>' }
  h += rar + prev + (msg || '') + set;
  if (own) {
    h += '<p><b>✓ Gehört euch.</b></p>';
    if (kind === 'item' || (kind === 'deal')) h += '<button class="bigbtn" data-sho="room">🏠 Zimmer gestalten</button>';
    else h += '<button class="bigbtn" data-sho="ward">👕 Kleiderschrank</button>';
  } else {
    const was = kind === 'deal' ? '<s>⭐ ' + catalogDef(id).price + '</s> ' : '';
    h += '<p class="shprice">' + was + '⭐ ' + price + '</p><p class="notice">Ihr habt ⭐ ' + state.stars + '.</p>';
    h += '<button class="bigbtn' + (state.stars < price ? ' off' : '') + '" data-sho="buy:' + kind + ':' + id + '">Kaufen</button>';
    h += '<button class="bigbtn ghost" data-sho="wish:' + id + '">' + (S.wish === id ? '🎯 Vom Wunschzettel nehmen' : '🎯 Auf den Wunschzettel') + '</button>';
  }
  h += '<button class="bigbtn ghost" data-sho="shop">Zurück zum Laden</button>';
  ov(h); $('ovWho').textContent = '🏪 Laden'; $('ovBody').onclick = shopOv;
}
function consDetail(t) {
  const S = shopS(), sh = t === 'shield', P = sh ? SHOP_SHIELD : SHOP_BOOST;
  ov('<h2>' + (sh ? '🛡 Serien-Schutz' : '✨ Sternen-Doppel') + '</h2><div class="shbig"><span class="shem">' + (sh ? '🛡' : '✨') + '</span></div>'
    + (sh ? '<p>Wenn ihr mal einen Tag nicht spielt, rettet der Schutz eure Serie (Tage in Folge). Er wird automatisch benutzt.</p><p class="notice">Ihr habt ' + S.inv.shield + ' von höchstens ' + P.max + '.</p>'
      : '<p>Die nächsten ' + P.charges + ' Minispiele bringen doppelt so viele Sterne.</p><p class="notice">Ihr habt noch ' + S.inv.boost + ' von höchstens ' + P.max + ' Spielen mit Doppel.</p>')
    + '<p class="shprice">⭐ ' + P.price + '</p><button class="bigbtn' + (state.stars < P.price ? ' off' : '') + '" data-sho="cons:' + t + '">Kaufen</button><button class="bigbtn ghost" data-sho="shop">Zurück zum Laden</button>');
  $('ovWho').textContent = '🏪 Laden'; $('ovBody').onclick = shopOv;
}
function setDetail(s) {
  const st = SHOP_SETS[s], wk = weekIds();
  ov('<h2>' + st.e + ' ' + esc(st.n) + '</h2><p>Sammelt alle ' + st.items.length + ' Teile und bekommt ⭐ ' + st.bonus + ' Bonus.' + (shopS().sets[s] ? ' <b>✓ Komplett!</b>' : '') + '</p><div class="shsetlist">'
    + st.items.map(k => { const d = shopDef(k), own = shopOwned(k); return '<div class="shsetrow' + (own ? ' own' : '') + '"><span class="shem small">' + (own ? d.e : '❔') + '</span><span><b>' + (own ? esc(d.n) : '???') + '</b><br><span class="shrar r-' + d.rar + '">' + SHOP_RAR[d.rar].n + '</span>' + (!own && wk.indexOf(k) >= 0 ? ' <span class="shnew">diese Woche im Laden</span>' : '') + '</span></div>' }).join('')
    + '</div><p class="notice">Die Teile gibt es in den Wochenangeboten und in den Überraschungsboxen.</p><button class="bigbtn ghost" data-sho="shop">Zurück zum Laden</button>');
  $('ovWho').textContent = '🏪 Laden'; $('ovBody').onclick = shopOv;
}
function shopOv(e) {
  const b = e.target.closest && e.target.closest('[data-sho]'); if (!b) return;
  const a = b.dataset.sho.split(':'), S = shopS();
  if (a[0] === 'close' || a[0] === 'shop') { closeOv(); const t = document.querySelector('.tab[data-tab=shop]'); if (t && !document.getElementById('shopPanel').classList.contains('active')) t.click(); return }
  if (a[0] === 'room') { closeOv(); openRoomEdit(); return }
  if (a[0] === 'ward') { closeOv(); openWardrobe(); return }
  if (a[0] === 'buy') { const r = shopBuy(a[1], a[2]); if (r) { shopDetail(a[1], a[2], '<p class="shdone">🎉 Gekauft!' + (a[1] === 'item' && SHOP_OUTFITS[a[2]] ? ' Pip trägt es gleich.' : '') + '</p>' + r.sets.map(s => '<p class="shsetdone">🧩 Serie komplett: ' + esc(s.n) + '! +' + s.bonus + ' ⭐</p>').join('')); queueAnim('hop') } return }
  if (a[0] === 'wish') { S.wish = S.wish === a[1] ? '' : a[1]; S.wishNote = ''; save(); const kind = SHOP_POOL.indexOf(a[1]) >= 0 ? 'item' : 'deal'; shopDetail(kind, a[1]); return }
  if (a[0] === 'cons') { if (buyCons(a[1])) consDetail(a[1]); return }
  if (a[0] === 'box') { openBox(a[1]) }
}

/* ---------- Anzeige ---------- */
function shopNews() { const S = shopS(); return wheelReady() || S.seenDay !== dayKey() || S.seenWk !== shopWeek() }
function shopSeen() { const S = shopS(); S.seenDay = dayKey(); S.seenWk = shopWeek() }
function wishInfo() {
  const S = shopS(), id = S.wish; if (!id) return null;
  const kind = SHOP_POOL.indexOf(id) >= 0 ? 'item' : 'deal';
  if (kind === 'deal' && !catalogDef(id)) return null;
  if ((kind === 'item' ? shopOwned(id) : isOwned(id))) { S.wish = ''; return null }
  return { id, kind, name: kind === 'item' ? shopDef(id).n : catalogDef(id).name, price: kind === 'item' ? shopDef(id).price : catalogDef(id).price };
}
function shopCard(kind, id, extra) {
  const own = kind === 'deal' ? isOwned(id) : shopOwned(id), price = priceOf(kind, id), d = kind === 'deal' ? null : shopDef(id);
  const wish = shopS().wish === id;
  return '<button type="button" class="shcard' + (own ? ' own' : '') + (!own && state.stars < price ? ' far' : '') + (d ? ' r-' + d.rar : ' deal') + '" data-sh="' + kind + ':' + id + '">'
    + (kind === 'deal' ? '<div class="shthumb">' + catThumb(id) + '</div>' : '<div class="shthumb">' + shopPreview(id) + '</div>')
    + '<b class="nm">' + esc(nameOf(kind, id)) + '</b>'
    + (d ? '<span class="shrar r-' + d.rar + '">' + SHOP_RAR[d.rar].n + '</span>' : '<span class="shrar">-' + Math.round(SHOP_DEAL_OFF * 100) + ' %</span>')
    + '<span class="shpr">' + (own ? '✓ gehört euch' : (kind === 'deal' ? '<s>' + catalogDef(id).price + '</s> ' : '') + '⭐ ' + price) + '</span>'
    + (wish && !own ? '<span class="shwish">🎯</span>' : '') + (extra || '') + '</button>';
}
function renderShop(force) {
  const panel = document.getElementById('shopPanel'), tab = document.querySelector('.tab[data-tab=shop]');
  if (!panel || !state.v4) return;
  if (tab) tab.classList.toggle('dot', uiOn('shop') && state.hatched && shopNews() && !panel.classList.contains('active'));
  if (!force && !panel.classList.contains('active')) return;
  const body = document.getElementById('shopBody');
  if (!state.hatched) { body.innerHTML = '<p class="notice">Sobald Pip geschlüpft ist, öffnet hier der Laden.</p>'; return }
  const S = shopS(), r = shopRank(), R = SHOP_RANKS[r], nx = SHOP_RANKS[r + 1], w = shopWeek(), left = shopDaysLeft();
  if (panel.classList.contains('active')) shopSeen();
  let h = '<div class="card shhead"><div class="shbal">⭐ ' + state.stars + '</div>';
  h += '<div class="shrank"><b>' + R.e + ' ' + R.n + '</b>' + (nx ? '<span class="notice"> · noch ⭐ ' + (nx.at - S.spent) + ' ausgeben bis ' + nx.e + ' ' + nx.n + '</span>' : '<span class="notice"> · höchster Rang!</span>') + '</div>';
  h += pbar(nx ? (S.spent - R.at) / (nx.at - R.at) : 1);
  h += '<div class="shstamps"><span>🎟 Stempelkarte (ab ⭐ 15 pro Kauf):</span>' + Array.from({ length: SHOP_STAMPS }, (_, i) => '<i class="st' + (i < S.stamps ? ' on' : '') + '"></i>').join('') + '<span class="notice">' + SHOP_STAMPS + ' = Gratis-Box</span></div>';
  const wi = wishInfo();
  if (wi) h += '<div class="shwishbar"><b>🎯 Wunsch: ' + esc(wi.name) + '</b><span class="notice"> ' + Math.min(state.stars, wi.price) + ' von ' + wi.price + ' ⭐</span>' + pbar(state.stars / wi.price) + '</div>';
  h += '</div>';
  /* Glücksrad */
  h += '<div class="card shwheel"><span class="shwi">🎡</span><div><b>Glücksrad</b><br><span class="notice">' + (wheelReady() ? 'Einmal am Tag gratis drehen!' : 'Heute schon gedreht. Morgen wieder!') + '</span></div><button class="bigbtn' + (wheelReady() ? '' : ' off') + '" data-sh="wheel">' + (wheelReady() ? 'Drehen' : '✓') + '</button></div>';
  /* Tagesangebote */
  const dl = dealIds();
  h += '<div class="card"><h3>🏷 Tagesangebote <span class="notice">-' + Math.round(SHOP_DEAL_OFF * 100) + ' % · nur heute</span></h3>';
  h += dl.length ? '<div class="shgrid">' + dl.map(k => shopCard('deal', k)).join('') + '</div>' : '<p class="notice">Im Zimmer-Katalog ist gerade nichts Neues zu haben. Schaut morgen wieder rein!</p>';
  h += '</div>';
  /* Wochenangebote */
  const wk = weekIds();
  h += '<div class="card"><h3>🆕 Neu diese Woche <span class="notice">· ' + (left <= 1 ? '<b class="shlast">Letzter Tag!</b>' : 'noch ' + left + ' Tage') + '</span></h3>';
  h += wk.length ? '<div class="shgrid">' + wk.map(k => shopCard('item', k)).join('') + '</div>' : '<p class="notice">Ihr habt alles aus dieser Woche. Wow!</p>';
  h += '<p class="notice">Jede Woche kommt eine neue Auswahl. Was ihr verpasst, kommt später oft wieder, auch in den Boxen. Ab Woche ' + SHOP_RAR.e.wk + ' gibt es Epische, ab Woche ' + SHOP_RAR.l.wk + ' Legendäre. Ihr seid in Woche ' + (w + 1) + '.</p></div>';
  /* Boxen */
  const left0 = SHOP_BOX_DAY_MAX - boxesToday();
  h += '<div class="card"><h3>🎁 Überraschungsboxen</h3>';
  Object.keys(SHOP_BOX).forEach(t => {
    const B = SHOP_BOX[t], lock = r < B.rank, fr = S.free[t];
    h += '<button type="button" class="shrow' + (lock ? ' lock' : '') + '" data-sh="box:' + t + '"><span class="shem" style="background:' + B.col + '">' + B.e + '</span><span class="shtx"><b>' + B.n + '</b><br><span class="notice">' + (lock ? '🔒 ab ' + SHOP_RANKS[B.rank].n : 'Chancen ansehen und öffnen') + '</span></span><span class="shpr">' + (fr ? '🎟 ×' + fr : '⭐ ' + boxPrice(t)) + '</span></button>';
  });
  h += '<p class="notice">Heute noch ' + Math.max(0, left0) + ' von ' + SHOP_BOX_DAY_MAX + ' bezahlten Boxen. Gratis-Boxen gibt es für volle Stempelkarten und Rangaufstiege.</p></div>';
  /* Boosts */
  h += '<div class="card"><h3>⚡ Boosts</h3>';
  h += '<button type="button" class="shrow" data-sh="cons:shield"><span class="shem" style="background:#cfe6f5">🛡</span><span class="shtx"><b>Serien-Schutz</b><br><span class="notice">Rettet die Serie. Ihr habt ' + S.inv.shield + '.</span></span><span class="shpr">⭐ ' + SHOP_SHIELD.price + '</span></button>';
  h += '<button type="button" class="shrow" data-sh="cons:boost"><span class="shem" style="background:#fbe9b0">✨</span><span class="shtx"><b>Sternen-Doppel</b><br><span class="notice">' + SHOP_BOOST.charges + ' Spiele doppelte ⭐. Noch ' + S.inv.boost + ' Spiele.</span></span><span class="shpr">⭐ ' + SHOP_BOOST.price + '</span></button></div>';
  /* Serien */
  h += '<div class="card"><h3>🧩 Sammelserien</h3>';
  Object.keys(SHOP_SETS).forEach(s => {
    const st = SHOP_SETS[s], n = setCount(s), full = !!S.sets[s];
    h += '<button type="button" class="shrow' + (full ? ' own' : '') + '" data-sh="set:' + s + '"><span class="shem small">' + st.e + '</span><span class="shtx"><b>' + esc(st.n) + '</b><br><span class="shmini">' + st.items.map(k => shopOwned(k) ? SHOP_ITEMS[k].e : '<i>·</i>').join(' ') + '</span></span><span class="shpr">' + (full ? '✓' : n + '/' + st.items.length) + '</span></button>';
  });
  h += '<p class="notice">Komplette Serien bringen ⭐ Bonus und Erfolge.</p></div>';
  /* Zimmer */
  h += '<div class="card"><h3>🏠 Weitere Sachen</h3><div class="shlinks"><button type="button" class="bigbtn" data-sh="room">🏠 Möbel und Wände</button><button type="button" class="bigbtn" data-sh="ward">👕 Kleiderschrank</button></div><p class="notice">Möbel, Wände und Böden kauft ihr im Zimmer-Editor, Weihnachtskleidung im Kleiderschrank. Jeder Einkauf zählt für Rang und Stempel.</p></div>';
  body.innerHTML = h;
}
function shopTap(e) {
  const b = e.target.closest && e.target.closest('[data-sh]'); if (!b) return;
  const a = b.dataset.sh.split(':'); if (!state.hatched) return;
  if (a[0] === 'wheel') { spinWheel(); return }
  if (a[0] === 'room') { openRoomEdit(); return }
  if (a[0] === 'ward') { openWardrobe(); return }
  if (a[0] === 'box') { boxInfo(a[1]); return }
  if (a[0] === 'cons') { consDetail(a[1]); return }
  if (a[0] === 'set') { setDetail(a[1]); return }
  if (a[0] === 'item' || a[0] === 'deal') shopDetail(a[0], a[1]);
}
/* Wunschzettel-Meldung, wenn das Geld reicht */
function shopTick() {
  if (!state.hatched) return; const S = shopS(), wi = wishInfo();
  if (wi && state.stars >= wi.price && S.wishNote !== wi.id) { S.wishNote = wi.id; toast('🎯 Genug ⭐ für euren Wunsch: ' + wi.name + '!') }
}

/* Erfolge für den Laden */
tier('shopbuy', '🏪', 'Shopper', '# Sachen im Laden kaufen', cnt('shopbuy'), [3, 10, 30, 80], [5, 12, 30, 60]);
tier('box', '📦', 'Box-Öffner', '# Überraschungsboxen öffnen', cnt('box'), [3, 15, 40], [6, 18, 40]);
tier('wheel', '🎡', 'Glückskind', '# Mal am Glücksrad drehen', cnt('wheel'), [3, 14, 40], [5, 15, 35]);
tier('shset', '🧩', 'Serienmeister', '# Sammelserien komplettieren', () => Object.keys(shopS().sets).length, [1, 3, 6], [15, 40, 100]);
tier('shrank', '🏅', 'Ladenrang', 'Den Ladenrang # erreichen', () => shopRank(), [1, 2, 3, 4, 5], [5, 10, 20, 40, 80]);
tier('shield', '🛡', 'Serienretter', 'Die Serie # Mal mit dem Schutz retten', cnt('shield'), [1, 5], [8, 25]);

const SHOP_CSS = `
.tab{position:relative}.tab.dot::after{content:"";position:absolute;top:4px;right:calc(50% - 20px);width:10px;height:10px;border-radius:50%;background:#ef5b5b;border:2px solid #fff}
.shhead{background:linear-gradient(135deg,#fff7de,#f1fbf4)}
.shbal{font-size:30px;font-weight:900;color:#a07a12}
.shrank{margin:4px 0 6px}
.shstamps{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-top:8px;font-size:12px;font-weight:700;color:var(--muted)}
.shstamps .st{width:15px;height:15px;border-radius:50%;border:2px solid #d9c27a;background:#fff;display:inline-block}.shstamps .st.on{background:#f5c43a;border-color:#e0a21a}
.shwishbar{margin-top:10px}
.shwheel{display:flex;align-items:center;gap:12px}.shwheel .bigbtn{margin:0 0 0 auto;padding:11px 18px}.shwi{font-size:34px}
.bigbtn.off{opacity:.5}.bigbtn.ghost{background:#eef3ef}
.card h3{margin:0 0 10px;font-size:16px}.card h3 .notice{font-weight:600}
.shgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:9px}
.shcard{position:relative;background:#fff;border:2px solid #e7eee8;border-radius:16px;padding:8px 6px 9px;display:flex;flex-direction:column;align-items:center;gap:3px;color:var(--ink);text-align:center;min-width:0}
.shcard .nm{font-size:13px;line-height:1.15;word-break:break-word}
.shcard.own{background:#eef7f0;opacity:.8}.shcard.far .shpr{color:#b0897a}
.shcard.r-c{border-color:#cfdcd3}.shcard.r-r{border-color:#a9d0ec}.shcard.r-e{border-color:#cdb4ec}.shcard.r-l{border-color:#f0cf7a;background:#fffaec}
.shcard.deal{border-color:#f3c3a4}
.shthumb{width:100%;height:58px;display:flex;align-items:center;justify-content:center;overflow:hidden}.shthumb.big{height:110px;margin:8px 0}.shthumb.big .th{height:100%}
.shem{font-size:32px;line-height:1;display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:14px;background:#f3f6f3}
.shem.small{font-size:24px;width:40px;height:40px}
.shpip{display:block;width:62px;height:56px}.shpip svg{width:100%;height:100%;display:block}
.shbig{display:flex;justify-content:center;margin:10px 0}.shbig .shem{font-size:56px;width:96px;height:96px;border-radius:24px}.shbig .shpip{width:130px;height:116px}
.shrar{display:inline-block;font-size:11px;font-weight:800;border-radius:9px;padding:1px 7px;background:#eef3ef;color:#5d7367}
.shrar.r-c{background:#e3ece6;color:#5f8470}.shrar.r-r{background:#dcecf8;color:#2f77ab}.shrar.r-e{background:#eadcf8;color:#7d4fb5}.shrar.r-l{background:#fbebbb;color:#a07408}
.shrar.big{font-size:14px;padding:3px 12px}
.shpr{font-weight:800;color:#a07a12;font-size:13px;white-space:nowrap}.shpr s{color:#aaa;font-weight:600}
.shwish{position:absolute;top:3px;right:5px;font-size:15px}
.shlast{color:#d9534f}
.shrow{display:flex;align-items:center;gap:10px;width:100%;background:#fff;border:2px solid #e7eee8;border-radius:16px;padding:8px 10px;margin-bottom:8px;color:var(--ink);text-align:left}
.shrow .shtx{flex:1;min-width:0;font-size:14px;line-height:1.25}.shrow.lock{opacity:.55}.shrow.own{background:#eef7f0}
.shmini{letter-spacing:2px;font-size:17px}.shmini i{color:#c8d3cb;font-style:normal}
.shlinks{display:flex;flex-wrap:wrap;gap:8px}.shlinks .bigbtn{margin:0;flex:1;font-size:14px;padding:11px 8px}
.shprice{font-size:26px;font-weight:900;color:#a07a12;margin:8px 0 2px}.shprice s{font-size:16px;color:#aaa}
.shdone{font-size:18px;font-weight:800;color:#3f8a5c}.shsetdone{background:#fff4c9;border-radius:12px;padding:8px;font-weight:800}
.shnew{font-size:11px;font-weight:800;color:#3f8a5c}
.shsetlist{display:grid;gap:7px;margin:10px 0}.shsetrow{display:flex;align-items:center;gap:10px;background:#fff;border-radius:14px;padding:6px 10px;text-align:left;font-size:14px;opacity:.75}.shsetrow.own{opacity:1;background:#eef7f0}
.shbox{position:relative;min-height:240px}.shshake{position:absolute;left:0;right:0;top:30px;font-size:84px;line-height:1.1;animation:shshake .9s ease-in-out both;transform-origin:50% 80%;pointer-events:none}
.shreveal{animation:shrev .6s .9s both}
.shwheel2{font-size:84px;line-height:1.2}.shspin{display:inline-block;animation:shspin 1.5s cubic-bezier(.2,.7,.3,1) both}
.shreveal2{animation:shrev .5s 1.5s both}.shprize{font-size:26px;margin:10px 0}
@keyframes shshake{0%{transform:rotate(0)}15%{transform:rotate(-10deg) scale(1.05)}30%{transform:rotate(9deg) scale(1.08)}45%{transform:rotate(-8deg) scale(1.1)}60%{transform:rotate(7deg) scale(1.12)}80%{transform:rotate(0) scale(1.25);opacity:1}100%{transform:scale(.2);opacity:0}}
@keyframes shrev{0%{opacity:0;transform:scale(.7) translateY(14px)}100%{opacity:1;transform:none}}
@keyframes shspin{0%{transform:rotate(0)}100%{transform:rotate(1080deg)}}
@media (prefers-reduced-motion:reduce){.shshake{animation:none;display:none}.shreveal,.shreveal2{animation:none}.shspin{animation:none}}
`;
function shopInit() {
  const st = document.createElement('style'); st.textContent = SHOP_CSS; document.head.appendChild(st);
  const b = document.getElementById('shopBody'); if (b) b.addEventListener('click', shopTap);
  const tab = document.querySelector('.tab[data-tab=shop]');
  if (tab) tab.addEventListener('click', () => { setTimeout(() => { shopSeen(); renderShop(true); save() }, 0) });
  const chip = document.getElementById('starChip');
  if (chip) { chip.style.cursor = 'pointer'; chip.addEventListener('click', () => { if (tab && tab.style.display !== 'none' && state.hatched) tab.click() }) }
}
