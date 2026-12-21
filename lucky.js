/* lucky.js – Glücksrad und Überraschungsboxen (bewusst klein gehalten).

   Glücksrad: einmal am Tag gratis, bringt 1 bis 15 Sterne.
   Überraschungsbox: kostet LUCKY_BOX_PRICE Sterne, höchstens LUCKY_BOX_MAX am Tag. Die Chancen stehen offen im Spiel (LUCKY_BOX).
   Alles steht in state.v4.lucky. Dazu gibt es drei Erfolge (Glückskind, Box-Öffner, Glückspilz).
   Zum Anpassen: LUCKY_WHEEL (w = Gewicht, v = Sterne), LUCKY_BOX, LUCKY_BOX_PRICE, LUCKY_BOX_MAX. */

const LUCKY_BOX_PRICE = 30;
const LUCKY_BOX_MAX = 3;
const LUCKY_WHEEL = [{ w: 30, v: 1 }, { w: 26, v: 2 }, { w: 20, v: 3 }, { w: 14, v: 5 }, { w: 7, v: 8 }, { w: 3, v: 15 }];
/* Preise der Box: t = Art, w = Chance in Prozent */
const LUCKY_BOX = [
  { t: 'small', w: 45, n: 'Ein paar Sterne (12 bis 24 ⭐)' },
  { t: 'mid', w: 30, n: 'Viele Sterne (25 bis 45 ⭐)' },
  { t: 'find', w: 15, n: 'Ein Fundstück fürs Sammelalbum' },
  { t: 'treasure', w: 7, n: 'Ein kleiner Schatz fürs Zimmer' },
  { t: 'jackpot', w: 3, n: 'Jackpot (90 ⭐)' }
];

function luckyS() {
  const v = state.v4; if (!v.lucky || typeof v.lucky !== 'object') v.lucky = {};
  const L = v.lucky; if (typeof L.wheel !== 'string') L.wheel = '';
  if (!L.bx || typeof L.bx !== 'object') L.bx = { day: '', n: 0 };
  return L;
}
const luckyWheelReady = () => luckyS().wheel !== dayKey();
const luckyBoxesLeft = () => { const b = luckyS().bx; return LUCKY_BOX_MAX - (b.day === dayKey() ? b.n : 0) };

function openLucky() {
  if (!state.hatched) return;
  const ready = luckyWheelReady(), left = luckyBoxesLeft();
  ov('<h2>🎁 Glück und Überraschungen</h2>'
    + '<div class="lkcard"><span class="lkem">🎡</span><div><b>Glücksrad</b><br><span class="notice">' + (ready ? 'Einmal am Tag gratis drehen!' : 'Heute schon gedreht. Morgen wieder!') + '</span></div><button class="bigbtn' + (ready ? '' : ' off') + '" data-lk="wheel">' + (ready ? 'Drehen' : '✓') + '</button></div>'
    + '<div class="lkcard"><span class="lkem">🎁</span><div><b>Überraschungsbox</b><br><span class="notice">⭐ ' + LUCKY_BOX_PRICE + ' · heute noch ' + Math.max(0, left) + ' von ' + LUCKY_BOX_MAX + '</span></div><button class="bigbtn' + (left > 0 && state.stars >= LUCKY_BOX_PRICE ? '' : ' off') + '" data-lk="box">Öffnen</button></div>'
    + '<h4>Das steckt in der Box</h4><div class="lkodds">' + LUCKY_BOX.map(x => '<div><b>' + x.w + ' %</b> ' + x.n + '</div>').join('') + '</div>'
    + '<p class="notice">Ihr habt ⭐ ' + state.stars + '. Die Box kostet mehr, als sie im Durchschnitt an Sternen bringt. Dafür sind Schätze und Jackpot drin.</p>');
  $('ovWho').textContent = '🎁 Überraschungen'; $('ovBody').onclick = luckyTap;
}
function luckyTap(e) {
  const b = e.target.closest && e.target.closest('[data-lk]'); if (!b) return;
  const a = b.dataset.lk;
  if (a === 'wheel') spinWheel(); else if (a === 'box') openBox(); else if (a === 'menu') openLucky(); else if (a === 'close') closeOv();
}
function luckyResult(title, em, body, again) {
  ov('<div class="result"><h2>' + title + '</h2><div class="lkstage"><span class="lkspin">' + em + '</span></div><div class="lkreveal">' + body
    + (again ? '<button class="bigbtn" data-lk="menu">Weiter</button>' : '') + '<button class="bigbtn ghost" data-lk="close">Fertig</button></div></div>');
  $('ovWho').textContent = '🎁 Überraschungen'; $('ovBody').onclick = luckyTap;
}
function spinWheel() {
  const L = luckyS(); if (!luckyWheelReady()) { toast('Heute habt ihr schon gedreht. Morgen wieder!'); return }
  L.wheel = dayKey();
  const tot = LUCKY_WHEEL.reduce((a, x) => a + x.w, 0); let x = Math.random() * tot, pz = LUCKY_WHEEL[0];
  for (const p of LUCKY_WHEEL) { if (x < p.w) { pz = p; break } x -= p.w }
  addStars(pz.v); track('wheel'); log(kid() + ' hat am Glücksrad gedreht: ' + pz.v + ' ⭐.');
  checkProgress(); render();
  luckyResult('🎡 Glücksrad', '🎡', '<p class="lkprize">⭐ ' + pz.v + '</p><p class="notice">Morgen dürft ihr wieder drehen.</p>', true);
  queueAnim('hop');
}
function openBox() {
  const L = luckyS(); if (luckyBoxesLeft() <= 0) { toast('Für heute reicht es mit den Boxen. Morgen gibt es wieder welche!'); return }
  if (state.stars < LUCKY_BOX_PRICE) { toast('Dafür fehlen noch ' + (LUCKY_BOX_PRICE - state.stars) + ' ⭐ – spielt ein Minispiel!'); return }
  state.stars -= LUCKY_BOX_PRICE; L.bx = { day: dayKey(), n: (L.bx.day === dayKey() ? L.bx.n : 0) + 1 };
  let x = Math.random() * 100, kind = LUCKY_BOX[0].t; for (const p of LUCKY_BOX) { if (x < p.w) { kind = p.t; break } x -= p.w }
  let txt = '', stars = 0, item = null;
  if (kind === 'find') {
    const pool = Object.keys(ITEMS).filter(id => ITEMS[id].find && state.owned.indexOf(id) < 0 && (ITEMS[id].fd || 1) <= dayNo() && (!ITEMS[id].xm || (xmas() && xmasReached(id))));
    if (pool.length) item = pick(pool); else kind = 'mid';
  }
  if (kind === 'treasure') {
    const pool = Object.keys(ITEMS).filter(id => ITEMS[id].price && !ITEMS[id].find && state.owned.indexOf(id) < 0 && isUnlocked(id));
    if (pool.length) item = pick(pool); else kind = 'mid';
  }
  if (item) { addItem(item); track('boxitem'); txt = '<div class="lkbig">' + ITEMS[item].e + '</div><p class="lkprize">' + esc(ITEMS[item].n) + '</p><p><b>NEU! 🎉</b> ' + (kind === 'find' ? 'Das kommt ins Sammelalbum.' : 'Es steht in Pips Zimmer, wenn noch Platz ist.') + '</p>' }
  else {
    stars = kind === 'jackpot' ? 90 : kind === 'small' ? 12 + rnd(13) : 25 + rnd(21);
    addStars(stars); txt = '<p class="lkprize">' + (kind === 'jackpot' ? '🎉 Jackpot! ' : '') + '⭐ ' + stars + '</p>'; if (kind === 'jackpot') track('boxitem');
  }
  track('box'); log(kid() + ' hat eine Überraschungsbox geöffnet: ' + (item ? ITEMS[item].n : stars + ' ⭐') + '.');
  checkProgress(); render();
  luckyResult('🎁 Überraschungsbox', '🎁', txt + '<p class="notice">Heute noch ' + Math.max(0, luckyBoxesLeft()) + ' von ' + LUCKY_BOX_MAX + ' Boxen.</p>', true);
  queueAnim(item || kind === 'jackpot' ? 'tada' : 'hop');
}
/* Beschriftung des Knopfes: zeigt, wenn das Glücksrad bereit ist */
function luckyUI() {
  const b = document.getElementById('luckyBtn'); if (!b || !state.v4) return;
  b.innerHTML = '<span class="emoji">🎁</span>Glücksrad und Boxen' + (state.hatched && luckyWheelReady() ? ' <span class="lkdot">heute gratis</span>' : '');
}

tier('wheel', '🎡', 'Glückskind', '# Mal am Glücksrad drehen', cnt('wheel'), [3, 14, 40], [5, 15, 35]);
tier('box', '🎁', 'Box-Öffner', '# Überraschungsboxen öffnen', cnt('box'), [3, 15, 40], [6, 18, 40]);
tier('boxitem', '💎', 'Glückspilz', '# Schätze oder Jackpots aus Boxen gewinnen', cnt('boxitem'), [1, 5, 15], [6, 15, 30]);

const LUCKY_CSS = `
.action.lucky{grid-column:1 / -1;background:#fde8f0;display:flex;align-items:center;justify-content:center;gap:10px;font-size:15px}.action.lucky .emoji{margin:0}
.lkdot{font-size:11px;font-weight:800;background:#ef7a9a;color:#fff;border-radius:9px;padding:2px 8px}
.lkcard{display:flex;align-items:center;gap:12px;background:#fff;border-radius:18px;padding:12px;margin-top:10px;box-shadow:var(--shadow);text-align:left;font-size:14px}
.lkcard .bigbtn{margin:0 0 0 auto;padding:11px 18px;font-size:15px}.lkem{font-size:34px}
.bigbtn.off{opacity:.5}.bigbtn.ghost{background:#eef3ef}
.lkodds{display:grid;gap:4px;text-align:left;font-size:14px}
.lkstage{font-size:84px;line-height:1.2;height:110px}.lkspin{display:inline-block;animation:lkspin 1.4s cubic-bezier(.2,.7,.3,1) both}
.lkreveal{animation:lkrev .5s 1.3s both}.lkprize{font-size:28px;font-weight:900;color:#a07a12;margin:8px 0}.lkbig{font-size:60px}
@keyframes lkspin{0%{transform:rotate(0) scale(1)}100%{transform:rotate(1080deg) scale(1)}}
@keyframes lkrev{0%{opacity:0;transform:scale(.7) translateY(14px)}100%{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.lkspin,.lkreveal{animation:none}}
`;
function luckyInit() {
  const st = document.createElement('style'); st.textContent = LUCKY_CSS; document.head.appendChild(st);
  const b = document.getElementById('luckyBtn'); if (b) b.addEventListener('click', openLucky);
}
