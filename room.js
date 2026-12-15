/* room.js – Pips Zimmer: Wände, Böden, Möbel, Licht. Alles ist als SVG gezeichnet (keine Emojis, läuft auch auf älteren Handys).

   Zeichenfläche: viewBox 0 0 360 230. Wand y 0..148, Boden y 148..230.
   Ein Teil hat den Ursprung (0,0) unten in der Mitte (Boden, Teppich), oben in der Mitte (Decke) oder in der Mitte (Wand).

   Neues Teil hinzufügen: unten in FURN einen Eintrag ergänzen:
     name, cat (Rubrik, siehe EDCATS), price (0 = gratis), layer: 'floor' | 'rug' | 'wall' | 'ceil'
     row: 'back' | 'front' (nur floor: hinten an der Wand oder weiter vorn), w, h (Größe in Einheiten)
     draw(o): gibt SVG zurück. o = { uid, on (Licht an), col (Lichtfarbe), tod ('day'|'dusk'|'night'), now (Date) }
     glow (optional): { kind: 'lamp'|'string'|'fire'|'night'|'proj'|'aqua', pts: [[dx, dy, radius], ...] }
     lift (nur Betten): wie hoch Pip beim Schlafen sitzt, cover() (optional): Decke, die über Pip liegt
   Die Katalog-Schlüssel beginnen mit f_ (Möbel), w_ (Wände), fl_ (Böden), damit sie sich nicht mit den alten Fundstücken beißen. */

const RW = 360, RH = 230, FLOOR_Y = 148, ROW_Y = { back: 176, front: 204, rug: 200 };
const LN = '#7a6859';
const rc = (x, y, w, h, r, f, sw) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" fill="${f}" stroke="${LN}" stroke-width="${sw === undefined ? 2 : sw}"/>`;
const el = (cx, cy, rx, ry, f, sw) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${LN}" stroke-width="${sw === undefined ? 2 : sw}"/>`;
const ci = (cx, cy, r, f, sw) => el(cx, cy, r, r, f, sw);
const pa = (d, f, sw) => `<path d="${d}" fill="${f}" stroke="${LN}" stroke-width="${sw === undefined ? 2 : sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ln = (d, c, sw) => `<path d="${d}" fill="none" stroke="${c || LN}" stroke-width="${sw || 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
const gg = (t, s, cls) => `<g${cls ? ` class="${cls}"` : ''} transform="${t}">${s}</g>`;
const txt = (x, y, s, size, f) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="${f}">${s}</text>`;
const starP = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * Math.PI / 180, rr = i % 2 ? r * .46 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1) } return d + 'Z' };
const star = (cx, cy, r, f, sw) => pa(starP(cx, cy, r), f, sw === undefined ? 1.5 : sw);
const BK = (x, b, w, h, c) => rc(x, b - h, w, h, 1.5, c, 1.5);
const cloudS = (f, sw) => ci(-22, 0, 14, f, sw) + ci(0, -8, 18, f, sw) + ci(22, 0, 14, f, sw) + rc(-22, -2, 44, 14, 7, f, sw);
const LCOL = { warm: '#ffd27a', rose: '#ffa6cf', mint: '#8ff0cf', blue: '#9cc2ff', lilac: '#c9a6ff' };
const LCOL_NAMES = { warm: 'Warmweiß', rose: 'Rosa', mint: 'Minze', blue: 'Blau', lilac: 'Flieder' };
const BULBS = ['#ff9fb8', '#ffd36b', '#8fe3c8', '#9cc2ff'];

/* ---------- Wände (y 0..148) ---------- */
const WSTARS = [[30, 20], [70, 46], [110, 16], [150, 60], [200, 22], [240, 52], [290, 18], [330, 44], [60, 100], [130, 110], [220, 96], [310, 104], [180, 126], [20, 70], [270, 84]];
const wallBase = c => `<rect width="360" height="148" fill="${c}"/>`;
const WALLS = {
  w_mint: { name: 'Minze', price: 0, trim: '#b6dcc6', draw: () => wallBase('#d9f0e3') },
  w_sky: { name: 'Himmelblau', price: 0, trim: '#b3cfea', draw: () => wallBase('#d3e7f9') },
  w_peach: { name: 'Pfirsich', price: 0, trim: '#efc9a4', draw: () => wallBase('#fde5cd') },
  w_stripe: { name: 'Streifen', price: 6, trim: '#c9b8ea', draw: () => { let s = wallBase('#ebe3f9'); for (let i = 0; i < 9; i++) s += `<rect x="${i * 40 + 10}" width="20" height="148" fill="#dccff3"/>`; return s } },
  w_dots: { name: 'Pünktchen', price: 6, trim: '#f1b9c9', draw: () => { let s = wallBase('#fde3ea'); for (let r = 0; r < 5; r++)for (let c = 0; c < 10; c++)s += `<circle cx="${c * 36 + (r % 2 ? 18 : 0) + 10}" cy="${r * 32 + 16}" r="5" fill="#f9c3d2"/>`; return s } },
  w_clouds: { name: 'Wolken', price: 8, trim: '#b3d3ee', draw: () => wallBase('#cfe8fb') + gg('translate(60 40)', cloudS('#fff', 0)) + gg('translate(200 24) scale(.8)', cloudS('#fff', 0)) + gg('translate(300 80)', cloudS('#fff', 0)) + gg('translate(120 110) scale(.7)', cloudS('#fff', 0)) },
  w_brick: { name: 'Ziegel', price: 8, trim: '#c98e72', draw: () => { let s = wallBase('#e9b99c'); for (let r = 0; r < 10; r++) { s += `<path d="M0 ${r * 15}H360" stroke="#cf967a" stroke-width="2"/>`; for (let c = 0; c < 10; c++)s += `<path d="M${c * 40 + (r % 2 ? 20 : 0)} ${r * 15}v15" stroke="#cf967a" stroke-width="2"/>` } return s } },
  w_stars: { name: 'Sternenhimmel', price: 10, trim: '#3a4577', draw: () => wallBase('#2b3566') + WSTARS.map((p, i) => star(p[0], p[1], i % 3 ? 4 : 6, '#ffe58a', 0)).join('') + ci(300, 40, 16, '#fff3c0', 0) + ci(308, 34, 14, '#2b3566', 0) },
  w_forest: { name: 'Wald', price: 12, trim: '#7fb27a', draw: () => { let s = wallBase('#d4ecc9'); for (let i = 0; i < 9; i++) { const x = i * 42 + 10, h = 60 + (i * 37 % 40); s += `<rect x="${x + 14}" y="${140 - 10}" width="8" height="16" fill="#9a7650"/><path d="M${x} 140L${x + 18} ${140 - h}L${x + 36} 140Z" fill="${i % 2 ? '#7fb87a' : '#68a86a'}"/>` } return s } },
  w_ocean: { name: 'Meer', price: 12, trim: '#8fc6dc', draw: () => { let s = wallBase('#c6e9f4'); for (let r = 0; r < 4; r++) { let d = `M0 ${28 + r * 34}`; for (let i = 0; i < 18; i++)d += 'q10 -8 20 0'; s += `<path d="${d}" fill="none" stroke="#9fd3e8" stroke-width="3"/>` } s += [[60, 50], [230, 88], [320, 30]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="12" ry="6" fill="#ff9f5a"/><path d="M${p[0] + 10} ${p[1]}l10 -6v12z" fill="#ff9f5a"/><circle cx="${p[0] - 6}" cy="${p[1] - 1}" r="1.6" fill="#333"/>`).join(''); s += [[130, 40], [140, 28], [280, 120], [100, 110]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="none" stroke="#fff" stroke-width="2"/>`).join(''); return s } },
  w_space: { name: 'Weltraum', price: 14, trim: '#4a3d80', draw: () => wallBase('#2a2150') + WSTARS.map((p, i) => ci(p[0], p[1], i % 3 ? 1.5 : 2.5, '#fff', 0)).join('') + ci(80, 70, 22, '#ff9f5a', 0) + `<ellipse cx="80" cy="70" rx="36" ry="7" fill="none" stroke="#ffd7a8" stroke-width="3" transform="rotate(-18 80 70)"/>` + ci(270, 50, 14, '#b9a3e6', 0) + ci(220, 116, 8, '#8fd3f4', 0) }
};

/* ---------- Böden (y 148..230) ---------- */
const FLOORS = {
  fl_wood: { name: 'Holz hell', price: 0, draw: () => { let s = '<rect y="148" width="360" height="82" fill="#e8c999"/>'; for (let i = 0; i < 6; i++) { s += `<path d="M0 ${148 + i * 14}H360" stroke="#d3ae7c" stroke-width="2"/>`; for (let c = 0; c < 6; c++)s += `<path d="M${c * 70 + (i % 2 ? 35 : 0)} ${148 + i * 14}v14" stroke="#d3ae7c" stroke-width="2"/>` } return s } },
  fl_wood2: { name: 'Holz dunkel', price: 0, draw: () => { let s = '<rect y="148" width="360" height="82" fill="#bb8a5c"/>'; for (let i = 0; i < 6; i++) { s += `<path d="M0 ${148 + i * 14}H360" stroke="#a37449" stroke-width="2"/>`; for (let c = 0; c < 6; c++)s += `<path d="M${c * 70 + (i % 2 ? 35 : 0)} ${148 + i * 14}v14" stroke="#a37449" stroke-width="2"/>` } return s } },
  fl_carpet: { name: 'Grüner Teppichboden', price: 6, draw: () => '<rect y="148" width="360" height="82" fill="#bfe3c5"/><rect y="148" width="360" height="82" fill="#d6efd9" opacity=".5"/>' + Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 47) % 360}" cy="${156 + (i * 31) % 70}" r="2" fill="#a9d4b0"/>`).join('') },
  fl_pink: { name: 'Rosa Teppichboden', price: 6, draw: () => '<rect y="148" width="360" height="82" fill="#f7cfdc"/>' + Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 53) % 360}" cy="${156 + (i * 29) % 70}" r="2" fill="#f0b6c8"/>`).join('') },
  fl_checker: { name: 'Karo', price: 8, draw: () => { let s = ''; for (let r = 0; r < 6; r++)for (let c = 0; c < 12; c++)s += `<rect x="${c * 30}" y="${148 + r * 14}" width="30" height="14" fill="${(r + c) % 2 ? '#e6f0fb' : '#bcd6f0'}"/>`; return s } },
  fl_stone: { name: 'Steinplatten', price: 8, draw: () => { let s = '<rect y="148" width="360" height="82" fill="#d6d9df"/>'; for (let i = 0; i < 6; i++) { s += `<path d="M0 ${148 + i * 14}H360" stroke="#bfc3cb" stroke-width="2"/>`; for (let c = 0; c < 8; c++)s += `<path d="M${c * 50 + (i % 2 ? 25 : 0)} ${148 + i * 14}v14" stroke="#bfc3cb" stroke-width="2"/>` } return s } },
  fl_grass: { name: 'Wiese', price: 10, draw: () => { let s = '<rect y="148" width="360" height="82" fill="#a9dc98"/>'; for (let i = 0; i < 26; i++) { const x = (i * 41) % 350 + 6, y = 158 + (i * 23) % 64; s += `<path d="M${x} ${y}l-3 -6M${x} ${y}v-7M${x} ${y}l3 -6" stroke="#79bb68" stroke-width="2" stroke-linecap="round"/>`; if (i % 5 === 0) s += `<circle cx="${x + 9}" cy="${y - 3}" r="3" fill="${i % 2 ? '#fff' : '#ffd966'}"/>` } return s } },
  fl_cloud: { name: 'Wolkenboden', price: 10, draw: () => '<rect y="148" width="360" height="82" fill="#d6e8ff"/>' + [[40, 170, 30], [130, 190, 36], [230, 168, 28], [310, 196, 34], [90, 216, 26], [200, 218, 30]].map(p => ci(p[0], p[1], p[2], '#f4f9ff', 0)).join('') }
};

/* ---------- Himmel im Fenster ---------- */
const SKY = { day: ['#8fd3f4', '#e3f5ff'], dusk: ['#f59f78', '#fbe2b6'], night: ['#141d47', '#3b4a88'] };
function skyView(o, clip, w, h) {
  const c = SKY[o.tod] || SKY.day, id = o.uid, night = o.tod === 'night';
  let s = `<defs><linearGradient id="sk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><clipPath id="cp${id}">${clip}</clipPath></defs><g clip-path="url(#cp${id})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="url(#sk${id})"/>`;
  if (night) { s += ci(-w * .14, -h * .2, h * .1, '#fff3c0', 0); [[.15, -.28], [.3, -.05], [-.28, .02], [.05, -.12], [.32, -.3]].forEach(p => { s += ci(p[0] * w, p[1] * h, 1.6, '#fff', 0) }) }
  else { s += ci(w * .16, -h * .22, h * .1, o.tod === 'dusk' ? '#ff9a5a' : '#ffe27a', 0) + gg(`translate(${-w * .1} ${-h * .06}) scale(.5)`, cloudS('#fff', 0)) }
  s += `<path d="M${-w / 2} ${h / 2}V${h * .2}Q${-w * .2} ${h * .04} 0 ${h * .22}T${w / 2} ${h * .14}V${h / 2}Z" fill="${night ? '#27425a' : '#8fcf8f'}"/></g>`;
  return s;
}
const sillOf = (w, y) => rc(-w / 2 - 5, y, w + 10, 7, 2, '#efe7d8');

/* ---------- Möbel und Deko ---------- */
const FURN = {
  /* Betten */
  f_bed_basket: {
    name: 'Körbchen', cat: 'bed', price: 0, layer: 'floor', row: 'front', w: 86, h: 28, lift: 11,
    draw: () => pa('M-40 -12Q-38 0 -16 0H16Q38 0 40 -12Z', '#d9aa68') + el(0, -12, 40, 11, '#ecc88f') + el(0, -13, 31, 7.5, '#fbdde3') + ln('M-30 -10Q0 -4 30 -10', '#e6a8b8', 2) + ln('M-24 -6V-1M-8 -4V0M8 -4V0M24 -6V-1', '#b98a52', 2)
  },
  f_bed_pillow: {
    name: 'Kuschelkissen', cat: 'bed', price: 8, layer: 'floor', row: 'front', w: 94, h: 28, lift: 13,
    draw: () => el(0, -12, 46, 13, '#ffd3df') + el(0, -15, 34, 8, '#ffe8ee') + ci(0, -15, 3, '#ff9fb8', 1.5) + ln('M-44 -8Q0 8 44 -8', '#f5a8bc', 1.5)
  },
  f_bed_wood: {
    name: 'Holzbett', cat: 'bed', price: 24, layer: 'floor', row: 'back', w: 120, h: 64, lift: 31,
    draw: () => rc(-58, -58, 9, 58, 4, '#c98f5a') + rc(-60, -62, 13, 8, 4, '#d9a06a') + rc(47, -30, 9, 30, 3, '#c98f5a') + rc(-52, -20, 100, 9, 3, '#d9a06a') + rc(-50, -9, 6, 9, 2, '#b87d4c') + rc(42, -9, 6, 9, 2, '#b87d4c') + rc(-48, -31, 96, 13, 5, '#fff6ea') + el(-34, -38, 17, 8, '#cfe7ff') + pa('M-12 -30Q4 -40 22 -32L46 -30V-18H-12Z', '#9fd0e8') + ln('M-4 -30V-19M10 -33V-19M24 -31V-19', '#7fb6d2', 2),
    cover: () => pa('M-8 -33Q12 -62 34 -46L46 -33V-18H-8Z', '#9fd0e8') + ln('M2 -30V-19M16 -40V-19M30 -38V-19', '#7fb6d2', 2)
  },
  f_bed_tent: {
    name: 'Tipi-Zelt', cat: 'bed', price: 28, layer: 'floor', row: 'back', w: 106, h: 104, lift: 2,
    draw: () => pa('M-52 0L0 -90L52 0Z', '#f5c9a5') + pa('M-52 0L0 -90L-24 0Z', '#f0b98f', 0) + pa('M52 0L0 -90L24 0Z', '#f0b98f', 0) + pa('M-18 0L0 -54L18 0Z', '#8a6a5a') + ln('M-18 0L0 -54L18 0', LN, 2) + pa('M-18 0L0 -54L-32 0Z', '#f5c9a5') + ln('M0 -90V-102', '#8a6a4a', 3) + pa('M0 -102L16 -97L0 -92Z', '#f27f93') + ci(-34, -14, 3, '#fff', 0) + ci(34, -14, 3, '#fff', 0) + ci(-14, -52, 3, '#fff', 0) + ci(14, -52, 3, '#fff', 0)
  },
  f_bed_hammock: {
    name: 'Hängematte', cat: 'bed', price: 22, layer: 'floor', row: 'back', w: 120, h: 72, lift: 31,
    draw: () => rc(-60, -68, 7, 68, 3, '#b88a58') + rc(53, -68, 7, 68, 3, '#b88a58') + pa('M-54 -60Q0 -6 54 -60L54 -52Q0 6 -54 -52Z', '#8fd1c6') + ln('M-54 -60Q0 -6 54 -60', '#6fb3a8', 2) + ln('M-30 -44L-26 -33M0 -33V-20M30 -44L26 -33', '#6fb3a8', 2) + ln('M-54 -60L-57 -66M54 -60L57 -66', LN, 2)
  },
  f_bed_star: {
    name: 'Sternenbett', cat: 'bed', price: 40, layer: 'floor', row: 'back', w: 128, h: 110, lift: 33,
    draw: () => rc(-62, -106, 7, 106, 3, '#b9a3e6') + rc(55, -106, 7, 106, 3, '#b9a3e6') + pa('M-66 -106H66L58 -90H-58Z', '#d9c9f6') + pa('M-64 -102Q-48 -70 -60 -36L-48 -36Q-38 -70 -52 -94Z', '#e8dcfb') + pa('M64 -102Q48 -70 60 -36L48 -36Q38 -70 52 -94Z', '#e8dcfb') + star(-30, -98, 5, '#ffd966') + star(0, -98, 5, '#ffd966') + star(30, -98, 5, '#ffd966') + rc(-58, -22, 116, 9, 3, '#c8b5ee') + rc(-56, -35, 112, 14, 5, '#fff') + el(-38, -42, 16, 8, '#ffe3ee') + pa('M-14 -34Q4 -44 24 -36L56 -34V-21H-14Z', '#c9b3f2') + star(20, -27, 5, '#ffd966'),
    cover: () => pa('M-12 -36Q6 -66 28 -50L56 -36V-21H-12Z', '#c9b3f2') + star(26, -36, 6, '#ffd966')
  },
  /* Sitzen */
  f_sofa: {
    name: 'Sofa', cat: 'sit', price: 22, layer: 'floor', row: 'back', w: 132, h: 66,
    draw: () => rc(-60, -62, 120, 40, 12, '#f4a6a6') + rc(-52, -34, 104, 26, 8, '#f9bcbc') + rc(-66, -46, 22, 44, 9, '#ee9494') + rc(44, -46, 22, 44, 9, '#ee9494') + rc(-58, -6, 8, 6, 2, '#9a6a58') + rc(50, -6, 8, 6, 2, '#9a6a58') + ln('M-18 -34V-10M18 -34V-10', '#e48f8f', 1.5)
  },
  f_armchair: {
    name: 'Sessel', cat: 'sit', price: 14, layer: 'floor', row: 'back', w: 76, h: 66,
    draw: () => rc(-30, -64, 60, 44, 12, '#f6d776') + rc(-24, -34, 48, 26, 8, '#fae7a0') + rc(-36, -46, 16, 44, 8, '#efc85a') + rc(20, -46, 16, 44, 8, '#efc85a') + rc(-28, -6, 6, 6, 2, '#9a6a58') + rc(22, -6, 6, 6, 2, '#9a6a58')
  },
  f_beanbag: {
    name: 'Sitzsack', cat: 'sit', price: 10, layer: 'floor', row: 'front', w: 70, h: 48,
    draw: () => pa('M-33 0Q-38 -28 -14 -40Q0 -48 14 -40Q38 -28 33 0Q0 6 -33 0Z', '#86cdee') + ln('M-14 -40Q-6 -26 -18 -12M14 -40Q6 -26 18 -12', '#5fb0d8', 1.5) + el(-8, -32, 8, 4, '#b8e3f7', 0)
  },
  f_stool: {
    name: 'Hocker', cat: 'sit', price: 5, layer: 'floor', row: 'front', w: 40, h: 32,
    draw: () => ln('M-12 -22L-15 0M12 -22L15 0M0 -18V0', '#a97748', 4) + pa('M-18 -28V-24Q0 -18 18 -24V-28Z', '#d09457') + el(0, -28, 18, 6, '#e8b97e')
  },
  /* Tische und Regale */
  f_table: {
    name: 'Tisch mit Blume', cat: 'store', price: 12, layer: 'floor', row: 'back', w: 84, h: 96,
    draw: () => ln('M-30 -46L-34 0M30 -46L34 0', '#b88652', 5) + rc(-40, -52, 80, 8, 3, '#dba46b') + pa('M-5 -52Q-11 -64 -6 -70H6Q11 -64 5 -52Z', '#9fd0e8') + ln('M0 -70V-84', '#6aa86a', 2) + ci(0, -88, 5.5, '#ff9fb8', 1.5) + ci(-7, -80, 4, '#ffd36b', 1.2)
  },
  f_desk: {
    name: 'Schreibtisch', cat: 'store', price: 16, layer: 'floor', row: 'back', w: 104, h: 76,
    draw: () => rc(-48, -38, 6, 38, 2, '#b08650') + rc(8, -38, 40, 38, 3, '#d9b585') + ln('M8 -19H48', '#b08650', 2) + ci(28, -28, 2.2, '#8a6a45', 1) + ci(28, -10, 2.2, '#8a6a45', 1) + rc(-52, -46, 104, 8, 3, '#c8a67a') + rc(-42, -56, 24, 10, 2, '#e57f84') + rc(-40, -65, 21, 9, 2, '#6fb3e0') + rc(18, -62, 12, 16, 2, '#9fd0e8') + ln('M21 -62L19 -72M25 -62V-74M28 -62L31 -71', '#e9a23b', 2)
  },
  f_shelf: {
    name: 'Bücherregal', cat: 'store', price: 18, layer: 'floor', row: 'back', w: 84, h: 122,
    draw: () => rc(-40, -120, 80, 120, 4, '#dca66d') + rc(-35, -115, 70, 110, 2, '#f2dcb8', 1.5) + BK(-34, -88, 9, 24, '#e57f84') + BK(-24, -88, 8, 20, '#6fb3e0') + BK(-15, -88, 10, 26, '#f6d776') + BK(-4, -88, 8, 18, '#8fd1a6') + ci(24, -97, 9, '#f2c6a0', 1.5) + BK(-34, -58, 10, 22, '#b9a3e6') + BK(-23, -58, 9, 26, '#e57f84') + pa('M16 -58l2-10h14l2 10z', '#e6845f') + ln('M25 -68V-76', '#6fc487', 3) + ci(25, -79, 4, '#ff9fb8', 1) + rc(-34, -48, 20, 20, 2, '#f6d776') + rc(-10, -42, 16, 14, 2, '#9fd0e8') + BK(12, -28, 8, 22, '#6fb3e0') + BK(21, -28, 10, 18, '#e57f84') + rc(-37, -88, 74, 5, 1, '#c68e55', 1.5) + rc(-37, -58, 74, 5, 1, '#c68e55', 1.5) + rc(-37, -28, 74, 5, 1, '#c68e55', 1.5)
  },
  f_chest: {
    name: 'Spielzeugkiste', cat: 'store', price: 10, layer: 'floor', row: 'front', w: 78, h: 48,
    draw: () => rc(-36, -28, 72, 28, 4, '#8fc8e8') + pa('M-38 -28Q-38 -44 0 -44Q38 -44 38 -28Z', '#a9d8f2') + ln('M-38 -28H38', '#5fa0c4', 2) + rc(-5, -33, 10, 10, 2, '#f6d776') + star(-20, -14, 5.5, '#fff') + star(20, -14, 5.5, '#fff')
  },
  f_dresser: {
    name: 'Kommode', cat: 'store', price: 14, layer: 'floor', row: 'back', w: 90, h: 60,
    draw: () => rc(-41, -52, 82, 52, 4, '#e8b98f') + rc(-44, -57, 88, 6, 3, '#f0c9a4') + ln('M-41 -35H41M-41 -18H41', '#c78f62', 2) + ci(-12, -43, 2.6, '#8a6a45', 1) + ci(12, -43, 2.6, '#8a6a45', 1) + ci(-12, -26, 2.6, '#8a6a45', 1) + ci(12, -26, 2.6, '#8a6a45', 1) + ci(-12, -9, 2.6, '#8a6a45', 1) + ci(12, -9, 2.6, '#8a6a45', 1) + rc(-38, -4, 8, 4, 1, '#b08650', 0) + rc(30, -4, 8, 4, 1, '#b08650', 0)
  },
  /* Pflanzen und Aquarium */
  f_plant: {
    name: 'Zimmerpflanze', cat: 'plant', price: 6, layer: 'floor', row: 'front', w: 66, h: 84,
    draw: () => [-50, -25, 0, 25, 50].map((a, i) => gg(`rotate(${a} 0 -28)`, pa('M0 -28Q-18 -52 -12 -80Q4 -62 0 -28Z', i % 2 ? '#7ccf8a' : '#62bf79'))).join('') + pa('M-15 -26H15L12 0H-12Z', '#e6845f') + rc(-17, -31, 34, 7, 2, '#f0997a')
  },
  f_cactus: {
    name: 'Kaktus', cat: 'plant', price: 5, layer: 'floor', row: 'front', w: 40, h: 62,
    draw: () => rc(-20, -42, 9, 20, 4, '#6fc487') + rc(-20, -30, 16, 9, 4, '#6fc487') + rc(11, -48, 9, 20, 4, '#6fc487') + rc(4, -38, 16, 9, 4, '#6fc487') + rc(-9, -54, 18, 36, 9, '#6fc487') + ci(0, -57, 4.5, '#ff9fb8', 1.5) + ln('M-4 -44h-3M4 -38h3M-3 -32h-3', '#3f8f58', 1.5) + pa('M-14 -22H14L11 0H-11Z', '#f0b24a') + rc(-16, -27, 32, 6, 2, '#f6c76a')
  },
  f_aquarium: {
    name: 'Aquarium', cat: 'plant', price: 30, layer: 'floor', row: 'back', w: 90, h: 70,
    glow: { kind: 'aqua', pts: [[0, -40, 70]] },
    draw: o => rc(-40, -20, 80, 20, 3, '#b9855a') + rc(-38, -64, 76, 46, 6, '#d5f1fc') + rc(-35, -57, 70, 36, 4, o.on ? '#8fe0ff' : '#9fdcf5', 0) + pa('M-35 -24Q0 -32 35 -24V-21H-35Z', '#f2dca8', 0) + ln('M-22 -24Q-28 -40 -20 -50', '#5db573', 4) + ln('M-14 -24Q-8 -38 -12 -46', '#5db573', 3) + ln('M24 -24Q30 -36 24 -46', '#5db573', 4) + gg('translate(-8 -42)', `<g class="fish">${el(0, 0, 8, 5, '#ff9f5a', 1.5)}${pa('M7 0L14 -5V5Z', '#ff9f5a', 1.5)}${ci(-4, -1, 1.3, '#333', 0)}</g>`) + gg('translate(10 -32)', `<g class="fish f2">${el(0, 0, 6, 4, '#ffd966', 1.5)}${pa('M5 0L11 -4V4Z', '#ffd966', 1.5)}${ci(-3, -1, 1.1, '#333', 0)}</g>`) + ci(18, -46, 2, '#fff', 1) + ci(21, -52, 1.5, '#fff', 1) + rc(-41, -68, 82, 6, 3, '#8a6a52')
  },
  f_palm: {
    name: 'Palme', cat: 'plant', price: 12, layer: 'floor', row: 'back', w: 84, h: 124,
    draw: () => ln('M0 -24Q-6 -60 4 -90', '#a97c50', 8) + [0, 45, 90, -45, -90].map((a, i) => gg(`rotate(${a} 4 -90)`, pa('M4 -90Q-16 -116 -40 -100Q-18 -98 4 -90Z', i % 2 ? '#7ccf8a' : '#62bf79'))).join('') + pa('M-16 -26H16L12 0H-12Z', '#e6845f') + rc(-18, -31, 36, 7, 2, '#f0997a')
  },
  /* Spielzeug */
  f_blocks: {
    name: 'Bauklötze', cat: 'toy', price: 5, layer: 'floor', row: 'front', w: 64, h: 46,
    draw: () => rc(-30, -21, 21, 21, 2, '#f27f93') + txt(-19.5, -6, 'A', 14, '#fff') + rc(-8, -21, 21, 21, 2, '#6fb3e0') + txt(2.5, -6, 'B', 14, '#fff') + gg('rotate(8 8 -33)', rc(-3, -43, 21, 21, 2, '#f6d776') + txt(7.5, -28, 'C', 14, '#fff'))
  },
  f_teddy: {
    name: 'Plüschbär', cat: 'toy', price: 8, layer: 'floor', row: 'front', w: 46, h: 60,
    draw: () => el(-9, -3, 7, 5, '#c8935f') + el(9, -3, 7, 5, '#c8935f') + el(0, -20, 15, 18, '#c8935f') + el(0, -18, 9, 11, '#f0d2a8', 0) + el(-16, -22, 5, 9, '#c8935f') + el(16, -22, 5, 9, '#c8935f') + ci(-11, -58, 5.5, '#c8935f') + ci(11, -58, 5.5, '#c8935f') + ci(0, -46, 14, '#c8935f') + el(0, -42, 6.5, 5, '#f0d2a8', 0) + el(0, -44, 2.2, 1.6, '#5b3d27', 0) + ci(-5, -49, 1.7, '#3a2a24', 0) + ci(5, -49, 1.7, '#3a2a24', 0) + pa('M0 -31L-7 -27V-34Z M0 -31L7 -27V-34Z', '#f27f93', 1.5)
  },
  f_horse: {
    name: 'Schaukelpferd', cat: 'toy', price: 14, layer: 'floor', row: 'front', w: 72, h: 68,
    draw: () => ln('M-32 -4Q0 10 32 -4', '#c68e55', 5) + ln('M-16 -10L-18 -26M18 -10L18 -26', '#c68e55', 4) + el(0, -34, 24, 12, '#f5d6a6') + pa('M16 -38L26 -60Q32 -64 38 -56L38 -46Q32 -34 22 -34Z', '#f5d6a6') + pa('M22 -58Q14 -50 16 -38L20 -42Z', '#e57f84') + rc(-6, -46, 12, 6, 2, '#e57f84') + ln('M-24 -40Q-34 -34 -30 -24', '#e57f84', 4) + ci(32, -54, 1.6, '#3a2a24', 0)
  },
  f_globe: {
    name: 'Globus', cat: 'toy', price: 10, layer: 'floor', row: 'front', w: 44, h: 58,
    draw: () => el(0, -2, 13, 3.5, '#b88652') + ln('M0 -2V-14', LN, 4) + ci(0, -36, 19, '#8fd3f4') + pa('M-9 -46Q-3 -52 4 -46Q2 -40 -6 -40Z', '#7ccf8a', 0) + pa('M6 -34Q14 -38 15 -28Q10 -24 6 -28Z', '#7ccf8a', 0) + pa('M-12 -30Q-6 -34 -2 -28Q-8 -22 -13 -26Z', '#7ccf8a', 0) + ln('M-22 -22Q-26 -48 -12 -54', '#d9a06a', 3)
  },
  f_drum: {
    name: 'Trommel', cat: 'toy', price: 6, layer: 'floor', row: 'front', w: 44, h: 42,
    draw: () => rc(-18, -26, 36, 26, 3, '#f27f93') + el(0, -26, 18, 6, '#fbd0d8') + ln('M-18 -22L-9 -4L0 -22L9 -4L18 -22', '#fff', 2) + ln('M-6 -38L4 -28M8 -40L2 -28', '#d9a06a', 3)
  },
  /* Teppiche */
  f_rug_round: {
    name: 'Runder Teppich', cat: 'rug', price: 0, layer: 'rug', w: 116, h: 30,
    draw: () => el(0, -14, 56, 14, '#f6c9a0') + el(0, -14, 42, 10, '#fbe0c4', 1.5) + el(0, -14, 26, 6, '#f6c9a0', 1.5)
  },
  f_rug_rect: {
    name: 'Streifenteppich', cat: 'rug', price: 6, layer: 'rug', w: 132, h: 30,
    draw: () => pa('M-52 -26H52L62 0H-62Z', '#9fd0e8') + pa('M-40 -20H40L47 -6H-47Z', '#cfe8f6', 1.5) + ln('M-14 -20L-17 -6M14 -20L17 -6', '#9fd0e8', 2)
  },
  f_rug_star: {
    name: 'Sternteppich', cat: 'rug', price: 8, layer: 'rug', w: 104, h: 34,
    draw: () => gg('translate(0 -16) scale(1 .42)', star(0, 0, 50, '#ffd966', 3))
  },
  f_rug_flower: {
    name: 'Blumenteppich', cat: 'rug', price: 8, layer: 'rug', w: 108, h: 32,
    draw: () => gg('translate(0 -15) scale(1 .42)', [0, 60, 120, 180, 240, 300].map(a => gg(`rotate(${a})`, el(0, -26, 15, 22, '#ffb3c8', 3))).join('') + ci(0, 0, 14, '#ffd966', 3))
  },
  f_rug_cloud: {
    name: 'Wolkenteppich', cat: 'rug', price: 8, layer: 'rug', w: 112, h: 30,
    draw: () => gg('translate(0 -14) scale(1.2 .55)', `<g fill="${LN}" stroke="${LN}" stroke-width="7" stroke-linejoin="round">${cloudS('#fff', 0)}</g>` + cloudS('#d8ecfb', 0))
  },
  /* Licht */
  f_lamp_floor: {
    name: 'Stehlampe', cat: 'light', price: 8, layer: 'floor', row: 'back', w: 52, h: 124,
    glow: { kind: 'lamp', pts: [[0, -104, 96]] },
    draw: o => el(0, -2, 15, 4, '#8a7a6a') + ln('M0 -2V-96', '#8a7a6a', 4) + pa('M-18 -124H18L25 -92H-25Z', o.on ? o.col : '#f4e6b8') + ln('M-18 -124H18', LN, 2)
  },
  f_lamp_table: {
    name: 'Tischlampe', cat: 'light', price: 5, layer: 'floor', row: 'front', w: 50, h: 70,
    glow: { kind: 'lamp', pts: [[0, -44, 74]] },
    draw: o => ln('M-14 -20L-16 0M14 -20L16 0', '#b88652', 4) + rc(-19, -25, 38, 5, 2, '#d9a06a') + pa('M-6 -25Q0 -35 6 -25Z', '#8a7a6a') + ln('M0 -34V-42', '#8a7a6a', 3) + pa('M-14 -52H14L18 -36H-18Z', o.on ? o.col : '#f4e6b8')
  },
  f_pendant: {
    name: 'Hängelampe', cat: 'light', price: 8, layer: 'ceil', w: 52, h: 60,
    glow: { kind: 'lamp', pts: [[0, 50, 104]] },
    draw: o => ln('M0 0V30', LN, 2) + pa('M-25 52Q-25 32 0 30Q25 32 25 52Z', o.on ? o.col : '#f4e6b8') + ci(0, 53, 5, o.on ? '#fff9d8' : '#ddd', 1.5)
  },
  f_string: {
    name: 'Lichterkette', cat: 'light', price: 10, layer: 'ceil', w: 224, h: 30,
    glow: { kind: 'string', pts: [[-93.5, 8, 34], [-66, 15, 34], [-38.5, 16, 34], [-11, 10, 34], [11, 10, 34], [38.5, 16, 34], [66, 15, 34], [93.5, 8, 34]] },
    draw: o => ln('M-110 0Q-55 28 0 6Q55 28 110 0', LN, 1.6) + [[-93.5, 7.3], [-66, 14.4], [-38.5, 15.3], [-11, 9.9], [11, 9.9], [38.5, 15.3], [66, 14.4], [93.5, 7.3]].map((p, i) => `<g class="${o.on ? 'tw' : ''}" style="animation-delay:${(i * .23).toFixed(2)}s">${ci(p[0], p[1] + 3, 4.2, o.on ? BULBS[i % 4] : '#e3e0d8', 1.2)}</g>`).join('')
  },
  f_night: {
    name: 'Mond-Nachtlicht', cat: 'light', price: 8, layer: 'floor', row: 'front', w: 32, h: 36,
    glow: { kind: 'night', pts: [[0, -20, 64]] },
    draw: o => rc(-9, -6, 18, 6, 2, '#8a7a6a') + pa('M7 -34Q-13 -30 -11 -16Q-8 -8 9 -10Q-3 -18 7 -34Z', o.on ? '#ffe9a8' : '#efe2b8')
  },
  f_lava: {
    name: 'Lavalampe', cat: 'light', price: 12, layer: 'floor', row: 'front', w: 30, h: 64,
    glow: { kind: 'lamp', pts: [[0, -30, 60]] },
    draw: o => pa('M-10 0H10L7 -10H-7Z', '#7a6859') + pa('M-7 -10H7L4 -52H-4Z', o.on ? o.col : '#e9d4ef') + `<g class="${o.on ? 'blob' : ''}">${ci(0, -18, 3.2, o.on ? '#ff7fa8' : '#d9b6e0', 0)}${ci(1, -30, 2.4, o.on ? '#ff7fa8' : '#d9b6e0', 0)}</g>` + pa('M-4 -52H4L2 -58H-2Z', '#7a6859')
  },
  f_fire: {
    name: 'Kamin', cat: 'light', price: 30, layer: 'floor', row: 'back', w: 116, h: 108,
    glow: { kind: 'fire', pts: [[0, -34, 110]] },
    draw: o => rc(-50, -100, 100, 100, 4, '#d8a98a') + ln('M-50 -80H-30M30 -80H50M-50 -60H-30M30 -60H50M-50 -40H-30M30 -40H50M-50 -20H-30M30 -20H50M-40 -100V-80M40 -80V-60M-40 -60V-40M40 -40V-20', '#c08c6e', 1.5) + rc(-57, -106, 114, 10, 3, '#b88652') + rc(-30, -62, 60, 62, 6, '#3d2f2b') + rc(-24, -8, 48, 8, 4, '#8a5a3a') + (o.on ? `<g class="flame">${pa('M-14 -8Q-20 -30 -5 -46Q0 -30 9 -38Q20 -22 14 -8Z', '#ff9a3d', 1.5)}${pa('M-5 -8Q-8 -22 0 -30Q8 -20 5 -8Z', '#ffd36b', 0)}</g>` : ci(-8, -10, 2, '#7a4a3a', 0) + ci(6, -10, 2, '#7a4a3a', 0)) + ci(0, -88, 0.1, '#fff', 0)
  },
  f_proj: {
    name: 'Sternenlicht', cat: 'light', price: 20, layer: 'floor', row: 'front', w: 38, h: 32,
    glow: { kind: 'proj', pts: [[0, -16, 52]] },
    draw: o => pa('M-14 0H14L10 -10H-10Z', '#7a6859') + pa('M-10 -10Q0 -28 10 -10Z', o.on ? o.col : '#b9c8ee') + star(0, -16, 4, '#fff', 0)
  },
  /* Wand */
  f_win_square: {
    name: 'Fenster', cat: 'win', price: 0, layer: 'wall', w: 84, h: 92, y0: 62, win: true,
    draw: o => skyView(o, '<rect x="-33" y="-34" width="66" height="68" rx="2"/>', 66, 68) + ln('M0 -34V34M-33 0H33', '#fffaf0', 4) + rc(-33, -34, 66, 68, 2, 'none', 2.5) + rc(-39, -40, 78, 80, 4, 'none', 3) + sillOf(78, 38) + pa('M-41 -42Q-32 -10 -38 40H-26Q-24 -10 -28 -42Z', '#f7b6c6') + pa('M41 -42Q32 -10 38 40H26Q24 -10 28 -42Z', '#f7b6c6')
  },
  f_win_round: {
    name: 'Bullauge', cat: 'win', price: 8, layer: 'wall', w: 74, h: 74, y0: 62, win: true,
    draw: o => ci(0, 0, 36, '#c9a06a', 3) + skyView(o, '<circle r="29"/>', 58, 58) + ln('M0 -29V29M-29 0H29', '#fffaf0', 4) + ci(0, 0, 29, 'none', 2.5) + [[-26, -26], [26, -26], [-26, 26], [26, 26]].map(p => ci(p[0], p[1], 2, '#8a6a45', 0)).join('')
  },
  f_win_arch: {
    name: 'Bogenfenster', cat: 'win', price: 10, layer: 'wall', w: 72, h: 100, y0: 66, win: true,
    draw: o => skyView(o, '<path d="M-27 40V-14Q-27 -42 0 -42Q27 -42 27 -14V40Z"/>', 54, 82) + ln('M0 -42V40M-27 6H27', '#fffaf0', 4) + pa('M-27 40V-14Q-27 -42 0 -42Q27 -42 27 -14V40Z', 'none', 2.5) + pa('M-34 44V-14Q-34 -50 0 -50Q34 -50 34 -14V44Z', 'none', 3) + sillOf(60, 42)
  },
  f_pic_hills: {
    name: 'Bild: Berge', cat: 'wall', price: 4, layer: 'wall', w: 60, h: 50, y0: 50,
    draw: () => rc(-28, -23, 56, 46, 3, '#c9a06a', 2.5) + rc(-23, -18, 46, 36, 1, '#cfeefc', 1.5) + ci(12, -8, 5, '#ffd966', 1.5) + pa('M-23 18L-8 -4L2 8L10 -2L23 18Z', '#7ccf8a', 1.5)
  },
  f_pic_heart: {
    name: 'Bild: Herz', cat: 'wall', price: 4, layer: 'wall', w: 46, h: 52, y0: 50,
    draw: () => rc(-20, -24, 40, 48, 3, '#c9a06a', 2.5) + rc(-15, -19, 30, 38, 1, '#fff4f6', 1.5) + pa('M0 12C-16 0 -12 -14 -4 -14Q0 -14 0 -8Q0 -14 4 -14C12 -14 16 0 0 12Z', '#ff8fa8', 1.5)
  },
  f_pic_cat: {
    name: 'Bild: Katze', cat: 'wall', price: 4, layer: 'wall', w: 52, h: 52, y0: 50,
    draw: () => rc(-24, -24, 48, 48, 3, '#c9a06a', 2.5) + rc(-19, -19, 38, 38, 1, '#e6f2d9', 1.5) + pa('M-12 -6L-10 -16L-3 -9Z M12 -6L10 -16L3 -9Z', '#f5c58f', 1.5) + ci(0, 0, 12, '#f5c58f', 1.5) + ci(-4.5, -2, 1.6, '#3a2a24', 0) + ci(4.5, -2, 1.6, '#3a2a24', 0) + pa('M-1.5 2H1.5L0 4Z', '#f27f93', 0) + ln('M-14 2H-8M-14 6L-8 4M14 2H8M14 6L8 4', '#7a6859', 1)
  },
  f_poster: {
    name: 'Raketen-Poster', cat: 'wall', price: 5, layer: 'wall', w: 50, h: 70, y0: 52,
    draw: () => rc(-23, -33, 46, 66, 2, '#2b3566') + star(-12, -22, 3, '#ffe58a', 0) + star(14, -10, 2.5, '#ffe58a', 0) + star(-14, 14, 2.5, '#ffe58a', 0) + pa('M0 -26Q9 -10 7 8H-7Q-9 -10 0 -26Z', '#fff', 1.5) + ci(0, -8, 3.5, '#6fb3e0', 1.2) + pa('M-7 8L-14 16L-6 14Z M7 8L14 16L6 14Z', '#f27f93', 1.2) + pa('M-4 10H4L0 22Z', '#ffb44a', 0)
  },
  f_clock: {
    name: 'Wanduhr', cat: 'wall', price: 8, layer: 'wall', w: 48, h: 48, y0: 36,
    draw: o => { const d = o.now || new Date(), m = d.getMinutes(), h = (d.getHours() % 12) + m / 60; let t = ''; for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180; t += `<line x1="${(15.5 * Math.sin(a)).toFixed(1)}" y1="${(-15.5 * Math.cos(a)).toFixed(1)}" x2="${(18 * Math.sin(a)).toFixed(1)}" y2="${(-18 * Math.cos(a)).toFixed(1)}" stroke="${LN}" stroke-width="2" stroke-linecap="round"/>` } return ci(0, 0, 22, '#fff', 3) + t + gg(`rotate(${h * 30})`, ln('M0 2V-10', LN, 3)) + gg(`rotate(${m * 6})`, ln('M0 2V-16', LN, 2)) + ci(0, 0, 2, '#f27f93', 0) }
  },
  f_wshelf: {
    name: 'Wandregal', cat: 'wall', price: 8, layer: 'wall', w: 82, h: 40, y0: 60,
    draw: () => rc(-38, 8, 76, 6, 2, '#d9a06a') + ln('M-26 14L-26 20M26 14L26 20', LN, 2) + pa('M-30 8l2-10h12l2 10z', '#e6845f', 1.5) + ln('M-24 -2V-10', '#6fc487', 3) + ci(-24, -13, 4, '#ff9fb8', 1) + BK(-6, 8, 8, 20, '#6fb3e0') + BK(2, 8, 9, 16, '#e57f84') + pa('M18 8H32L30 -4Q25 -8 20 -4Z', '#ffd966', 1.5) + rc(21, 6, 8, 3, 1, '#c9a23c', 1)
  },
  f_mirror: {
    name: 'Spiegel', cat: 'wall', price: 8, layer: 'wall', w: 50, h: 70, y0: 60,
    draw: () => el(0, 0, 22, 32, '#e6c88f', 3) + el(0, 0, 17, 27, '#d8f0fa', 1.5) + ln('M-8 -12L2 -22M-10 -4L-4 -12', '#fff', 3)
  },
  f_decal: {
    name: 'Mond und Sterne', cat: 'wall', price: 6, layer: 'wall', w: 70, h: 60, y0: 50,
    draw: () => pa('M10 -24Q-14 -22 -14 2Q-14 22 10 24Q-6 12 -2 -6Q0 -18 10 -24Z', '#ffd966', 1.5) + star(18, -10, 6, '#ffd966') + star(26, 12, 4, '#ffd966') + star(-26, -14, 4, '#ffd966') + star(-28, 14, 3, '#ffd966')
  },
  f_bunting: {
    name: 'Wimpelkette', cat: 'ceil', price: 6, layer: 'ceil', w: 224, h: 40,
    draw: () => ln('M-110 0Q0 36 110 0', LN, 1.6) + [-88, -66, -44, -22, 0, 22, 44, 66, 88].map((x, i) => { const y = 18 * (1 - Math.pow(x / 110, 2)) - 1; return pa(`M${x - 9} ${y.toFixed(1)}L${x + 9} ${y.toFixed(1)}L${x} ${(y + 18).toFixed(1)}Z`, ['#f27f93', '#ffd966', '#8fd1c6', '#9cc2ff', '#c9a6ff'][i % 5], 1.5) }).join('')
  },
  f_mobile: {
    name: 'Sterne-Mobile', cat: 'ceil', price: 8, layer: 'ceil', w: 76, h: 70,
    draw: () => ln('M0 0V14', LN, 2) + `<g class="sway">${ln('M-30 14H30', LN, 2.5) + ln('M-30 14V34M30 14V28M0 14V44', LN, 1.5) + star(-30, 42, 9, '#ffd966') + ci(30, 36, 8, '#b9a6e8') + star(0, 52, 8, '#ffb3c8')}</g>`
  },
  /* Trophäen: gibt es nur als Belohnung für Erfolge (siehe progress.js), nicht im Laden */
  f_trophy: {
    name: 'Goldpokal', cat: 'trophy', price: 0, trophy: true, layer: 'floor', row: 'front', w: 44, h: 62,
    draw: () => rc(-14, -8, 28, 8, 2, '#b98a4a') + rc(-4, -22, 8, 14, 1, '#e8b84a') + pa('M-18 -58H18Q18 -30 0 -24Q-18 -30 -18 -58Z', '#ffd45a') + ln('M-18 -52Q-30 -52 -26 -40Q-24 -34 -16 -34M18 -52Q30 -52 26 -40Q24 -34 16 -34', '#e0a83a', 3) + star(0, -44, 7, '#fff3b8', 1.2) + ln('M-11 -54Q-12 -40 -4 -32', '#fff', 2)
  },
  f_rainbow: {
    name: 'Regenbogen', cat: 'trophy', price: 0, trophy: true, layer: 'wall', w: 96, h: 56, y0: 70,
    draw: () => ['#ff8f8f', '#ffc47a', '#ffe98a', '#9fe0a0', '#8fc8ff', '#c4a6ff'].map((c, i) => `<path d="M${-46 + i * 5} 26A${46 - i * 5} ${46 - i * 5} 0 0 1 ${46 - i * 5} 26" fill="none" stroke="${c}" stroke-width="5.2"/>`).join('') + gg('translate(-40 22)', cloudS('#fff', 1.5)).replace('<g', '<g') + gg('translate(40 22) scale(.9)', cloudS('#fff', 1.5))
  },
  f_goldstar: {
    name: 'Goldener Stern', cat: 'trophy', price: 0, trophy: true, layer: 'wall', w: 56, h: 56, y0: 56,
    draw: () => star(0, 0, 26, '#ffd45a', 3) + star(0, 0, 14, '#fff0a8', 0) + ln('M-14 -12L-6 -16', '#fff', 2)
  },
  f_crownrug: {
    name: 'Königsteppich', cat: 'trophy', price: 0, trophy: true, layer: 'rug', w: 128, h: 32,
    draw: () => pa('M-60 -14Q-60 -28 0 -28Q60 -28 60 -14Q60 0 0 0Q-60 0 -60 -14Z', '#d9534f') + pa('M-52 -14Q-52 -24 0 -24Q52 -24 52 -14Q52 -4 0 -4Q-52 -4 -52 -14Z', '#e8706b', 1.5) + pa('M-16 -9L-14 -19L-7 -13L0 -21L7 -13L14 -19L16 -9Z', '#ffd45a', 1.5)
  }
};
/* Rubriken im Editor: [Schlüssel, Name] */
const EDCATS = { furn: [['bed', 'Betten'], ['sit', 'Sitzen'], ['store', 'Tische und Regale'], ['plant', 'Pflanzen und Aquarium'], ['toy', 'Spielzeug']], style: [['rug', 'Teppiche']], light: [['light', 'Lampen und Licht']], deco: [['win', 'Fenster'], ['wall', 'Bilder und Wand'], ['ceil', 'Decke'], ['trophy', 'Trophäen']] };

/* Alte Fundstücke (Emojis aus ITEMS) werden als freie Kleinteile behandelt */
function emojiDef(k) {
  const it = ITEMS[k];
  return { name: it.n, cat: 'small', price: it.price, layer: 'free', w: 34, h: 34, small: true, draw: () => `<text y="9" font-size="30" text-anchor="middle">${it.e}</text>` };
}
function pieceDef(k) { return FURN[k] || (typeof ITEMS !== 'undefined' && ITEMS[k] ? emojiDef(k) : null) }
function catalogDef(k) { return FURN[k] || WALLS[k] || FLOORS[k] || (typeof ITEMS !== 'undefined' && ITEMS[k] ? emojiDef(k) : null) }
function isOwned(k) { const d = catalogDef(k); if (!d) return false; if (d.trophy) return state.owned.indexOf(k) >= 0; if (d.price === 0) return true; return state.owned.indexOf(k) >= 0 }
function bbOf(d) { return d.bb || (d.layer === 'floor' || d.layer === 'rug' ? [-d.w / 2, -d.h, d.w, d.h] : d.layer === 'ceil' ? [-d.w / 2, 0, d.w, d.h] : [-d.w / 2, -d.h / 2, d.w, d.h]) }
function posY(it, d) {
  if (d.layer === 'floor') return ROW_Y[d.row || 'back'];
  if (d.layer === 'rug') return ROW_Y.rug;
  if (d.layer === 'ceil') return 0;
  return it.y !== undefined ? it.y : (d.layer === 'free' ? 196 : (d.y0 || 66));
}
function pieceThumb(k, tod) {
  const d = pieceDef(k), b = bbOf(d), lit = !!(d.glow && d.glow.kind !== 'proj' && d.glow.kind !== 'night');
  return `<svg class="th" viewBox="${b[0] - 6} ${b[1] - 6} ${b[2] + 12} ${b[3] + 12}">${d.draw({ uid: 't' + k, on: lit || (d.glow && d.glow.kind === 'night'), col: LCOL.warm, tod: tod || 'day', now: new Date() })}</svg>`;
}
function wallThumb(k) { return `<svg class="th sw" viewBox="30 10 200 100" preserveAspectRatio="xMidYMid slice">${WALLS[k].draw('sw' + k)}</svg>` }
function floorThumb(k) { return `<svg class="th sw" viewBox="30 150 200 80" preserveAspectRatio="xMidYMid slice">${FLOORS[k].draw('sf' + k)}</svg>` }

/* ---------- Standard-Zimmer und Vorbereitung alter Spielstände ---------- */
function defaultHome() {
  return { v: 1, wall: 'w_mint', floor: 'fl_wood', light: { mode: 'auto', color: 'warm' }, items: [{ k: 'f_win_square', x: 180, y: 62 }, { k: 'f_rug_round', x: 170 }, { k: 'f_bed_basket', x: 282 }] };
}
const SMALL_XS = [48, 312, 96, 264, 130, 232];
function homeFromLegacy(room) {
  const h = defaultHome();
  (room || []).slice(0, 6).forEach((id, i) => { if (ITEMS[id]) h.items.push({ k: id, x: SMALL_XS[i % 6], y: 196 }) });
  return h;
}
function cleanHome(h) {
  const d = defaultHome();
  if (!h || typeof h !== 'object') return d;
  const out = { v: 1, wall: WALLS[h.wall] ? h.wall : d.wall, floor: FLOORS[h.floor] ? h.floor : d.floor, light: { mode: 'auto', color: 'warm' }, items: [] };
  if (h.light && ['auto', 'on', 'off'].indexOf(h.light.mode) >= 0) out.light.mode = h.light.mode;
  if (h.light && LCOL[h.light.color]) out.light.color = h.light.color;
  (Array.isArray(h.items) ? h.items : []).forEach(it => {
    if (!it || !pieceDef(it.k) || out.items.length >= 60) return;
    const n = { k: it.k, x: Math.max(0, Math.min(RW, Number(it.x) || 180)) };
    if (it.y !== undefined) n.y = Math.max(0, Math.min(RH, Number(it.y) || 0));
    if (it.f === -1) n.f = -1;
    out.items.push(n);
  });
  return out;
}

/* ---------- Licht ---------- */
function lightState(H, tod, sleeping) { return { mode: H.light.mode, dusk: tod !== 'day', dark: tod !== 'day' || !!sleeping, sleeping: !!sleeping } }
function isOn(kind, ls) {
  if (ls.mode === 'off') return false;
  if (ls.mode === 'on') return true;
  if (kind === 'lamp') return ls.dusk && !ls.sleeping;
  if (kind === 'night' || kind === 'proj') return ls.dark;
  if (kind === 'fire' || kind === 'string') return ls.dusk;
  if (kind === 'aqua') return true;
  return false;
}
const PROJ_PTS = [[-90, 30], [-60, 70], [-30, 20], [0, 50], [30, 90], [60, 30], [90, 66], [-100, 100], [100, 110], [-40, 115], [20, 12], [70, 102]];
function bedOf(H) { return H.items.find(i => FURN[i.k] && FURN[i.k].cat === 'bed') }

/* ---------- Zimmer zeichnen: liefert { bg, fg } (zwei SVG-Texte). bg liegt hinter Pip, fg (Decke, Dunkelheit, Licht) davor ---------- */
function roomRender(o) {
  const H = o.home, tod = o.tod, u = o.uid || 'm', sl = !!o.sleeping, ls = lightState(H, tod, sl);
  const wall = WALLS[H.wall] || WALLS.w_mint, floor = FLOORS[H.floor] || FLOORS.fl_wood, bed = bedOf(H);
  const B = { wall: '', ceil: '', rug: '', back: '', front: '', free: '' }, lights = [];
  let cover = '', proj = '', shafts = '';
  H.items.forEach((it, i) => {
    const d = pieceDef(it.k); if (!d) return;
    const x = it.x, y = posY(it, d), f = it.f === -1 ? -1 : 1, kind = d.glow && d.glow.kind, on = !!kind && isOn(kind, ls);
    const col = LCOL[H.light.color] || LCOL.warm;
    const bb = bbOf(d), hit = o.edit ? `<rect x="${bb[0] - 4}" y="${bb[1] - 4}" width="${bb[2] + 8}" height="${bb[3] + 8}" fill="#000" fill-opacity="0.001"/>` : '';
    const g = `<g class="pc" data-i="${i}" transform="translate(${x} ${y}) scale(${f} 1)">${hit}${d.draw({ uid: u + i, on, col, tod, now: o.now || new Date() })}</g>`;
    const slot = d.layer === 'floor' ? (d.row === 'front' ? 'front' : 'back') : d.layer === 'rug' ? 'rug' : d.layer === 'ceil' ? 'ceil' : d.layer === 'free' ? 'free' : 'wall';
    B[slot] += g;
    if (on && d.glow) {
      const gc = kind === 'fire' ? '#ff9a4a' : kind === 'aqua' ? '#7fd4ff' : col;
      d.glow.pts.forEach(p => lights.push({ x: x + p[0] * f, y: y + p[1], r: p[2], c: gc }));
      if (kind === 'proj') PROJ_PTS.forEach((p, j) => { proj += star(x + p[0], p[1] + 8, j % 3 ? 3 : 5, col, 0) });
    }
    if (d.win && tod !== 'night') shafts += `<path d="M${x - d.w * .4} 150L${x + d.w * .4} 150L${x + d.w * .4 + 56} 226L${x - d.w * .4 + 56} 226Z" fill="${tod === 'dusk' ? '#ffd9a8' : '#fff'}" opacity="${tod === 'dusk' ? .3 : .26}"/>`;
    if (sl && bed === it && d.cover && o.cover !== false) cover = `<g class="cov" transform="translate(${x} ${y}) scale(${f} 1)">${d.cover()}</g>`;
  });
  const svgOpen = '<svg class="rs" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 230">';
  const bg = svgOpen + wall.draw(u) + `<rect y="142" width="360" height="8" fill="${wall.trim || '#ddd'}"/><path d="M0 142H360" stroke="rgba(0,0,0,.12)" stroke-width="1.5"/>` + floor.draw(u) + '<rect y="148" width="360" height="6" fill="#000" opacity=".07"/>' + shafts + (proj ? `<g opacity=".8">${proj}</g>` : '') + B.wall + B.ceil + B.rug + B.back + B.front + B.free + '</svg>';
  let dk = tod === "night" ? .44 : tod === "dusk" ? .16 : 0;
  if (sl) dk = Math.min(.62, Math.max(dk, .4) + .1);
  let fgIn = cover;
  if (dk > 0 || lights.length) {
    const gOp = tod === 'day' && !sl ? .2 : .42;
    fgIn += `<defs><radialGradient id="gb${u}"><stop offset="0" stop-color="#000" stop-opacity=".95"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;
    const cols = []; lights.forEach(l => { if (cols.indexOf(l.c) < 0) cols.push(l.c) });
    cols.forEach((c, i) => { fgIn += `<radialGradient id="gc${u}${i}"><stop offset="0" stop-color="${c}" stop-opacity="1"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>` });
    fgIn += `<mask id="mk${u}"><rect width="360" height="230" fill="#fff"/>${lights.map(l => `<circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="${l.r}" fill="url(#gb${u})"/>`).join('')}</mask></defs>`;
    if (dk > 0) fgIn += `<rect width="360" height="230" fill="#121a3a" opacity="${dk}" mask="url(#mk${u})"/>`;
    fgIn += lights.map(l => `<circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="${(l.r * .9).toFixed(0)}" fill="url(#gc${u}${cols.indexOf(l.c)})" opacity="${gOp}"/>`).join('');
  }
  return { bg, fg: svgOpen + fgIn + '</svg>' };
}
