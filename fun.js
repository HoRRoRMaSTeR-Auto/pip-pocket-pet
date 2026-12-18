/* fun.js – Akku-Anzeige, Spaßecke (Witze, Rätsel, Zungenbrecher), Kitzeln und kleine Zufalls-Ereignisse.

   AKKU: Pips Akku ist der echte Akku des Handys (Battery Status API). Wird das Handy geladen, freut sich Pip.
   Ist der Akku fast leer, wird Pip schwach, und ganz leer (unter 5 Prozent) schläft er ein, bis das Handy am Strom hängt.
   Wenn das Handy den Akkustand nicht meldet (z. B. iPhones), bleibt alles unsichtbar und Pip lebt normal weiter.
   Im Tab Setup lässt sich die Anzeige ausschalten (state.v4.battery = 'off').
   Zum Ausprobieren: ?bat=15 (Akku 15 Prozent), ?bat=3 (leer), ?bat=60c (60 Prozent, lädt). */

const BAT = { ok: false, level: 1, charging: false, mgr: null };
const batOn = () => BAT.ok && state.v4.battery !== 'off';
const batPct = () => Math.round(BAT.level * 100);
const batEmpty = () => batOn() && !BAT.charging && BAT.level <= 0.05;      // Pip schläft vor Erschöpfung
const batLow = () => batOn() && !BAT.charging && BAT.level <= 0.15;        // Pip wird schwach
const asleep = () => !!state.sleeping || batEmpty();
const BAT_PHRASES = {
  charge: ['Mmmh, Strom! Das kribbelt so schön! ⚡', 'Aufladen ist wie ein Bad für mein Herz!', 'Ich fühle mich wie neu geboren!', 'Danke fürs Anstecken! Zzzzap!'],
  low: ['Ich werde ganz schwach … habt ihr ein Ladekabel? 🔌', 'Mein Akku ist fast leer. Nur noch ein kleines bisschen Saft!', 'Mir wird schwindelig … Strom, bitte!'],
  empty: ['Zzz … Akku leer … Strom … bitte … 🔌', 'Zzz … ohne Akku kann ich nicht wach bleiben … Zzz …']
};
function batSpeech() {
  if (!batOn()) return null;
  if (batEmpty()) return pick(BAT_PHRASES.empty);
  if (batLow()) return pick(BAT_PHRASES.low);
  if (BAT.charging && BAT.level < 0.995) return pick(BAT_PHRASES.charge);
  return null;
}
function batInit() {
  const f = /[?&]bat=(\d+)(c?)/.exec(location.search);
  if (f) { BAT.ok = true; BAT.level = Math.min(100, Number(f[1])) / 100; BAT.charging = !!f[2]; return }   // Testwert aus der Adresse
  if (!navigator.getBattery) return;
  try {
    navigator.getBattery().then(b => {
      BAT.ok = true; BAT.mgr = b; BAT.level = b.level; BAT.charging = b.charging;
      b.addEventListener('levelchange', () => batChange(false));
      b.addEventListener('chargingchange', () => batChange(true));
      render();
    }).catch(() => { });
  } catch (e) { }
}
function batChange(chg) {
  const b = BAT.mgr; if (!b) return;
  const was = { low: batLow(), empty: batEmpty(), charging: BAT.charging };
  BAT.level = b.level; BAT.charging = b.charging;
  if (state.hatched && batOn()) {
    if (!was.charging && BAT.charging) batPlug(was.empty);
    else if (was.charging && !BAT.charging) toast('🔌 Pip wurde vom Strom genommen.');
    else if (!was.low && batLow()) { setMsg(pick(BAT_PHRASES.low)); queueAnim('yawn') }
    else if (!was.empty && batEmpty()) { setMsg('Zzz … Pip ist vor Erschöpfung eingeschlafen. Steckt das Handy an! 🔌'); log('Der Akku war leer. Pip ist eingeschlafen.') }
  }
  render();
}
/* Handy wird angesteckt: Bonus höchstens einmal pro Stunde, Sterne einmal pro Tag */
function batPlug(wasEmpty) {
  const v = state.v4, B = v.bat, t = now();
  const fresh = t - B.last > 3600000;
  B.last = t; B.n++;
  let msg = wasEmpty ? 'Pip wacht auf! Strom! ⚡ Danke!' : pick(BAT_PHRASES.charge);
  if (fresh) {
    state.stats.energy = clamp(state.stats.energy + 15); state.stats.happiness = clamp(state.stats.happiness + 5); addExp(1);
    if (B.starDay !== dayKey()) { B.starDay = dayKey(); addStars(2); msg += ' +2 ⭐' }
  }
  log('Pip hat Strom getankt. ⚡'); track('charge');
  setMsg(msg); queueAnim('tada'); fx('⚡', { x: -20, y: 30, ty: -55, d: 1 }); fx('⚡', { x: 20, y: 40, ty: -60, d: 1.2 });
  checkProgress();
}
function renderBat() {
  const el = document.getElementById('batStat'), show = batOn() && uiOn('battery');
  if (el) el.style.display = show ? '' : 'none';
  const pet = document.getElementById('pet'); if (pet) { pet.classList.toggle('batlow', batLow() || batEmpty()); pet.classList.toggle('charging', batOn() && BAT.charging) }
  const note = document.getElementById('batNote'), sel = document.getElementById('batSel');
  if (sel) { sel.disabled = !BAT.ok; if (document.activeElement !== sel) sel.value = state.v4.battery === 'off' ? 'off' : 'on' }
  if (note) note.textContent = BAT.ok ? 'Pips Akku ist der Akku dieses Handys. Wird es geladen, freut sich Pip.' : 'Dieses Handy meldet den Akkustand nicht. Pip lebt auch so.';
  if (!show) return;
  const p = batPct();
  document.getElementById('batN').textContent = p + '%' + (BAT.charging ? ' ⚡' : '');
  const f = document.getElementById('batB'); f.style.width = p + '%'; f.className = 'fill ' + (BAT.charging ? 'bat-ch' : p <= 15 ? 'bat-lo' : p <= 40 ? 'bat-mid' : 'bat-hi');
  document.getElementById('batL').textContent = (BAT.charging ? '🔌' : '🔋') + ' Akku (Handy)';
}
/* ---------- Spaßecke: Witze, Rätsel, Zungenbrecher ---------- */
const JOKES = [
  ['Was sagt ein großer Stift zum kleinen Stift?', 'Wachs-mal-Stift!'],
  ['Was ist grün und klopft an die Tür?', 'Ein Klopfsalat!'],
  ['Warum können Geister so schlecht lügen?', 'Weil man durch sie hindurchsehen kann!'],
  ['Was macht ein Clown im Büro?', 'Faxen!'],
  ['Was sagt ein Schneemann zum anderen?', 'Riechst du auch Möhren?'],
  ['Treffen sich zwei Magnete. Sagt der eine:', '„Was soll ich heute nur anziehen?“'],
  ['Was ist gelb und schießt durch den Wald?', 'Eine Banone!'],
  ['Warum ist das Mathebuch so traurig?', 'Es hat so viele Probleme.'],
  ['Was sagt die große Kerze zur kleinen Kerze?', '„Ich gehe heute aus.“'],
  ['Warum summt die Biene?', 'Sie kennt den Text nicht.'],
  ['Welches Tier ist das stärkste?', 'Die Schnecke! Sie trägt ihr Haus auf dem Rücken.'],
  ['Was ist ein Keks unter einem Baum?', 'Ein schattiges Plätzchen!'],
  ['Was trägt ein Zebra im Schlaf?', 'Einen Streifen-Pyjama!'],
  ['Was ist größer als ein Elefant, wiegt aber nichts?', 'Der Schatten des Elefanten!'],
  ['Warum können Fische nicht gut Tennis spielen?', 'Sie haben Angst vor dem Netz!'],
  ['Warum hat der Mond nie Hunger?', 'Er ist jeden Monat einmal voll.'],
  ['Wie nennt man einen Dinosaurier, der nie zu spät kommt?', 'Pünktlichosaurus!'],
  ['Wie nennt man einen Schneemann im Sommer?', 'Eine Pfütze!'],
  ['Warum nehmen Elefanten keinen Koffer mit in den Urlaub?', 'Sie haben ihren Rüssel schon dabei!'],
  ['Was ist braun, flauschig und fliegt?', 'Ein Meerschweinchen im Heißluftballon!'],
  ['Was sagt der Drache mit Husten?', '„Ich brauche Hustensaft und einen Feuerlöscher!“'],
  ['Was macht ein Fisch, wenn er gegen die Wand schwimmt?', 'Damm!'],
  ['Was sagt die Null zur Acht?', '„Schicker Gürtel!“'],
  ['Was wiegt mehr: ein Kilo Federn oder ein Kilo Steine?', 'Gleich viel. Es ist ja ein Kilo!'],
  ['Was ist das Lieblingsgetränk von Vampiren?', 'Blutorangensaft!'],
  ['Was sagt das Handy, wenn es müde ist?', '„Mein Akku ist leer. Gute Nacht!“']
];
const RIDDLES = [
  ['Was hat Zähne, aber beißt nicht?', 'Ein Kamm.'],
  ['Was wird nasser, je mehr es trocknet?', 'Ein Handtuch.'],
  ['Was hat Hände, kann aber nicht klatschen?', 'Eine Uhr.'],
  ['Was hat einen Hals, aber keinen Kopf?', 'Eine Flasche.'],
  ['Was läuft und läuft und kommt doch nicht vom Fleck?', 'Eine Uhr.'],
  ['Was hat ein Auge, aber kann nicht sehen?', 'Eine Nadel.'],
  ['Was fliegt ohne Flügel und weint ohne Augen?', 'Eine Wolke.'],
  ['Je mehr man davon wegnimmt, desto größer wird es. Was ist das?', 'Ein Loch.'],
  ['Was hat vier Beine, aber kann nicht gehen?', 'Ein Stuhl.'],
  ['Was gehört dir, wird aber meistens von anderen benutzt?', 'Dein Name.'],
  ['Was kann man zerbrechen, ohne es anzufassen?', 'Ein Versprechen.'],
  ['Was hat keine Beine und kann trotzdem tanzen?', 'Eine Flamme.'],
  ['Was kommt einmal in jeder Minute, zweimal in jedem Moment und nie in tausend Jahren?', 'Der Buchstabe M.'],
  ['Was hat einen Rücken, aber keine Beine?', 'Ein Buch.'],
  ['Was wird größer, wenn man es teilt?', 'Die Freude!'],
  ['Was liegt am Strand und flüstert, wenn man es ans Ohr hält?', 'Eine Muschel.']
];
const TWISTERS = [
  'Fischers Fritze fischt frische Fische, frische Fische fischt Fischers Fritze.',
  'Blaukraut bleibt Blaukraut und Brautkleid bleibt Brautkleid.',
  'Zehn zahme Ziegen zogen zehn Zentner Zucker zum Zoo.',
  'Kleine Kinder können keine kleinen Kirschkerne knacken.',
  'Hinter Hermann Hannes Haus hängen hundert Hemden raus.',
  'Zwischen zwei Zwetschgenzweigen zwitschern zwei Schwalben.',
  'Wenn Fliegen hinter Fliegen fliegen, fliegen Fliegen Fliegen nach.',
  'Mixed Pickles misch ich mit Mixed Pickles.',
  'Es klapperten die Klapperschlangen, bis ihre Klappern schlapper klangen.',
  'Pip pflückt prächtige pinke Pflaumen.'
];
const FUN_KINDS = { j: { name: 'Witze', icon: '😂', list: JOKES }, r: { name: 'Rätsel', icon: '🤔', list: RIDDLES }, z: { name: 'Zungenbrecher', icon: '👅', list: TWISTERS } };
const FUN_STAR_CAP = 4;      // so viele Spaßecke-Runden pro Tag bringen je 1 ⭐
const funState = () => state.v4.fun;
function openFun() {
  if (!state.hatched) return;
  applyTime();
  if (asleep()) { setMsg(batEmpty() ? 'Zzz … Pip hat keinen Strom mehr. Steckt das Handy an! 🔌' : state.name + ' schläft. Weckt Pip zuerst auf!'); render(); return }
  const F = funState();
  ov('<h2>😂 Spaßecke</h2><p class="notice">' + esc(state.name) + ' hat gute Laune und will euch zum Lachen bringen. Jeden Tag gibt es für die ersten ' + FUN_STAR_CAP + ' Runden je 1 ⭐.</p><div class="gamecards">'
    + Object.keys(FUN_KINDS).map(k => '<button class="gamecard" data-fn="' + k + '"><b>' + FUN_KINDS[k].icon + ' ' + FUN_KINDS[k].name + '</b>Gesammelt: ' + F.seen[k].length + ' von ' + FUN_KINDS[k].list.length + '</button>').join('')
    + '<button class="gamecard" data-fn="book"><b>📖 Spaßbuch</b>Alles, was ihr schon kennt, zum Nachlesen.</button></div>');
  $('ovBody').onclick = e => { const b = e.target.closest && e.target.closest('[data-fn]'); if (!b) return; const k = b.dataset.fn; if (k === 'book') funBook(); else funRound(k) };
}
function funRound(k) {
  const F = funState(), K = FUN_KINDS[k], seen = F.seen[k];
  let pool = K.list.map((_, i) => i).filter(i => seen.indexOf(i) < 0);
  const fresh = pool.length > 0; if (!fresh) pool = K.list.map((_, i) => i);
  const i = pick(pool), it = K.list[i];
  const NEW = fresh ? '<span class="funnew">NEU im Spaßbuch</span>' : '';
  let h = '<h2>' + K.icon + ' ' + K.name + '</h2>' + NEW;
  if (k === 'j') h += '<p class="funq">' + esc(it[0]) + '</p><div id="funA" class="funa" style="visibility:hidden">' + esc(it[1]) + '</div><button class="bigbtn" id="funShow">Und die Antwort? 🥁</button><div id="funEnd" style="display:none"><button class="bigbtn" data-fn="ok">😂 Haha!</button><button class="bigbtn ghost" data-fn="meh">🙄 Naja</button></div>';
  else if (k === 'r') h += '<p class="funq">' + esc(it[0]) + '</p><div id="funA" class="funa" style="visibility:hidden">' + esc(it[1]) + '</div><button class="bigbtn" id="funShow">Lösung zeigen</button><div id="funEnd" style="display:none"><button class="bigbtn" data-fn="ok">🎉 Gewusst!</button><button class="bigbtn ghost" data-fn="meh">🤷 Nicht gewusst</button></div>';
  else h += '<p class="funq twist">' + esc(it) + '</p><p class="notice">Sprich es dreimal schnell hintereinander, ohne dich zu verhaspeln!</p><div id="funEnd"><button class="bigbtn" data-fn="ok">🎉 Geschafft!</button><button class="bigbtn ghost" data-fn="meh">😅 Verhaspelt</button></div>';
  ov(h + '<div style="margin-top:8px"><button class="bigbtn ghost" data-fn="menu">Zurück</button></div>');
  if (k !== 'z') $('funShow').onclick = () => { $('funA').style.visibility = 'visible'; $('funShow').style.display = 'none'; $('funEnd').style.display = '' };
  $('ovBody').onclick = e => {
    const b = e.target.closest && e.target.closest('[data-fn]'); if (!b) return; const f = b.dataset.fn;
    if (f === 'menu') { openFun(); return }
    if (f === 'ok' || f === 'meh') funDone(k, i, f === 'ok');
  };
}
function funDone(k, i, good) {
  const F = funState(), K = FUN_KINDS[k];
  if (F.seen[k].indexOf(i) < 0) F.seen[k].push(i);
  if (F.day !== dayKey()) { F.day = dayKey(); F.rounds = 0 }
  F.rounds++;
  state.stats.happiness = clamp(state.stats.happiness + (good ? 8 : 4)); addExp(1);
  let star = 0; if (F.rounds <= FUN_STAR_CAP) { star = 1; addStars(1) }
  track('fun'); if (good) track('fun_' + k);
  log(kid() + ' · Spaßecke (' + K.name + '): ' + (good ? 'Pip hat sich schlappgelacht.' : 'Pip hat gegrinst.'));
  closeOv(); checkProgress();
  setMsg(good ? pick(['Hihihi! Das war gut!', 'Hahaha, ich kann nicht mehr!', 'Ich lache mich schlapp!']) + (star ? ' +1 ⭐' : '') : 'Hehe. Beim nächsten Mal klappt es!');
  render();
  if (good) { queueAnim('hop'); setTimeout(() => burst('😂', 4, { up: 40 }), 400) }
}
function funBook() {
  const F = funState();
  let h = '<h2>📖 Spaßbuch</h2><div class="funbook">';
  Object.keys(FUN_KINDS).forEach(k => {
    const K = FUN_KINDS[k]; h += '<h4>' + K.icon + ' ' + K.name + ' (' + F.seen[k].length + '/' + K.list.length + ')</h4>';
    h += F.seen[k].length ? F.seen[k].slice().sort((a, b) => a - b).map(i => { const it = K.list[i]; return '<p>' + (k === 'z' ? esc(it) : '<b>' + esc(it[0]) + '</b><br>' + esc(it[1])) + '</p>' }).join('') : '<p class="notice">Noch nichts gesammelt.</p>';
  });
  ov(h + '</div><button class="bigbtn ghost" data-fn="menu">Zurück</button>');
  $('ovBody').onclick = e => { if (e.target.closest && e.target.closest('[data-fn=menu]')) openFun() };
}

/* ---------- Kitzeln: schnell mehrmals auf Pip tippen ---------- */
let tickleT = [], tickleAt = 0;
function funTap() {
  if (!state.hatched || asleep()) return;
  const t = now(); tickleT = tickleT.filter(x => t - x < 2600); tickleT.push(t);
  if (tickleT.length >= 7 && t - tickleAt > 15000) {
    tickleAt = t; tickleT = [];
    const F = funState(); let star = '';
    if (F.tickleDay !== dayKey()) { F.tickleDay = dayKey(); addStars(1); star = ' +1 ⭐' }
    state.stats.happiness = clamp(state.stats.happiness + 6);
    track('tickle'); log('Pip wurde gekitzelt und hat sich schlappgelacht.');
    playAnim('shake'); burst('😆', 4, { up: 40 }); setMsg(pick(['Hihihi! Nicht kitzeln! Hahaha!', 'Ahaha, aufhören! Nein, weitermachen!', 'Kicher, kicher, kicher!']) + star);
    checkProgress(); render();
  }
}

/* ---------- Zufalls-Ereignisse: Pip erlebt etwas Lustiges und braucht Hilfe ---------- */
const FUN_EVENTS = [
  { id: 'hiccup', say: 'Hick! … Hick! Ich habe Schluckauf!', chip: '👻 Buh! Erschrecken', taps: 3, ok: 'Puh, der Schluckauf ist weg! Danke fürs Erschrecken!', a: 'hop', f: '💥' },
  { id: 'sneeze', say: 'Ha … ha … HATSCHI! Ich habe geniest!', chip: '🤧 Gesundheit!', taps: 1, ok: 'Danke! Mir geht es wieder gut.', a: 'shake', f: '💦' },
  { id: 'dance', say: 'Da läuft mein Lieblingslied! Tanzt mit mir!', chip: '🕺 Mittanzen!', taps: 6, ok: 'Das war die beste Party aller Zeiten!', a: 'spin', f: '🎵' },
  { id: 'puff', say: 'Plöff! … Das war ich nicht. Das war bestimmt der Nachbar!', chip: '🚪 Fenster auf!', taps: 2, ok: 'Ahh, frische Luft. Und ein bisschen Kichern.', a: 'wiggle', f: '💨' },
  { id: 'fly', say: 'Ein Schmetterling! Ich muss ihn fangen!', chip: '🦋 Hilf mit!', taps: 4, ok: 'Gefangen … und wieder freigelassen. Er ist glücklich!', a: 'jump', f: '🦋' },
  { id: 'echo', say: 'Hallo?! … Hallo?! … Oh, das ist mein Echo!', chip: '📣 Ruf zurück!', taps: 3, ok: 'Das Echo hat mich verstanden! Wie toll!', a: 'tilt', f: '🔊' }
];
let funEv = null, funEvAt = Date.now() - 120000, funEvT = 0;
function funEventStart(id) {
  if (funEv) return;
  const E = FUN_EVENTS.find(e => e.id === id) || pick(FUN_EVENTS);
  const host = document.getElementById('roomview'); if (!host) return;
  funEv = { E, left: E.taps };
  setMsg(E.say); playAnim(E.a); fx(E.f, { x: -20, y: 30, ty: -50, d: 1 });
  const b = document.createElement('button'); b.type = 'button'; b.id = 'funChip'; b.className = 'funchip';
  b.textContent = E.chip + (E.taps > 1 ? ' (' + E.taps + ')' : '');
  b.addEventListener('click', funEventTap); host.appendChild(b);
  funEvT = setTimeout(() => funEventEnd(false), 22000);
}
function funEventTap() {
  if (!funEv) return;
  const E = funEv.E; funEv.left--; fx(E.f, { x: rnd(60) - 30, y: 30, ty: -45, d: .9 });
  const b = document.getElementById('funChip');
  if (funEv.left > 0) { if (b) b.textContent = E.chip + ' (' + funEv.left + ')'; if (busyUntil - now() <= 300) playAnim('boop'); return }
  funEventEnd(true);
}
function funEventEnd(win) {
  const ev = funEv; if (!ev) return; funEv = null; clearTimeout(funEvT);
  const b = document.getElementById('funChip'); if (b && b.parentNode) b.parentNode.removeChild(b);
  funEvAt = now();
  if (!win) { setMsg('Es ist von allein vorbeigegangen. Hihi.'); render(); return }
  const F = funState(); let star = '';
  if (F.evDay !== dayKey()) { F.evDay = dayKey(); F.evN = 0 }
  F.evN++; if (F.evN <= 5) { addStars(1); star = ' +1 ⭐' }
  state.stats.happiness = clamp(state.stats.happiness + 6); addExp(1); track('evt'); log('Pip-Ereignis gemeistert: ' + ev.E.ok);
  setMsg(ev.E.ok + star); queueAnim('tada'); checkProgress(); render();
}
function funTick() {
  if (funEv || document.hidden || !state.hatched || asleep() || overlayOpen() || now() < busyUntil) return;
  if (!uiOn('play')) return;      // beim Einsteigerpfad erst ab Tag 2
  if (now() - funEvAt < 150000 + rnd(240000)) return;
  if (Math.random() < .6) funEventStart();
}

const FUN_CSS = `
.funchip{position:absolute;left:8px;top:8px;z-index:7;background:#fff;border:3px solid #f2bf77;border-radius:24px;padding:9px 14px;font-size:15px;font-weight:800;color:#6b4d1d;box-shadow:0 4px 12px rgba(0,0,0,.18);animation:funpulse 1s ease-in-out infinite;white-space:nowrap}
@keyframes funpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
.funq{font-size:20px;font-weight:800;line-height:1.3;margin:12px 6px}.funq.twist{font-size:22px;color:#6b4d1d}
.funa{font-size:20px;font-weight:800;color:#2f7d4f;background:#e8f6ed;border-radius:16px;padding:12px;margin:8px 4px 12px}
.funnew{display:inline-block;background:#ffe6a3;color:#6b4d1d;border-radius:12px;padding:3px 10px;font-size:12px;font-weight:800}
.funbook{text-align:left;max-height:55vh;overflow:auto;-webkit-overflow-scrolling:touch}.funbook h4{margin:12px 0 4px}.funbook p{margin:6px 0;font-size:14px}
.bigbtn.ghost{background:#eef3ee;color:var(--ink)}
.action.fun{grid-column:span 2;background:#fff4d6;display:flex;align-items:center;justify-content:center;gap:10px;font-size:15px}.action.fun .emoji{margin:0}
.fill.bat-hi{background:#8cc9a9}.fill.bat-mid{background:#f2d27a}.fill.bat-lo{background:#ee8f8f}.fill.bat-ch{background:#8fd0e8}
.stat.batstat{grid-column:1/-1}
.pet.batlow #creature{filter:saturate(.55) brightness(.97)}
`;
function funInit() {
  const s = document.createElement('style'); s.id = 'funcss'; s.textContent = FUN_CSS; document.head.appendChild(s);
  batInit();
  setInterval(funTick, 25000);
}
