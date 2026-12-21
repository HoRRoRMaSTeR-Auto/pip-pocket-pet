/* xmasdeco.js – Weihnachtsmöbel, Weihnachtswände, Schneeboden und Outfits für Pip.
   Weihnachtssachen (xm: true) kann man nur in der Weihnachtszeit kaufen (siehe xmas() in xmas.js).
   Was man gekauft hat, bleibt für immer im Besitz und kann jederzeit benutzt werden.

   Möbel/Wände/Böden: wie in room.js (Anleitung dort). Neue Outfits: unten in OUTFITS einen Eintrag ergänzen:
     name, slot ('head' | 'face' | 'neck'), price (Sterne), draw() gibt SVG zurück.
     head: Ursprung (0,0) = Mitte der Kopfoberseite, nach oben ist negatives y.
     face/neck: Ursprung (0,0) = Mitte des Gesichts (Höhe der Augen/Mund), face-Teile sitzen um y = 0 bis 20, neck-Teile um y = 24 bis 60. */

Object.assign(FURN, {
  f_x_tree: {
    name: 'Weihnachtsbaum', cat: 'xmas', xm: true, price: 10, layer: 'floor', row: 'back', w: 76, h: 132,
    glow: { kind: 'string', pts: [[-14, -30, 30], [14, -46, 30], [-8, -70, 30], [8, -92, 28], [0, -112, 26]] },
    draw: o => rc(-6, -14, 12, 14, 2, '#9a6a3e') + pa('M-38 -14L0 -60L38 -14Z', '#4fae6a') + pa('M-31 -46L0 -94L31 -46Z', '#5bbd76') + pa('M-23 -80L0 -120L23 -80Z', '#66c982') + star(0, -124, 9, '#ffd45a', 1.5)
      + ln('M-26 -22Q-4 -34 24 -24M-20 -54Q0 -66 20 -56M-12 -88Q0 -96 12 -90', LN, 1.4)
      + [[-26, -24, 0], [-4, -30, 1], [24, -26, 2], [-18, -55, 3], [2, -60, 0], [18, -56, 1], [-8, -90, 2], [10, -94, 3], [0, -108, 0]].map((p, i) => `<g class="${o.on ? 'tw' : ''}" style="animation-delay:${(i * .2).toFixed(1)}s">${ci(p[0], p[1], 3.6, o.on ? BULBS[p[2]] : '#e8e2d2', 1.2)}</g>`).join('')
      + ci(-22, -38, 4.6, '#e5484d', 1.5) + ci(20, -40, 4.6, '#ffd45a', 1.5) + ci(-2, -72, 4.2, '#6fb3e0', 1.5) + ci(2, -44, 4, '#fff', 1.5)
  },
  f_x_wreath: {
    name: 'Adventskranz', cat: 'xmas', xm: true, price: 4, layer: 'floor', row: 'front', w: 62, h: 42,
    glow: { kind: 'night', pts: [[0, -26, 52]] },
    draw: o => `<path fill-rule="evenodd" d="M-30 -10A30 11 0 1 0 30 -10A30 11 0 1 0 -30 -10Z M-17 -10A17 5.5 0 1 0 17 -10A17 5.5 0 1 0 -17 -10Z" fill="#4a9a5e" stroke="${LN}" stroke-width="2"/>`
      + [-20, -7, 7, 20].map(x => rc(x - 3, -28, 6, 16, 1.5, '#e5484d', 1.5) + (o.on ? `<g class="flame">${pa(`M${x - 3} -29Q${x - 3} -36 ${x} -40Q${x + 3} -36 ${x + 3} -29Z`, '#ffb43d', 1)}</g>` : ln(`M${x} -28V-31`, LN, 1.2))).join('')
      + ci(-26, -8, 2.5, '#e5484d', 1) + ci(10, -3, 2.5, '#e5484d', 1) + ci(26, -10, 2.5, '#e5484d', 1)
  },
  f_x_presents: {
    name: 'Geschenkestapel', cat: 'xmas', xm: true, price: 3, layer: 'floor', row: 'front', w: 66, h: 50,
    draw: () => rc(-30, -20, 36, 20, 2, '#e5484d') + ln('M-12 -20V0M-30 -10H6', '#ffd45a', 3) + rc(8, -16, 24, 16, 2, '#6fb3e0') + ln('M20 -16V0', '#fff', 3)
      + rc(-20, -38, 26, 18, 2, '#8fd1a6') + ln('M-7 -38V-20M-20 -29H6', '#e5484d', 3) + pa('M-7 -38Q-18 -48 -12 -42Q-8 -38 -7 -38Q-2 -48 2 -42Q4 -38 -7 -38Z', '#e5484d', 1.5)
  },
  f_x_snowman: {
    name: 'Schneemann', cat: 'xmas', xm: true, price: 4, layer: 'floor', row: 'front', w: 50, h: 76,
    draw: () => ln('M-12 -30L-28 -40M12 -30L28 -42', '#8a6a45', 3) + ci(0, -14, 15, '#fff', 2) + ci(0, -35, 11.5, '#fff', 2) + ci(0, -52, 9, '#fff', 2)
      + rc(-9, -70, 18, 9, 1.5, '#3a3a4a', 1.5) + rc(-13, -62, 26, 3.5, 1.5, '#3a3a4a', 1.5) + ci(-3.4, -54, 1.3, '#333', 0) + ci(3.4, -54, 1.3, '#333', 0) + pa('M0 -51L10 -49L0 -47Z', '#ff9a3d', 1.2)
      + pa('M-11 -44Q0 -39 11 -44L11 -40Q0 -35 -11 -40Z', '#e5484d', 1.5) + ci(0, -30, 1.8, '#333', 0) + ci(0, -22, 1.8, '#333', 0) + ci(0, -14, 1.8, '#333', 0)
  },
  f_x_sleigh: {
    name: 'Schlitten', cat: 'xmas', xm: true, price: 5, layer: 'floor', row: 'front', w: 80, h: 46,
    draw: () => ln('M-38 -12Q-46 -2 -34 -2H34Q46 -2 40 -14', '#9a6a3e', 3.5) + ln('M-22 -4V-14M20 -4V-14', '#9a6a3e', 3) + pa('M-34 -14L-30 -34Q-28 -38 -22 -38H26Q34 -38 34 -28L30 -14Z', '#e5484d') + ln('M-30 -22H32', '#ffd45a', 3) + star(0, -28, 5, '#fff3b8', 1)
  },
  f_x_bed: {
    name: 'Lebkuchenhaus', cat: 'bed', xm: true, price: 14, layer: 'floor', row: 'back', w: 112, h: 96, lift: 3,
    draw: () => rc(-46, -48, 92, 48, 3, '#c98a52') + pa('M-54 -46L0 -92L54 -46Z', '#a8672f') + `<path d="M-54 -46Q-46 -40 -38 -46Q-30 -40 -22 -46Q-14 -40 -6 -46Q2 -40 10 -46Q18 -40 26 -46Q34 -40 42 -46Q48 -42 54 -46L48 -50H-48Z" fill="#fff" stroke="${LN}" stroke-width="1.8" stroke-linejoin="round"/>`
      + pa('M-15 0V-26Q-15 -38 0 -38Q15 -38 15 -26V0Z', '#7a4a2a') + rc(-40, -34, 16, 14, 2, '#fff3b8', 1.5) + rc(24, -34, 16, 14, 2, '#fff3b8', 1.5) + ln('M-32 -34V-20M24-27H40', LN, 1.2)
      + ci(-28, -8, 3.4, '#e5484d', 1.2) + ci(-20, -4, 3, '#6fb3e0', 1.2) + ci(30, -8, 3.4, '#ffd45a', 1.2) + ci(38, -4, 3, '#8fd1a6', 1.2) + ci(0, -66, 5, '#e5484d', 1.5) + star(0, -92, 6, '#ffd45a')
  },
  f_x_doorwreath: {
    name: 'Türkranz', cat: 'xmas', xm: true, price: 2, layer: 'wall', w: 52, h: 56, y0: 56,
    draw: () => `<path fill-rule="evenodd" d="M-21 0A21 21 0 1 0 21 0A21 21 0 1 0 -21 0Z M-11 0A11 11 0 1 0 11 0A11 11 0 1 0 -11 0Z" fill="#4a9a5e" stroke="${LN}" stroke-width="2"/>`
      + ci(-16, -10, 2.6, '#e5484d', 1) + ci(14, -14, 2.6, '#e5484d', 1) + ci(18, 8, 2.6, '#e5484d', 1) + ci(-10, 16, 2.6, '#e5484d', 1)
      + pa('M0 20L-14 30L-6 18Z M0 20L14 30L6 18Z', '#e5484d', 1.5) + ci(0, 20, 3.2, '#c42a31', 1)
  },
  f_x_stockings: {
    name: 'Weihnachtsstrümpfe', cat: 'xmas', xm: true, price: 3, layer: 'wall', w: 92, h: 56, y0: 48,
    draw: () => ln('M-44 -22Q0 -14 44 -22', LN, 1.8) + [[-30, '#e5484d'], [0, '#4fae6a'], [30, '#6fb3e0']].map((p, i) => { const x = p[0], y = -16 + Math.round(4 * Math.sin((x + 44) / 88 * Math.PI)); return `<g transform="translate(${x} ${y})">` + pa('M-7 0H7V16Q7 26 -2 28Q-13 30 -13 20Q-11 16 -7 14Z', p[1], 1.8) + rc(-9, -4, 18, 7, 3, '#fff', 1.5) + ci(0, 22, 0.1, '#fff', 0) + '</g>' }).join('')
  },
  f_x_candyrug: {
    name: 'Zuckerteppich', cat: 'xmas', xm: true, price: 3, layer: 'rug', w: 122, h: 32,
    draw: () => el(0, -14, 60, 14, '#e5484d', 2) + el(0, -14, 49, 11.5, '#fff', 1.5) + el(0, -14, 38, 9, '#e5484d', 1.5) + el(0, -14, 27, 6.5, '#fff', 1.5) + el(0, -14, 16, 4, '#e5484d', 1.5)
  },
  f_x_icicles: {
    name: 'Eiszapfen-Lichterkette', cat: 'xmas', xm: true, price: 4, layer: 'ceil', w: 224, h: 44,
    glow: { kind: 'string', pts: [[-90, 20, 34], [-60, 30, 34], [-30, 22, 34], [0, 32, 34], [30, 22, 34], [60, 30, 34], [90, 20, 34]] },
    draw: o => ln('M-110 0H110', LN, 1.8) + [-90, -60, -30, 0, 30, 60, 90].map((x, i) => { const L = [20, 30, 22, 32, 22, 30, 20][i]; return `<g class="${o.on ? 'tw' : ''}" style="animation-delay:${(i * .25).toFixed(2)}s">` + pa(`M${x - 6} 0L${x + 6} 0L${x} ${L}Z`, o.on ? (i % 2 ? '#cfe9ff' : '#fff') : '#dfe8ee', 1.3) + '</g>' }).join('')
  },
  f_x_straw: {
    name: 'Strohsterne', cat: 'xmas', xm: true, price: 3, layer: 'ceil', w: 124, h: 66,
    draw: () => ln('M-40 0V20M0 0V32M40 0V18', LN, 1.4) + `<g class="sway">${star(-40, 30, 13, '#f3d27a', 1.8)}</g><g class="sway" style="animation-delay:-1.6s">${star(0, 46, 17, '#f6dc8e', 1.8)}</g><g class="sway" style="animation-delay:-.8s">${star(40, 28, 11, '#f3d27a', 1.8)}</g>`
  }
});
Object.assign(WALLS, {
  w_x_winter: {
    name: 'Winterwald', xm: true, price: 4, trim: '#c9d8ee', draw: () => { let s = wallBase('#26356b') + WSTARS.slice(0, 9).map((p, i) => ci(p[0], p[1] * .8, i % 3 ? 1.4 : 2.2, '#fff', 0)).join(''); for (let i = 0; i < 8; i++) { const x = i * 48 + 12, h = 46 + (i * 29 % 30); s += `<path d="M${x} 130L${x + 16} ${130 - h}L${x + 32} 130Z" fill="#1d4a4a"/><path d="M${x + 4} ${130 - h * .4}L${x + 16} ${130 - h}L${x + 28} ${130 - h * .4}Z" fill="#e8f2ff"/>` } return s + '<path d="M0 128Q60 118 120 128T240 126T360 128V148H0Z" fill="#f2f8ff"/>' }
  },
  w_x_ginger: {
    name: 'Lebkuchen-Tapete', xm: true, price: 4, trim: '#a8672f', draw: () => { let s = wallBase('#d19a63'); for (let r = 0; r < 4; r++) { let d = `M0 ${18 + r * 36}`; for (let i = 0; i < 18; i++)d += 'l10 -7 l10 7'; s += `<path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` } for (let r = 0; r < 4; r++)for (let c = 0; c < 8; c++)s += `<circle cx="${c * 46 + (r % 2 ? 23 : 0) + 14}" cy="${r * 36 + 34}" r="3.4" fill="${['#e5484d', '#6fb3e0', '#ffd45a', '#8fd1a6'][(r + c) % 4]}"/>`; return s }
  }
});
Object.assign(FLOORS, {
  fl_x_snow: {
    name: 'Schneeboden', xm: true, price: 3, draw: () => '<rect y="148" width="360" height="82" fill="#e6f0fa"/>' + [[40, 168, 34], [140, 188, 40], [250, 166, 30], [320, 196, 36], [90, 218, 28], [210, 220, 34]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${p[2]}" ry="${p[2] * .3}" fill="#fff"/>`).join('') + Array.from({ length: 16 }, (_, i) => `<circle cx="${(i * 53) % 350 + 6}" cy="${158 + (i * 31) % 64}" r="1.6" fill="#bcd3ea"/>`).join('')
  }
});

/* ---------- Mehr Weihnachten und Silvester (kommen später im Plan) ---------- */
Object.assign(FURN, {
  f_x_cocoa: {
    name: 'Kakao-Tisch', cat: 'xmas', xm: true, price: 5, layer: 'floor', row: 'front', w: 64, h: 66,
    draw: o => ln('M-18 -6L-24 0M18 -6L24 0M0 -4V0', LN, 3) + el(0, -22, 30, 8, '#e5484d', 2) + pa('M-28 -22Q0 -14 28 -22L24 -14Q0 -8 -24 -14Z', '#c42a31', 1.6)
      + rc(-9, -44, 18, 20, 4, '#fff', 2) + pa('M9 -40Q19 -40 19 -33Q19 -27 9 -28', '#fff', 2) + el(0, -43, 9, 2.4, '#8a5a3a', 1.2) + ci(-3, -45, 2.6, '#fff', 0) + ci(3, -45, 2.2, '#ffe9f0', 0)
      + `<g class="${o.on ? 'sway' : ''}">` + ln('M-3 -50Q-8 -56 -3 -61M3 -50Q8 -56 3 -61', '#b9c4c9', 1.8) + '</g>' + rc(-26, -34, 12, 12, 2, '#6fb3e0', 1.5) + ln('M-20 -34V-22M-26 -28H-14', '#fff', 2)
  },
  f_x_fireplace: {
    name: 'Weihnachtskamin', cat: 'xmas', xm: true, price: 14, layer: 'floor', row: 'back', w: 120, h: 118,
    glow: { kind: 'fire', pts: [[0, -34, 110]] },
    draw: o => rc(-52, -92, 104, 92, 4, '#d8a98a') + ln('M-52 -72H-32M32 -72H52M-52 -52H-32M32 -52H52M-52 -32H-32M32 -32H52M-52 -12H-32M32 -12H52', '#c08c6e', 1.5)
      + rc(-60, -100, 120, 10, 3, '#b88652') + rc(-32, -64, 64, 64, 6, '#3d2f2b') + rc(-26, -8, 52, 8, 4, '#8a5a3a')
      + (o.on ? `<g class="flame">${pa('M-16 -8Q-22 -26 -8 -40Q-6 -28 0 -46Q8 -30 6 -38Q20 -24 16 -8Z', '#ff9a3d', 1.4)}${pa('M-8 -8Q-10 -20 0 -28Q8 -20 6 -8Z', '#ffd45a', 0)}</g>` : ln('M-14 -8L10 -12M-8 -14L14 -8', '#8a5a3a', 4))
      + ln('M-58 -104Q-30 -92 0 -102Q30 -92 58 -104', '#3f9a5e', 6) + ci(-30, -99, 3, '#e5484d', 1) + ci(0, -102, 3, '#ffd45a', 1) + ci(30, -99, 3, '#e5484d', 1)
      + [[-44, '#e5484d'], [-26, '#4fae6a']].map(a => pa(`M${a[0] - 6} -92H${a[0] + 6}V-76Q${a[0] + 6} -68 ${a[0]} -67Q${a[0] - 8} -66 ${a[0] - 8} -74Z`, a[1], 1.6) + rc(a[0] - 7, -96, 14, 6, 2, '#fff', 1.4)).join('')
      + pa('M44 -92H56V-76Q56 -68 50 -67Q42 -66 42 -74Z', '#6fb3e0', 1.6) + rc(43, -96, 14, 6, 2, '#fff', 1.4)
  },
  f_x_starlamp: {
    name: 'Sternen-Stehlampe', cat: 'xmas', xm: true, price: 6, layer: 'floor', row: 'back', w: 44, h: 116,
    glow: { kind: 'lamp', pts: [[0, -92, 92]] },
    draw: o => rc(-12, -5, 24, 5, 2, '#7a6859') + rc(-2, -88, 4, 84, 1.5, '#7a6859') + `<g class="${o.on ? 'tw' : ''}">` + star(0, -96, 17, o.on ? '#ffe27a' : '#f3e3a0', 2) + '</g>' + ci(0, -96, 4, o.on ? '#fff' : '#ead58c', 0)
  },
  f_x_reindeer: {
    name: 'Rentier', cat: 'xmas', xm: true, price: 7, layer: 'floor', row: 'front', w: 74, h: 88,
    draw: () => ln('M-16 -26V-4M-6 -26V-4M10 -26V-4M20 -26V-4', '#8a5a3a', 5) + el(2, -34, 26, 15, '#b98258', 2) + ci(-22, -50, 12, '#b98258', 2) + pa('M-30 -48L-38 -42L-32 -38Z', '#b98258', 1.6)
      + ln('M-18 -61Q-20 -74 -26 -80M-22 -70Q-30 -72 -34 -78M-12 -61Q-10 -74 -6 -80M-9 -70Q-2 -70 2 -76', '#8a5a3a', 3) + ci(-28, -50, 4.6, '#e5484d', 1.5) + ci(-20, -54, 1.8, '#333', 0)
      + pa('M-14 -42Q-4 -36 4 -42L6 -36Q-4 -30 -16 -36Z', '#e5484d', 1.6) + ci(28, -38, 4, '#fff', 1.5)
  },
  f_x_window: {
    name: 'Frostfenster', cat: 'xmas', xm: true, price: 4, layer: 'wall', w: 68, h: 80,
    draw: o => rc(-30, -38, 60, 76, 4, '#fff', 2.4) + rc(-25, -33, 50, 66, 2, o && o.tod === 'night' ? '#26356b' : '#bfe0f5', 1.6) + ln('M0 -33V33M-25 0H25', '#fff', 3)
      + ci(14, -20, 6, o && o.tod === 'night' ? '#fff3b8' : '#fff7c9', 0) + [[-14, -18], [-10, 14], [12, 12]].map(p => ln(`M${p[0] - 5} ${p[1]}H${p[0] + 5}M${p[0]} ${p[1] - 5}V${p[1] + 5}M${p[0] - 3.5} ${p[1] - 3.5}L${p[0] + 3.5} ${p[1] + 3.5}M${p[0] - 3.5} ${p[1] + 3.5}L${p[0] + 3.5} ${p[1] - 3.5}`, '#fff', 1.4)).join('')
      + pa('M-34 38Q-20 28 0 33Q20 28 34 38Z', '#fff', 1.8) + ci(-22, -37, 3, '#e5484d', 0) + ci(-10, -40, 3, '#4fae6a', 0) + ci(10, -40, 3, '#ffd45a', 0) + ci(22, -37, 3, '#6fb3e0', 0)
  },
  f_x_nutcracker: {
    name: 'Nussknacker', cat: 'xmas', xm: true, price: 5, layer: 'floor', row: 'front', w: 40, h: 90,
    draw: () => rc(-12, -6, 24, 6, 2, '#6b4423', 1.6) + rc(-10, -50, 20, 44, 3, '#e5484d', 1.8) + rc(-12, -28, 24, 5, 1, '#2f2f3d', 1.2) + ci(0, -40, 2, '#ffd45a', 0) + ci(0, -34, 2, '#ffd45a', 0) + ln('M-10 -44L-18 -30M10 -44L18 -30', '#e5484d', 5)
      + ci(0, -60, 10, '#f2c9a0', 1.8) + ci(-3.4, -62, 1.4, '#333', 0) + ci(3.4, -62, 1.4, '#333', 0) + rc(-6, -57, 12, 4, 1.5, '#fff', 1.2) + rc(-9, -86, 18, 22, 2, '#2f2f3d', 1.8) + rc(-9, -72, 18, 4, 0, '#ffd45a', 1) + ln('M-8 -68V-60M8 -68V-60', '#fff', 2.4)
  },
  f_x_balloons: {
    name: 'Luftballons', cat: 'xmas', xm: true, price: 4, layer: 'ceil', w: 112, h: 78,
    draw: () => [[-34, 26, '#e5484d', 0], [-12, 40, '#ffd45a', 1], [12, 34, '#6fb3e0', 2], [34, 44, '#8fd1a6', 3], [0, 20, '#d98ee8', 4]].map(b => ln(`M${b[0]} 0Q${b[0] + 6} ${b[1] / 2} ${b[0]} ${b[1] + 8}`, '#8a8a8a', 1.3)
      + `<g class="sway" style="animation-delay:-${b[3] * .6}s">` + el(b[0], b[1] + 14, 11, 14, b[2], 1.8) + pa(`M${b[0] - 3} ${b[1] + 28}L${b[0]} ${b[1] + 24}L${b[0] + 3} ${b[1] + 28}Z`, b[2], 1.2) + '</g>').join('')
  },
  f_x_lucky: {
    name: 'Glücksschwein', cat: 'xmas', xm: true, price: 5, layer: 'floor', row: 'front', w: 56, h: 50,
    draw: () => ln('M-14 -8V0M12 -8V0', '#e58aa8', 5) + el(0, -22, 22, 16, '#ffb3c8', 2) + ci(-20, -26, 11, '#ffb3c8', 2) + pa('M-26 -36L-22 -44L-16 -36Z', '#ffb3c8', 1.6) + el(-29, -24, 5, 4, '#ff9ab8', 1.4)
      + ci(-22, -29, 1.5, '#333', 0) + rc(-3, -37, 12, 3, 1.5, '#a8456b', 1) + ln('M22 -24Q30 -26 28 -18', '#e58aa8', 2.2) + `<g transform="translate(6 -44)">${ci(0, 0, 0.1, '#fff', 0)}${ln('M0 0C-5 -5 -4 -9 0 -9C4 -9 5 -5 0 0M0 0C5 -5 9 -4 9 0C9 4 5 5 0 0M0 0C5 5 4 9 0 9C-4 9 -5 5 0 0M0 0C-5 5 -9 4 -9 0C-9 -4 -5 -5 0 0', '#3f9a5e', 2.2)}</g>`
  },
  f_x_rockets: {
    name: 'Feuerwerksraketen', cat: 'xmas', xm: true, price: 5, layer: 'floor', row: 'front', w: 58, h: 74,
    draw: () => rc(-20, -22, 40, 22, 4, '#8a5a3a', 2) + [[-12, '#e5484d', -64], [0, '#6fb3e0', -72], [12, '#ffd45a', -60]].map(r => ln(`M${r[0]} -22V${r[2] + 14}`, '#8a6a45', 2.5) + rc(r[0] - 5, r[2] + 6, 10, 20, 2, r[1], 1.6) + pa(`M${r[0] - 5} ${r[2] + 6}L${r[0]} ${r[2] - 6}L${r[0] + 5} ${r[2] + 6}Z`, '#fff', 1.5)).join('') + ln('M-14 -10H14', '#ffd45a', 2.2)
  }
});
Object.assign(WALLS, {
  w_x_fireworks: {
    name: 'Feuerwerkshimmel', xm: true, price: 5, trim: '#2a3a6b', draw: () => { let s = wallBase('#1b2650'); const B = [[80, 50, '#ff6b8a'], [190, 34, '#ffd45a'], [280, 62, '#6fe0ff'], [135, 92, '#9dff8a']]; B.forEach((b, k) => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r1 = 6, r2 = 20 + (k % 2) * 5; s += `<line x1="${(b[0] + r1 * Math.cos(a)).toFixed(1)}" y1="${(b[1] + r1 * Math.sin(a)).toFixed(1)}" x2="${(b[0] + r2 * Math.cos(a)).toFixed(1)}" y2="${(b[1] + r2 * Math.sin(a)).toFixed(1)}" stroke="${b[2]}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${(b[0] + (r2 + 5) * Math.cos(a)).toFixed(1)}" cy="${(b[1] + (r2 + 5) * Math.sin(a)).toFixed(1)}" r="1.8" fill="${b[2]}"/>` } s += `<circle cx="${b[0]}" cy="${b[1]}" r="3" fill="#fff"/>` }); WSTARS.slice(0, 7).forEach(p => { s += `<circle cx="${p[0] + 12}" cy="${p[1] * .9 + 8}" r="1.2" fill="#fff"/>` }); s += '<path d="M0 148V126L20 126V112L38 112V128L62 128V104L84 104V124L110 124V114L128 114V130L160 130V108L184 108V126L214 126V116L236 116V132L268 132V110L292 110V128L322 128V118L342 118V130L360 130V148Z" fill="#0f1733"/>'; for (let i = 0; i < 14; i++)s += `<rect x="${10 + i * 25}" y="${(i * 7) % 3 ? 124 : 134}" width="4" height="4" fill="#ffd45a" opacity=".85"/>`; return s }
  }
});

/* ---------- Outfits ---------- */
const mir = s => `<g transform="scale(-1 1)">${s}</g>`;
const OUTFITS = {
  o_santa: { name: 'Nikolausmütze', slot: 'head', price: 30, draw: () => pa('M-27 4C-26 -22 -8 -40 12 -42C26 -43 36 -34 34 -22C26 -30 22 -18 27 4Z', '#e5484d', 2.2) + rc(-31, -4, 62, 11, 5.5, '#fff', 2) + ci(34, -22, 6.5, '#fff', 2) },
  o_elf: { name: 'Elfenmütze', slot: 'head', price: 30, draw: () => pa('M-26 4L-22 -16Q-14 -30 9 -42Q12 -30 22 -18L26 4Z', '#4fae6a', 2.2) + rc(-28, -6, 56, 10, 3, '#e5484d', 2) + ln('M-22 -1H22', '#ffd45a', 2) + ci(9, -43, 4.6, '#ffd45a', 1.8) },
  o_antlers: {
    name: 'Rentiergeweih', slot: 'head', price: 30, draw: () => { const a = ln('M-16 2Q-20 -14 -30 -26', '#9a6a3e', 4.5) + ln('M-22 -12Q-32 -14 -38 -22M-19 -4Q-27 -4 -33 0M-27 -22Q-26 -32 -28 -36', '#9a6a3e', 3.5); return a + mir(a) + ci(-16, 2, 3, '#6b4423', 0) + ci(16, 2, 3, '#6b4423', 0) }
  },
  o_halo: { name: 'Engelsring', slot: 'head', price: 30, draw: () => `<ellipse cx="0" cy="-12" rx="23" ry="6.5" fill="none" stroke="#c9971c" stroke-width="7"/><ellipse cx="0" cy="-12" rx="23" ry="6.5" fill="none" stroke="#ffe27a" stroke-width="4.5"/><g class="tw">${star(-26, -22, 4, '#fff3b8', 0)}${star(27, -8, 3.4, '#fff3b8', 0)}</g>` },
  o_treehat: { name: 'Tannenhütchen', slot: 'head', price: 30, draw: () => pa('M-28 4L0 -20L28 4Z', '#4fae6a', 2) + pa('M-22 -10L0 -34L22 -10Z', '#5bbd76', 2) + pa('M-15 -24L0 -40L15 -24Z', '#66c982', 2) + star(0, -43, 7, '#ffd45a', 1.5) + ci(-9, -2, 2.6, '#e5484d', 0) + ci(10, -14, 2.4, '#ffd45a', 0) + ci(-2, -28, 2.2, '#fff', 0) },
  o_nose: { name: 'Rudolph-Nase', slot: 'face', price: 24, draw: () => ci(0, 5, 6.5, '#e5484d', 2) + ci(-2.2, 3, 2, '#fff', 0) },
  o_beard: { name: 'Weihnachtsbart', slot: 'face', price: 24, draw: () => pa('M-36 4Q-40 36 0 48Q40 36 36 4Q24 18 0 14Q-24 18 -36 4Z', '#fff', 2) + pa('M-22 9Q-11 1 0 9Q11 1 22 9Q11 18 0 12Q-11 18 -22 9Z', '#f4f4f4', 2) },
  o_scarf: { name: 'Weihnachtsschal', slot: 'neck', price: 24, draw: () => pa('M-44 24Q0 38 44 24L46 35Q0 51 -46 35Z', '#e5484d', 2) + ln('M-30 29L-32 40M-15 33L-16 44M0 35V46M15 33L16 44M30 29L32 40', '#fff', 3.2) + pa('M18 40L36 38L40 66L22 68Z', '#e5484d', 2) + ln('M23 48L36 46M25 58L38 56', '#fff', 3.2) },
  o_bell: { name: 'Glöckchenband', slot: 'neck', price: 24, draw: () => pa('M-40 25Q0 41 40 25L40 32Q0 48 -40 32Z', '#2f9e5e', 2) + ci(0, 47, 7, '#ffd45a', 2) + ln('M-4 47H4M0 47V53', '#b8860b', 1.6) + ci(-4, 44, 1.8, '#fff3b8', 0) },
  o_pompom: { name: 'Bommelmütze', slot: 'head', price: 30, draw: () => pa('M-27 4C-28 -22 -12 -34 0 -34C12 -34 28 -22 27 4Z', '#6fb3e0', 2.2) + ln('M-14 -28L-18 2M0 -33V2M14 -28L18 2', '#fff', 3) + rc(-30 , -6, 60, 12, 6, '#fff', 2) + ci(0, -38, 8.5, '#fff', 2) + ci(-3, -40, 2, '#e8f2ff', 0) },
  o_partyhat: { name: 'Partyhut', slot: 'head', price: 30, draw: () => pa('M-22 4L3 -46L26 4Z', '#d98ee8', 2.2) + ln('M-14 -12L14 -16M-7 -26L9 -29', '#ffd45a', 3.4) + ci(-6, -4, 2.4, '#fff', 0) + ci(12, -6, 2.4, '#fff', 0) + ci(2, -18, 2.4, '#fff', 0) + ci(3, -48, 6, '#ffd45a', 1.8) + ln('M3 -53L-1 -60M3 -53L8 -59M3 -53L12 -52', '#ff6b8a', 2) },
  o_starglasses: { name: 'Sternchen-Brille', slot: 'face', price: 24, draw: () => `<path d="${starP(-22, -12, 19)}" fill="#ff9ec4" fill-opacity=".42" stroke="#c0457c" stroke-width="2.6" stroke-linejoin="round"/><path d="${starP(24, -12, 19)}" fill="#ffd45a" fill-opacity=".42" stroke="#c9971c" stroke-width="2.6" stroke-linejoin="round"/>` + ln('M-8 -14Q1 -19 10 -14', '#7a6859', 2.4) },
  o_mustache: { name: 'Schnurrbart', slot: 'face', price: 24, draw: () => pa('M1 6Q-7 0 -16 4Q-24 8 -19 15Q-14 8 1 11Q16 8 21 15Q26 8 18 4Q9 0 1 6Z', '#6b4423', 1.8) },
  o_bowtie: { name: 'Fliege', slot: 'neck', price: 24, draw: () => pa('M0 36L-20 26Q-24 36 -20 46Z', '#6fb3e0', 2) + pa('M0 36L20 26Q24 36 20 46Z', '#6fb3e0', 2) + ci(0, 36, 4.6, '#3a82b5', 1.8) + ci(-13, 31, 1.6, '#fff', 0) + ci(-13, 41, 1.6, '#fff', 0) + ci(13, 31, 1.6, '#fff', 0) + ci(13, 41, 1.6, '#fff', 0) },
  o_bow: { name: 'Schleife', slot: 'neck', price: 24, draw: () => pa('M0 38L-22 26Q-26 38 -22 50Z', '#e5484d', 2) + pa('M0 38L22 26Q26 38 22 50Z', '#e5484d', 2) + ci(0, 38, 5.5, '#c42a31', 2) + ln('M-1 43L-8 58M1 43L8 58', '#e5484d', 3.5) }
};
const OUTFIT_SLOTS = [['head', 'Kopf'], ['face', 'Gesicht'], ['neck', 'Hals']];

/* Liefert die SVG-Teile für Hut, Gesicht und Hals. d = Ergebnis von draw() der Tierart, f = Gesichtsposition */
function outfitParts(OF, d, f) {
  const r = { neck: '', face: '', hat: '' }; if (!OF) return r;
  const cr = d.crown || [0, 0], fx = 110 + f.dx, fy = 95 + f.dy;
  if (OF.neck && OUTFITS[OF.neck]) r.neck = '<g transform="translate(' + fx + ' ' + fy + ') scale(' + f.s + ')">' + OUTFITS[OF.neck].draw() + '</g>';
  if (OF.face && OUTFITS[OF.face]) r.face = '<g transform="translate(' + fx + ' ' + fy + ') scale(' + f.s + ')">' + OUTFITS[OF.face].draw() + '</g>';
  if (OF.head && OUTFITS[OF.head]) r.hat = '<g transform="translate(' + (110 + cr[0]) + ' ' + (58 + cr[1]) + ') scale(.82)">' + OUTFITS[OF.head].draw() + '</g>';
  return r;
}
function outfitOwned(k) { return state.owned.indexOf(k) >= 0 }

/* ---------- Kleiderschrank ---------- */
(function () {
  let root = null;
  const CSS = `
.wardrobe{display:none;position:fixed;left:0;right:0;top:0;bottom:0;z-index:30;background:var(--bg);overflow:auto;-webkit-overflow-scrolling:touch}
.wardrobe.show{display:block}.wdin{max-width:560px;margin:0 auto;padding:10px 12px 28px}
.wdhead{display:flex;align-items:center;gap:8px;margin-bottom:8px}.wdhead b{flex:1;font-size:18px}.wdhead .bigbtn{margin:0;padding:9px 16px;font-size:15px}
.wdpip{background:linear-gradient(180deg,#d9f0e3,#f6f5df);border-radius:22px;padding:6px;text-align:center;position:sticky;top:0;z-index:5}.wdpip svg{width:210px;max-width:60%;height:auto}
.wdin h4{margin:14px 0 6px;font-size:14px}
.wdgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.wdtile{background:#fff;border:2px solid #e7eee8;border-radius:14px;padding:4px 4px 7px;font-size:12px;font-weight:700;display:flex;flex-direction:column;align-items:center;color:var(--ink);min-width:0}
.wdtile svg{width:100%;height:64px;display:block}.wdtile .nm{display:block;line-height:1.15;margin-top:2px;word-break:break-word}.wdtile .pr{display:block;font-size:11px;color:var(--muted);margin-top:2px}
.wdtile.on{border-color:#7dbb96;background:#e8f6ed}.wdtile.off{opacity:.5}.wdtile .none{font-size:28px;line-height:64px;height:64px}
`;
  function build() {
    if (!document.getElementById('wdcss')) { const s = document.createElement('style'); s.id = 'wdcss'; s.textContent = CSS; document.head.appendChild(s) }
    root = document.createElement('div'); root.className = 'wardrobe'; root.id = 'wardrobe';
    root.innerHTML = '<div class="wdin"><div class="wdhead"><b>👕 Kleiderschrank</b><span class="chip" id="wdStars">⭐ 0</span><button class="bigbtn" id="wdDone" type="button">Fertig</button></div><div class="wdpip" id="wdPip"></div><div id="wdBody"></div></div>';
    document.body.appendChild(root);
    $('wdDone').addEventListener('click', close); $('wdBody').addEventListener('click', onTap);
  }
  const mini = (slot, k) => creatureSVG({ outfit: k ? { [slot]: k } : {}, stage: Math.min(3, state.stage || 0), m: 'happy', sl: false, dirty: false, uid: 'w' + slot + (k || 'x') });
  function draw() {
    $('wdStars').textContent = '⭐ ' + state.stars;
    $('wdPip').innerHTML = creatureSVG({ outfit: state.v4.outfit, m: 'joy', sl: false, uid: 'wdp' });
    let h = '';
    OUTFIT_SLOTS.forEach(sl => {
      const worn = state.v4.outfit[sl[0]] || '';
      h += '<h4>' + sl[1] + '</h4><div class="wdgrid"><button type="button" class="wdtile' + (worn ? '' : ' on') + '" data-slot="' + sl[0] + '" data-o=""><span class="none">🚫</span><span class="nm">Nichts</span></button>';
      Object.keys(OUTFITS).filter(k => OUTFITS[k].slot === sl[0] && xmasShown(k) && (!OUTFITS[k].shop || outfitOwned(k))).forEach(k => {
        const O = OUTFITS[k], own = outfitOwned(k), lock = !own && !xmas(), on = worn === k;
        h += '<button type="button" class="wdtile' + (on ? ' on' : '') + (lock || (!own && state.stars < O.price) ? ' off' : '') + '" data-slot="' + sl[0] + '" data-o="' + k + '">' + mini(sl[0], k) + '<span class="nm">' + esc(O.name) + '</span><span class="pr">' + (on ? '✓ an' : own ? 'anziehen' : lock ? '🎄 nur zur Weihnachtszeit' : '⭐ ' + O.price + (xmasNewToday(k) ? ' · NEU' : '')) + '</span></button>';
      });
      h += '</div>';
    });
    const hid = xmasHidden(); if (hid && xmas()) h += '<p class="notice" style="margin-top:14px">🎁 Noch Überraschungen unterwegs: Jeden Tag, an dem ihr Pip besucht, kommt etwas Neues dazu!</p>';
    $('wdBody').innerHTML = h;
  }
  function onTap(e) {
    const t = e.target.closest ? e.target.closest('[data-slot]') : null; if (!t) return;
    const slot = t.dataset.slot, k = t.dataset.o, O = OUTFITS[k];
    if (!k) { state.v4.outfit[slot] = ''; save(); render(); draw(); return }
    if (!outfitOwned(k)) {
      if (O.shop) return;
      if (!xmas()) { toast('🎄 Das gibt es nur in der Weihnachtszeit.'); return }
      if (state.stars < O.price) { toast('Dafür fehlen noch ' + (O.price - state.stars) + ' ⭐ – spielt ein Minispiel!'); return }
      state.stars -= O.price; state.owned.push(k); if (typeof noteSpend === 'function') noteSpend(O.price); log(kid() + ' hat „' + O.name + '“ für ' + state.name + ' gekauft.'); toast('Gekauft: ' + O.name + ' 🎉'); state.v4.outfit[slot] = k;
    } else state.v4.outfit[slot] = state.v4.outfit[slot] === k ? '' : k;
    save(); render(); draw();
  }
  function close() { root.classList.remove('show'); render(); const w = JSON.stringify(state.v4.outfit); if (w !== open.start && w !== '{"head":"","face":"","neck":""}') { setMsg('Wie sehe ich aus? Hihi!'); setTimeout(() => playAnim('tada'), 250) } }
  function open() { if (!state.hatched) { toast('Erst muss Pip schlüpfen.'); return } if (!root) build(); open.start = JSON.stringify(state.v4.outfit); root.classList.add('show'); root.scrollTop = 0; draw() }
  window.openWardrobe = open;
})();
