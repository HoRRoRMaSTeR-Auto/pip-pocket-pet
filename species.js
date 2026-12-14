/* species.js – Tierarten für Pip.
   Jede Art zeichnet nur ihren Körper. Gesicht (Augen, Mund, Wangen), Krone, Schlaf-z und Schmutz setzt index.html darüber.

   Neue Art hinzufügen:
   1. Unten in SPECIES einen Eintrag ergänzen (Schlüssel, Name, Farben pal, Funktion draw).
   2. draw(st, pal, uid) bekommt die Wachstumsstufe st (0 Baby bis 3 Weiser Freund), die Farben pal und eine
      eindeutige Nummer uid (für clipPath-IDs). Sie gibt zurück:
        behind : wird zuerst gezeichnet (Schwanz, Flügel, Ohren hinter dem Kopf)
        body   : Körper/Kopf
        marks  : Muster, Bauch, Schnauze (über dem Körper, unter dem Gesicht)
        front  : Dinge über dem Muster (Hörner, Füße, Schal)
        face   : { dx, dy, s } verschiebt und skaliert das Gesicht (Standard 0, 0, 1)
        crown  : [dx, dy] Position der Krone auf Stufe 3
   3. moves: { walk: 'hop' | 'waddle', fav: Lieblingsbewegung } – siehe ANIM_MS in index.html (z. B. puff, sway, tilt, pounce, munch, stretch).
   4. Optional eye: { fill, hi, line } für Augenfarben auf dunklem Untergrund.
   Zeichenfläche: viewBox 0 0 220 180, Boden bei y = 153, Gesicht mittig bei x = 110. */

const BLOB = 'M48 70Q35 30 65 28Q86 26 91 54Q111 44 132 54Q145 24 164 33Q183 42 169 77Q188 96 177 128Q163 154 138 153L82 153Q53 151 42 127Q34 104 48 70';
const ROUND = 'M110 34C160 34 178 78 176 112C174 140 150 153 110 153C70 153 46 140 44 112C42 78 60 34 110 34Z';
const EGG = 'M110 30C152 30 174 70 174 108C174 140 152 153 110 153C68 153 46 140 46 108C46 70 68 30 110 30Z';
const mirror = s => `<g transform="translate(220 0) scale(-1 1)">${s}</g>`;
/* Teile ohne sichtbare Nähte: erst mit dicker Linie, dann nur Füllung darüber */
const merge = (shapes, fill, line) => `<g fill="${line}" stroke="${line}" stroke-width="6" stroke-linejoin="round">${shapes}</g><g fill="${fill}">${shapes}</g>`;

const SPECIES = {
  /* Fellknäuel: das Original, Farben kommen von der Persönlichkeit */
  pip: {
    name: 'Fellknäuel',
    moves: {walk:'hop',fav:'tilt'},
    pal: null,
    draw(st, pal) {
      const A = pal.accent;
      return {
        behind: st >= 2 ? `<path d="M170 122Q208 116 204 82Q198 108 166 108Z" fill="${A}" stroke="${pal.line}" stroke-width="3" stroke-linejoin="round"/>` : '',
        body: `<path d="${BLOB}" fill="${pal.c}" stroke="${pal.line}" stroke-width="3" stroke-linejoin="round"/>`,
        marks: `<path d="M79 119Q83 101 109 101Q137 101 144 119Q145 140 111 145Q82 143 79 119" fill="${pal.belly}"/>`,
        front: st === 0
          ? `<path d="M108 52Q94 40 99 26Q112 30 111 52Z" fill="${A}"/><path d="M113 52Q116 34 130 32Q130 48 113 52Z" fill="${A}" opacity=".85"/>`
          : `<path d="M61 72Q50 47 66 43Q78 41 83 64M147 63Q157 39 168 48Q175 59 161 77" fill="${A}" opacity=".7"/>`,
        face: { dx: 0, dy: 0, s: 1 },
        crown: [0, 0]
      };
    }
  },

  /* Drache: Hörner ab Stufe 1, Schwanz ab Stufe 1, Flügel ab Stufe 2 */
  dragon: {
    name: 'Drache',
    moves: {walk:'hop',fav:'puff'},
    pal: { c: '#8fd19e', belly: '#f6e6a8', accent: '#f2a65a', line: '#3f7a5a' },
    draw(st, pal) {
      const L = pal.line, A = pal.accent;
      const wing = `<path d="M60 96Q8 92 6 42Q26 62 42 56Q38 72 52 78Q40 82 44 92Z" fill="${A}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`;
      let behind = '';
      if (st >= 2) behind += wing + mirror(wing);
      if (st >= 1) behind += `<path d="M170 136Q214 152 208 108Q202 130 168 124Z" fill="${pal.c}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M200 112L214 102L212 120Z" fill="${A}"/>`;
      const horn = st === 0 ? 'M80 46L74 30L96 40Z' : 'M74 48L60 16L98 38Z';
      const hornR = st === 0 ? 'M140 46L146 30L124 40Z' : 'M146 48L160 16L122 38Z';
      return {
        behind,
        body: `<path d="${ROUND}" fill="${pal.c}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`,
        marks: `<ellipse cx="110" cy="140" rx="30" ry="12" fill="${pal.belly}"/><ellipse cx="110" cy="104" rx="26" ry="18" fill="#b6e5bd"/><circle cx="101" cy="98" r="2.6" fill="${L}"/><circle cx="119" cy="98" r="2.6" fill="${L}"/>`,
        front: `<path d="${horn}" fill="${A}" stroke="${L}" stroke-width="2.5" stroke-linejoin="round"/><path d="${hornR}" fill="${A}" stroke="${L}" stroke-width="2.5" stroke-linejoin="round"/>` +
          (st >= 2 ? `<path d="M92 38L98 24L106 36M114 36L122 24L128 38" fill="${A}" stroke="${L}" stroke-width="2" stroke-linejoin="round"/>` : ''),
        face: { dx: 0, dy: 0, s: 1 },
        crown: [0, -12]
      };
    }
  },

  /* Zebra: Mähne ab Stufe 1, Schwanz ab Stufe 1 */
  zebra: {
    name: 'Zebra',
    moves: {walk:'hop',fav:'stretch'},
    pal: { c: '#ffffff', belly: '#f2f2f2', accent: '#2e3a40', line: '#2e3a40' },
    draw(st, pal, uid) {
      const L = pal.line, id = 'bc' + uid;
      const ear = `<path d="M64 58Q48 16 74 18Q92 24 92 50Z" fill="#fff" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M68 46Q62 28 74 28Q80 34 80 46Z" fill="${L}"/>`;
      let behind = ear + mirror(ear);
      if (st >= 1) behind += `<path d="M86 40L88 14L98 32L104 8L112 30L120 8L124 32L134 14L134 42Z" fill="${L}"/>`;
      if (st >= 1) behind += `<path d="M172 130Q206 134 202 100" stroke="${L}" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="202" cy="96" rx="7" ry="12" fill="${L}"/>`;
      const stripes = ['M30 86Q58 92 72 112', 'M32 118Q56 120 70 136', 'M190 86Q162 92 148 112', 'M188 118Q164 120 150 136', 'M110 30L110 54', 'M92 32Q96 44 94 58', 'M128 32Q124 44 126 58', 'M96 152Q98 142 94 134', 'M124 152Q122 142 126 134'];
      return {
        behind,
        body: `<path d="${ROUND}" fill="#fff" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`,
        marks: `<clipPath id="${id}"><path d="${ROUND}"/></clipPath><g clip-path="url(#${id})" stroke="${L}" stroke-width="9" fill="none" stroke-linecap="round">${stripes.map(d => `<path d="${d}"/>`).join('')}</g><ellipse cx="110" cy="108" rx="29" ry="21" fill="#e9d8bd"/><ellipse cx="101" cy="103" rx="3" ry="2.2" fill="${L}"/><ellipse cx="119" cy="103" rx="3" ry="2.2" fill="${L}"/>`,
        front: '',
        face: { dx: 0, dy: 0, s: 1 },
        crown: [0, -12]
      };
    }
  },

  /* Giraffe: der Hals wächst mit jeder Stufe */
  giraffe: {
    name: 'Giraffe',
    moves: {walk:'hop',fav:'sway'},
    pal: { c: '#f6d27a', belly: '#fff0c4', accent: '#b9783a', line: '#8a6a3a' },
    draw(st, pal) {
      const L = pal.line, A = pal.accent;
      const nk = [8, 18, 30, 40][st], hy = 94 - nk;
      const shapes = `<ellipse cx="110" cy="132" rx="58" ry="21"/><rect x="92" y="${hy + 8}" width="36" height="${132 - hy - 8}" rx="14"/><ellipse cx="110" cy="${hy}" rx="42" ry="34"/>`;
      const legs = `<rect x="70" y="134" width="20" height="19" rx="8" fill="${pal.c}" stroke="${L}" stroke-width="3"/><rect x="130" y="134" width="20" height="19" rx="8" fill="${pal.c}" stroke="${L}" stroke-width="3"/>`;
      const tail = `<path d="M164 128Q190 120 186 146" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="186" cy="148" r="5" fill="${A}"/>`;
      let spots = `<circle cx="80" cy="128" r="7" fill="${A}" opacity=".8"/><circle cx="142" cy="134" r="6" fill="${A}" opacity=".8"/><circle cx="112" cy="142" r="5" fill="${A}" opacity=".8"/>`;
      if (st >= 1) spots += `<circle cx="100" cy="${hy + 36}" r="6" fill="${A}" opacity=".8"/>`;
      if (st >= 2) spots += `<circle cx="122" cy="${hy + 50}" r="5" fill="${A}" opacity=".8"/>`;
      spots += `<circle cx="82" cy="${hy - 16}" r="5" fill="${A}" opacity=".8"/><circle cx="140" cy="${hy - 8}" r="4" fill="${A}" opacity=".8"/>`;
      const ear = `<ellipse cx="62" cy="${hy - 12}" rx="14" ry="8" transform="rotate(-25 62 ${hy - 12})" fill="${pal.c}" stroke="${L}" stroke-width="3"/>`;
      const horn = `<path d="M84 ${hy - 26}L80 ${hy - 44}" stroke="${A}" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="${hy - 46}" r="6" fill="${A}"/>`;
      return {
        behind: legs + tail + ear + mirror(ear),
        body: merge(shapes, pal.c, L),
        marks: spots + `<ellipse cx="110" cy="${hy + 16}" rx="24" ry="16" fill="${pal.belly}"/><circle cx="102" cy="${hy + 12}" r="2.4" fill="${L}"/><circle cx="118" cy="${hy + 12}" r="2.4" fill="${L}"/>`,
        front: horn + mirror(horn),
        face: { dx: 0, dy: hy - 90, s: 0.9 },
        crown: [0, hy - 80]
      };
    }
  },

  /* Fuchs: Schwanz wird buschiger */
  fox: {
    name: 'Fuchs',
    moves: {walk:'hop',fav:'pounce'},
    pal: { c: '#f0904a', belly: '#fff3e3', accent: '#5b3a2e', line: '#8a4a22' },
    draw(st, pal, uid) {
      const L = pal.line, id = 'bc' + uid, ts = [0.6, 0.78, 0.92, 1][st];
      const ear = `<path d="M52 76L44 12L100 46Z" fill="${pal.c}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M58 62L54 30L84 48Z" fill="${pal.accent}"/>`;
      const tail = `<g transform="translate(168 124) scale(${ts}) translate(-168 -124)"><path d="M166 134Q228 152 212 82Q200 112 164 112Z" fill="${pal.c}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="206" cy="92" rx="8" ry="13" transform="rotate(-18 206 92)" fill="#fff8ec"/></g>`;
      return {
        behind: tail + ear + mirror(ear),
        body: `<path d="${ROUND}" fill="${pal.c}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`,
        marks: `<clipPath id="${id}"><path d="${ROUND}"/></clipPath><g clip-path="url(#${id})"><path d="M30 106Q70 90 110 126Q150 90 190 106L190 160L30 160Z" fill="${pal.belly}"/></g><ellipse cx="110" cy="100" rx="6.5" ry="4.6" fill="#3a2a24"/>`,
        front: '',
        face: { dx: 0, dy: 0, s: 1 },
        crown: [0, -12]
      };
    }
  },

  /* Pinguin: Flossen wachsen, ab Stufe 2 mit Schal */
  penguin: {
    name: 'Pinguin',
    moves: {walk:'waddle',fav:'tilt'},
    pal: { c: '#46586b', belly: '#ffffff', accent: '#f5a742', line: '#2a3744' },
    draw(st, pal) {
      const L = pal.line, fl = [18, 24, 30, 32][st];
      const flipper = `<ellipse cx="46" cy="114" rx="11" ry="${fl}" transform="rotate(14 46 114)" fill="${pal.c}" stroke="${L}" stroke-width="3"/>`;
      return {
        behind: flipper + mirror(flipper),
        body: `<path d="${EGG}" fill="${pal.c}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`,
        marks: `<ellipse cx="110" cy="116" rx="44" ry="36" fill="#fff"/><ellipse cx="110" cy="90" rx="45" ry="28" fill="#fff"/><path d="M98 97Q110 90 122 97Q110 109 98 97Z" fill="${pal.accent}" stroke="${L}" stroke-width="2" stroke-linejoin="round"/>`,
        front: `<ellipse cx="86" cy="153" rx="15" ry="6" fill="${pal.accent}" stroke="${L}" stroke-width="2"/><ellipse cx="134" cy="153" rx="15" ry="6" fill="${pal.accent}" stroke="${L}" stroke-width="2"/>` +
          (st >= 2 ? '<path d="M68 122Q110 142 152 122L154 133Q110 153 66 133Z" fill="#e06a6a"/><path d="M138 136L146 154L158 150L150 132Z" fill="#e06a6a"/>' : ''),
        face: { dx: 0, dy: 0, s: 1 },
        crown: [0, -14]
      };
    }
  },

  /* Eule: Federohren ab Stufe 1, Flügel wachsen */
  owl: {
    name: 'Eule',
    moves: {walk:'waddle',fav:'tilt'},
    pal: { c: '#b98a5e', belly: '#f3e2c4', accent: '#8a5e3a', line: '#5b3d27' },
    draw(st, pal) {
      const L = pal.line, A = pal.accent, wl = [20, 26, 30, 34][st];
      const wingS = `<ellipse cx="44" cy="116" rx="12" ry="${wl}" transform="rotate(10 44 116)" fill="${A}" stroke="${L}" stroke-width="3"/>`;
      const tuftH = st === 0 ? 10 : 30;
      const tuft = `<path d="M62 56L54 ${56 - tuftH}L92 42Z" fill="${A}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`;
      const disc = x => `<circle cx="${x}" cy="83" r="21" fill="#fff7e4" stroke="${A}" stroke-width="3"/>`;
      return {
        behind: wingS + mirror(wingS) + tuft + mirror(tuft),
        body: `<path d="M110 32C156 32 176 74 176 112C176 140 152 153 110 153C68 153 44 140 44 112C44 74 64 32 110 32Z" fill="${pal.c}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`,
        marks: `<ellipse cx="110" cy="128" rx="34" ry="22" fill="${pal.belly}"/><path d="M96 124q5 6 10 0M114 124q5 6 10 0M105 134q5 6 10 0" stroke="${A}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".55"/>${disc(88)}${disc(134)}<path d="M104 95L110 88L116 95L110 103Z" fill="#f0a23a" stroke="${L}" stroke-width="2" stroke-linejoin="round"/>`,
        front: `<ellipse cx="92" cy="153" rx="11" ry="5" fill="#f0a23a" stroke="${L}" stroke-width="2"/><ellipse cx="128" cy="153" rx="11" ry="5" fill="#f0a23a" stroke="${L}" stroke-width="2"/>`,
        face: { dx: 0, dy: 0, s: 1 },
        crown: [0, -4]
      };
    }
  },

  /* Panda: Bambus ab Stufe 2 */
  panda: {
    name: 'Panda',
    moves: {walk:'waddle',fav:'munch'},
    pal: { c: '#ffffff', belly: '#f3f3f3', accent: '#2f3a3a', line: '#2f3a3a' },
    eye: { fill: '#ffffff', hi: '#2f3a3a', line: '#ffffff' },
    draw(st, pal) {
      const L = pal.line;
      const bamboo = `<g transform="rotate(10 178 110)"><rect x="174" y="64" width="8" height="90" rx="3" fill="#8bc76a" stroke="#4f8a3c" stroke-width="2"/><path d="M176 92Q198 82 204 96Q188 102 176 96Z" fill="#a6d986" stroke="#4f8a3c" stroke-width="2"/><path d="M180 76Q160 68 156 80Q170 86 180 82Z" fill="#a6d986" stroke="#4f8a3c" stroke-width="2"/></g>`;
      return {
        behind: `<circle cx="68" cy="48" r="17" fill="${L}"/><circle cx="152" cy="48" r="17" fill="${L}"/>`,
        body: `<path d="${ROUND}" fill="#fff" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`,
        marks: `<ellipse cx="86" cy="84" rx="16" ry="20" transform="rotate(20 86 84)" fill="${L}"/><ellipse cx="134" cy="84" rx="16" ry="20" transform="rotate(-20 134 84)" fill="${L}"/><ellipse cx="110" cy="99" rx="7" ry="5" fill="${L}"/>`,
        front: `<ellipse cx="54" cy="140" rx="19" ry="15" transform="rotate(-20 54 140)" fill="${L}"/><ellipse cx="166" cy="140" rx="19" ry="15" transform="rotate(20 166 140)" fill="${L}"/>` + (st >= 2 ? bamboo : ''),
        face: { dx: 0, dy: 0, s: 1 },
        crown: [0, -12]
      };
    }
  }
};
const SPECIES_ORDER = ['pip', 'dragon', 'zebra', 'giraffe', 'fox', 'penguin', 'owl', 'panda'];
