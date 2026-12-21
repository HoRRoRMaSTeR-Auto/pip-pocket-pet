/* roomedit.js – Editor zum Gestalten von Pips Zimmer (Vollbild über der App).
   Nutzt room.js (Katalog, Zeichnen) und die globalen Dinge der App (state, render, toast, log, creatureSVG ...).
   Bedienung: Teil antippen = auswählen, ziehen = verschieben. Unten: Stil, Möbel, Licht, Deko, Zeug. */
(function () {
  const TABS0 = [['style', '🎨', 'Stil'], ['furn', '🏠', 'Möbel'], ['light', '💡', 'Licht'], ['deco', '⭐', 'Deko'], ['small', '🎈', 'Zeug']];
  const xmOwned = () => Object.keys(FURN).concat(Object.keys(WALLS), Object.keys(FLOORS)).some(k => catalogDef(k).xm && state.owned.indexOf(k) >= 0);
  const tabs = () => xmas() || xmOwned() ? TABS0.concat([['xmas', '🎄', 'Fest']]) : TABS0;
  const TODS = [[null, 'Jetzt'], ['day', '☀️ Tag'], ['dusk', '🌇 Abend'], ['night', '🌙 Nacht']];
  const MODES = [['auto', 'Auto'], ['on', 'An'], ['off', 'Aus']];
  const MAX_ITEMS = 40;
  const E = { tab: 'style', sel: -1, tod: null, sleep: false, start: '', drag: null };
  let root = null;

  const CSS = `
.redit{display:none;position:fixed;left:0;right:0;top:0;bottom:0;z-index:30;background:var(--bg);overflow:auto;-webkit-overflow-scrolling:touch}
.redit.show{display:block}
.redin{max-width:560px;margin:0 auto;padding:10px 12px 28px}
.redhead{display:flex;align-items:center;gap:8px;margin-bottom:8px}.redhead b{flex:1;font-size:18px}
.redhead .bigbtn{margin:0;padding:9px 16px;font-size:15px}
.redit .roomview{touch-action:none}
.redit #edBg{pointer-events:auto;touch-action:none}
.redit .stagearea,.redit .pet{pointer-events:none}
.edtop{position:sticky;top:0;z-index:6;background:var(--bg);padding:2px 0 2px}.redit .creature-frame{animation:none;cursor:default}
.edsvg{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:3}
.edrow{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 0;align-items:center}
.edprev{flex-wrap:nowrap;overflow-x:auto;margin-top:6px}.edprev .edchip{flex:none;padding:5px 9px;font-size:12px}
.edchip{background:#fff;border:2px solid #dce9dd;border-radius:999px;padding:6px 11px;font-size:13px;font-weight:750}
.edchip.on{background:#dff2e6;border-color:#77b38e}
.edtabs .tab{padding:5px 2px;font-size:12px}.edtabs .tab span{display:inline;font-size:16px;margin-right:3px}
.edbar{min-height:38px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:2px 0 4px;font-size:13px;color:var(--muted)}
.edbar b{color:var(--ink);font-size:14px;margin-right:2px}
.edact{background:#e8f1ff;border-radius:12px;padding:8px 12px;font-weight:800;font-size:13px;color:var(--ink)}
.edact.del{background:#ffe9ea}
.redit h4{margin:14px 0 6px;font-size:14px}
.edgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.edtile{background:#fff;border:2px solid #e7eee8;border-radius:14px;padding:6px 4px 7px;font-size:12px;font-weight:700;display:flex;flex-direction:column;align-items:center;color:var(--ink);min-width:0}
.edtile .nm{display:block;margin-top:3px;line-height:1.15;word-break:break-word}
.edtile .pr{display:block;font-size:11px;color:var(--muted);margin-top:2px}
.edtile.on{border-color:#7dbb96;background:#e8f6ed}
.edtile.off{opacity:.5}.edtile.lock .th{filter:grayscale(1)}
.edtile .em{font-size:30px;line-height:56px;height:56px}
.ledot{display:inline-block;width:22px;height:22px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 2px #dce9dd;vertical-align:middle}
.ledot.on{box-shadow:0 0 0 3px #4a8f6a}
`;

  function css() { if (document.getElementById('edcss')) return; const s = document.createElement('style'); s.id = 'edcss'; s.textContent = CSS; document.head.appendChild(s) }
  const $e = id => document.getElementById(id);

  function build() {
    css();
    root = document.createElement('div'); root.className = 'redit'; root.id = 'roomEd';
    root.innerHTML = `<div class="redin">
 <div class="redhead"><b>🏠 Zimmer gestalten</b><span class="chip" id="edStars">⭐ 0</span><button class="bigbtn" id="edDone" type="button">Fertig</button></div>
 <div class="edtop">
 <div class="roomview" id="edView">
  <div class="rl" id="edBg"></div>
  <div class="stagearea"><div class="pet"><div id="edWalker" style="transform-origin:50% 100%"><div class="creature-frame" id="edPip"></div></div></div></div>
  <div class="rl" id="edFg"></div>
  <svg class="edsvg" id="edSel" viewBox="0 0 360 230"></svg>
 </div>
 <div class="edrow edprev" id="edPrev"></div>
 <div class="edbar" id="edBar"></div>
 <div class="tabs edtabs" id="edTabs"></div>
 </div>
 <div id="edBody"></div>
</div>`;
    document.body.appendChild(root);
    $e('edDone').addEventListener('click', close);
    $e('edTabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { E.tab = b.dataset.tab; E.sel = -1; refresh() } });
    $e('edPrev').addEventListener('click', e => {
      const b = e.target.closest('[data-tod],[data-sleep]'); if (!b) return;
      if (b.dataset.sleep) E.sleep = !E.sleep; else E.tod = b.dataset.tod || null;
      refresh();
    });
    $e('edBar').addEventListener('click', e => {
      const b = e.target.closest('[data-act]'); if (!b || E.sel < 0) return;
      const H = state.home, it = H.items[E.sel];
      if (b.dataset.act === 'flip') { if (it.f === -1) delete it.f; else it.f = -1 }
      if (b.dataset.act === 'del') { H.items.splice(E.sel, 1); E.sel = -1 }
      commit();
    });
    $e('edBody').addEventListener('click', onBody);
    const bg = $e('edBg');
    bg.addEventListener('pointerdown', down); bg.addEventListener('pointermove', move);
    bg.addEventListener('pointerup', up); bg.addEventListener('pointercancel', up);
  }

  /* ---------- Hilfen ---------- */
  function svgPt(ev) {
    const svg = $e('edBg').firstChild; if (!svg || !svg.getScreenCTM) return null;
    const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }
  function tod() { return E.tod || timeOfDay() }
  function freeX(d, H) {
    const slot = d.layer === 'floor' ? 'floor:' + (d.row || 'back') : d.layer, others = H.items.filter(i => { const o = pieceDef(i.k); return o && (o.layer === 'floor' ? 'floor:' + (o.row || 'back') : o.layer) === slot });
    let best = 180, bs = -1e9;
    for (let x = 50; x <= 310; x += 10) {
      let sc = 1e9; others.forEach(i => { const o = pieceDef(i.k); sc = Math.min(sc, Math.abs(i.x - x) - (d.w + o.w) / 2) });
      sc -= Math.abs(x - 180) * .02;
      if (sc > bs) { bs = sc; best = x }
    }
    return best;
  }
  function clampPos(d, it, x, y) {
    it.x = Math.round(Math.max(14, Math.min(346, x)));
    if (d.layer === 'wall') { const b = bbOf(d); it.y = Math.round(Math.max(4 - b[1], Math.min(140 - b[1] - b[3], y))) }
    else if (d.layer === 'free') it.y = Math.round(Math.max(156, Math.min(224, y)));
  }

  /* ---------- Ziehen ---------- */
  function down(ev) {
    const g = ev.target.closest ? ev.target.closest('.pc') : null;
    if (!g) { if (E.sel >= 0) { E.sel = -1; refresh(true) } return }
    const i = Number(g.getAttribute('data-i')), it = state.home.items[i], d = pieceDef(it.k), q = svgPt(ev); if (!q) return;
    E.sel = i; E.drag = { i, dx: q.x - it.x, dy: q.y - posY(it, d), moved: false, pid: ev.pointerId };
    try { $e('edBg').setPointerCapture(ev.pointerId) } catch (e) { }
    ev.preventDefault(); drawSel(); drawBar();
  }
  function move(ev) {
    const dr = E.drag; if (!dr || ev.pointerId !== dr.pid) return;
    const it = state.home.items[dr.i], d = pieceDef(it.k), q = svgPt(ev); if (!q) return;
    clampPos(d, it, q.x - dr.dx, q.y - dr.dy); dr.moved = true;
    const g = $e('edBg').querySelector('.pc[data-i="' + dr.i + '"]');
    if (g) g.setAttribute('transform', 'translate(' + it.x + ' ' + posY(it, d) + ') scale(' + (it.f === -1 ? -1 : 1) + ' 1)');
    drawSel();
  }
  function up(ev) {
    const dr = E.drag; if (!dr) return; E.drag = null;
    try { $e('edBg').releasePointerCapture(dr.pid) } catch (e) { }
    if (dr.moved) commit(); else refresh(true);
  }

  /* ---------- Anzeige ---------- */
  function drawSel() {
    const sv = $e('edSel'), H = state.home, it = H.items[E.sel];
    if (!it) { sv.innerHTML = ''; return }
    const d = pieceDef(it.k), b = bbOf(d), y = posY(it, d);
    sv.innerHTML = '<rect x="' + (it.x + b[0] - 4) + '" y="' + (y + b[1] - 4) + '" width="' + (b[2] + 8) + '" height="' + (b[3] + 8) + '" rx="6" fill="none" stroke="#3f8f66" stroke-width="2.5" stroke-dasharray="6 4"/>';
  }
  function drawBar() {
    const H = state.home, it = H.items[E.sel];
    $e('edBar').innerHTML = it
      ? '<b>' + esc(pieceDef(it.k).name) + '</b><button class="edact" data-act="flip" type="button">↔ Spiegeln</button><button class="edact del" data-act="del" type="button">✕ Wegräumen</button>'
      : 'Tippe ein Teil im Zimmer an und ziehe es an einen anderen Platz.';
  }
  function drawPip() {
    const el = $e('edPip'), v = $e('edView');
    v.style.setProperty('--rw', (v.clientWidth || 340) + 'px');
    const svg = state.hatched ? creatureSVG({ sl: E.sleep, uid: 'ed' }) : eggSVG();
    if (el.getAttribute('data-s') !== svg) { el.innerHTML = svg; el.setAttribute('data-s', svg) }
    const w = $e('edWalker'), u = (v.clientWidth || 340) / 360, bed = bedOf(state.home), d = bed && FURN[bed.k];
    w.style.transition = 'transform .6s ease-in-out';
    w.style.transform = E.sleep && state.hatched && d
      ? 'translate(' + Math.round((bed.x - 180) * u) + 'px,' + (-Math.round((196 - (posY(bed, d) - d.lift)) * u)) + 'px) scale(.84)'
      : 'translate(0,0) scale(1)';
  }
  function drawRoom() {
    const R = roomRender({ home: state.home, tod: tod(), sleeping: E.sleep, uid: 'e', now: new Date(), edit: true });
    $e('edBg').innerHTML = R.bg; $e('edFg').innerHTML = R.fg;
  }
  function tile(k, kind, on) {
    const d = catalogDef(k), owned = isOwned(k), lock = !isUnlocked(k), canBuy = !lock && (owned || state.stars >= d.price);
    let thumb = kind === 'wall' ? wallThumb(k) : kind === 'floor' ? floorThumb(k) : pieceThumb(k, tod());
    const pr = on ? '✓ ' + (kind === 'piece' ? 'im Zimmer' : 'gewählt') : lock ? (d.trophy ? '🏆 Erfolg' : d.xm ? '🎄 Weihnachtszeit' : '🔒 Tag ' + unlockDay(k)) : owned ? (d.price === 0 ? 'gratis' : 'gehört euch') : '⭐ ' + d.price + (d.xm ? (xmasNewToday(k) ? ' · NEU' : '') : (dayNo() - unlockDay(k) <= 1 && unlockDay(k) > 1 ? ' · NEU' : ''));
    return '<button type="button" class="edtile' + (on ? ' on' : '') + (canBuy ? '' : ' off') + (lock ? ' lock' : '') + '" data-k="' + k + '" data-kind="' + kind + '">' + thumb + '<span class="nm">' + esc(d.name) + '</span><span class="pr">' + pr + '</span></button>';
  }
  function section(title, tiles) { return tiles ? '<h4>' + title + '</h4><div class="edgrid">' + tiles + '</div>' : '' }
  function piecesOf(cat) { const H = state.home; return Object.keys(FURN).filter(k => FURN[k].cat === cat && !FURN[k].xm).map(k => tile(k, 'piece', H.items.some(i => i.k === k))).join('') }
  function drawBody() {
    const H = state.home; let h = '';
    if (E.tab === 'style') {
      h += section('Wandfarbe und Tapete', Object.keys(WALLS).filter(k => !WALLS[k].xm).map(k => tile(k, 'wall', H.wall === k)).join(''));
      h += section('Fußboden', Object.keys(FLOORS).filter(k => !FLOORS[k].xm).map(k => tile(k, 'floor', H.floor === k)).join(''));
      EDCATS.style.forEach(c => { h += section(c[1], piecesOf(c[0])) });
    } else if (E.tab === 'light') {
      h += '<h4>Licht im Zimmer</h4><div class="edrow">' + MODES.map(m => '<button type="button" class="edchip' + (H.light.mode === m[0] ? ' on' : '') + '" data-mode="' + m[0] + '">' + m[1] + '</button>').join('') + '</div>';
      h += '<p class="notice">Auto: Lampen, Kamin und Lichterkette gehen abends von allein an, das Nachtlicht und das Sternenlicht, wenn es dunkel ist oder Pip schläft.</p>';
      h += '<h4>Lichtfarbe</h4><div class="edrow">' + Object.keys(LCOL).map(c => '<button type="button" class="edchip' + (H.light.color === c ? ' on' : '') + '" data-color="' + c + '"><span class="ledot' + (H.light.color === c ? ' on' : '') + '" style="background:' + LCOL[c] + '"></span> ' + LCOL_NAMES[c] + '</button>').join('') + '</div>';
      EDCATS.light.forEach(c => { h += section(c[1], piecesOf(c[0])) });
      h += '<p class="notice">Tipp: Oben im Bild könnt ihr mit „Nacht“ und „Schlaf“ ausprobieren, wie das Licht aussieht.</p>';
    } else if (E.tab === 'small') {
      const ks = Object.keys(ITEMS).filter(k => ITEMS[k].price || state.owned.indexOf(k) >= 0);
      h += section('Kleine Schätze', ks.map(k => { const d = catalogDef(k), owned = isOwned(k), on = H.items.some(i => i.k === k), lock = !isUnlocked(k), canBuy = !lock && (owned || state.stars >= d.price); return '<button type="button" class="edtile' + (on ? ' on' : '') + (canBuy ? '' : ' off') + '" data-k="' + k + '" data-kind="piece"><span class="em">' + ITEMS[k].e + '</span><span class="nm">' + esc(d.name) + '</span><span class="pr">' + (on ? '✓ im Zimmer' : lock ? '🔒 Tag ' + unlockDay(k) : owned ? 'gehört euch' : '⭐ ' + d.price) + '</span></button>' }).join(''));
      h += '<p class="notice">Pip findet manchmal neue Schätze. Die könnt ihr hier im Zimmer verteilen.</p>';
    } else if (E.tab === 'xmas') {
      const xf = l => Object.keys(FURN).filter(k => FURN[k].xm && xmasShown(k) && l(FURN[k])).map(k => tile(k, 'piece', H.items.some(i => i.k === k))).join('');
      h += section('Möbel und Figuren', xf(d => d.layer === 'floor'));
      h += section('Deko', xf(d => d.layer !== 'floor'));
      h += section('Weihnachtswände', Object.keys(WALLS).filter(k => WALLS[k].xm && xmasShown(k)).map(k => tile(k, 'wall', H.wall === k)).join(''));
      h += section('Weihnachtsböden', Object.keys(FLOORS).filter(k => FLOORS[k].xm && xmasShown(k)).map(k => tile(k, 'floor', H.floor === k)).join(''));
      const hid = xmasHidden();
      if (hid && xmas()) h += '<p class="notice">🎁 Noch ' + hid + ' Überraschungen warten. Jeden Tag, an dem ihr Pip besucht, kommt etwas Neues dazu!</p>';
      h += '<p class="notice">' + (xmas() ? '🎄 Weihnachtssachen gibt es nur in der Weihnachtszeit. Was ihr kauft, gehört euch für immer. Neue Kleidung für Pip findet ihr im Kleiderschrank.' : 'Gerade ist keine Weihnachtszeit. Was ihr schon gekauft habt, könnt ihr weiter benutzen.') + '</p>';
    } else {
      EDCATS[E.tab].forEach(c => { h += section(c[1], piecesOf(c[0])) });
    }
    $e('edBody').innerHTML = h;
  }
  function refresh(light) {
    if (!root) return;
    $e('edStars').textContent = '⭐ ' + state.stars;
    $e('edPrev').innerHTML = TODS.map(t => '<button type="button" class="edchip' + (E.tod === t[0] ? ' on' : '') + '" data-tod="' + (t[0] || '') + '">' + t[1] + '</button>').join('') + '<button type="button" class="edchip' + (E.sleep ? ' on' : '') + '" data-sleep="1">😴 Schlaf</button>';
    $e('edTabs').innerHTML = tabs().map(t => '<button type="button" class="tab' + (E.tab === t[0] ? ' active' : '') + '" data-tab="' + t[0] + '"><span>' + t[1] + '</span>' + t[2] + '</button>').join('');
    drawRoom(); drawPip(); drawSel(); drawBar();
    if (!light) drawBody();
  }
  /* Änderung speichern und alles neu zeichnen (auch die Hauptansicht unter dem Editor) */
  function commit() { render(); refresh() }

  /* ---------- Antippen im Katalog ---------- */
  function acquire(k) {
    if (isOwned(k)) return true;
    const d = catalogDef(k);
    if (!isUnlocked(k)) { toast(d.trophy ? 'Diese Trophäe bekommt ihr für einen Erfolg (Tab Ziele).' : (d.xm ? '🎄 Das gibt es nur in der Weihnachtszeit.' : '🔒 Das gibt es ab Spieltag ' + unlockDay(k) + '. Noch ' + (unlockDay(k) - dayNo()) + ' Tag(e)!')); return false }
    if (state.stars < d.price) { toast('Dafür fehlen noch ' + (d.price - state.stars) + ' ⭐ – spielt ein Minispiel!'); return false }
    state.stars -= d.price; state.owned.push(k); if (typeof noteSpend === 'function') noteSpend(d.price); log(kid() + ' hat „' + d.name + '“ gekauft.'); toast('Gekauft: ' + d.name + ' 🎉');
    return true;
  }
  function onBody(ev) {
    const H = state.home, m = ev.target.closest('[data-mode]'), c = ev.target.closest('[data-color]'), t = ev.target.closest('[data-k]');
    if (m) { H.light.mode = m.dataset.mode; commit(); return }
    if (c) { H.light.color = c.dataset.color; commit(); return }
    if (!t) return;
    const k = t.dataset.k, kind = t.dataset.kind;
    if (kind === 'wall' || kind === 'floor') { if (!acquire(k)) return; H[kind] = k; commit(); return }
    const d = pieceDef(k), ex = H.items.findIndex(i => i.k === k);
    if (ex >= 0) { E.sel = ex; refresh(); toast('Schon im Zimmer. Ziehen zum Verschieben.'); return }
    if (!acquire(k)) return;
    if (H.items.length >= MAX_ITEMS) { toast('Das Zimmer ist voll. Räumt erst etwas weg.'); return }
    const it = { k, x: freeX(d, H) };
    if (d.layer === 'wall') it.y = d.y0 || 66;
    if (d.layer === 'free') it.y = 196;
    if (d.cat === 'bed') { const old = H.items.findIndex(i => FURN[i.k] && FURN[i.k].cat === 'bed'); if (old >= 0) { it.x = H.items[old].x; H.items.splice(old, 1); toast('Das neue Bett ersetzt das alte.') } }
    H.items.push(it); E.sel = H.items.length - 1;
    commit();
  }

  /* ---------- Öffnen und Schließen ---------- */
  window.openRoomEdit = function () {
    if (!root) build();
    E.sel = -1; E.tod = null; E.sleep = false; E.start = JSON.stringify(state.home);
    root.classList.add('show'); root.scrollTop = 0;
    $e('edPip').removeAttribute('data-s');
    refresh();
  };
  function close() {
    if (E.drag) E.drag = null;
    root.classList.remove('show');
    const changed = JSON.stringify(state.home) !== E.start;
    if (changed) { log(kid() + ' hat Pips Zimmer neu gestaltet.'); setMsg('Wie schön! Das Zimmer gefällt mir!'); track('edit') }
    render();
    if (changed) setTimeout(() => playAnim('tada'), 250);
  }
  window.addEventListener('resize', () => { if (root && root.classList.contains('show')) refresh(true) });
})();
