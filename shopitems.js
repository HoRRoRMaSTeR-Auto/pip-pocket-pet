/* shopitems.js – Sachen, die es nur im Laden gibt (Wochenangebote, Überraschungsboxen, Sammelserien).

   So ergänzt man neue Sachen:
   - Neues Sammelstück: In SHOP_ITEMS einen Eintrag mit Emoji (nur Emojis bis Unicode 8!), Namen und Seltenheit (rar: c, r, e, l) anlegen.
     Mit set: 'schluessel' gehört es zu einer Serie aus SHOP_SETS (die Serie braucht dann die Liste der Schlüssel in items).
   - Neues Outfit: In SHOP_OUTFITS einen Eintrag wie bei xmasdeco.js (name, slot, draw) mit shop: true und rar: 'c' | 'r' | 'e' | 'l'.
   - Preis: Standard ist der Preis der Seltenheit (SHOP_RAR), mit price: N kann man ihn überschreiben.
   Der Laden zeigt jede Woche eine Auswahl davon und die Überraschungsboxen ziehen daraus. Neue Einträge tauchen automatisch auf. */

/* Seltenheiten: n = Name, col = Farbe, p = Standardpreis, wk = ab welcher Ladenwoche es im Angebot ist (so kommen nach und nach neue Sachen dazu) */
const SHOP_RAR = {
  c: { n: 'Gewöhnlich', col: '#7fa08c', p: 24, wk: 0 },
  r: { n: 'Selten', col: '#4f9fd4', p: 55, wk: 0 },
  e: { n: 'Episch', col: '#a77bd8', p: 130, wk: 3 },
  l: { n: 'Legendär', col: '#e0a21a', p: 320, wk: 6 }
};

const SHOP_ITEMS = {
  /* Serie: Pips Band */
  s_guitar: { e: '🎸', n: 'Gitarre', rar: 'c', set: 'band' }, s_piano: { e: '🎹', n: 'Klavier', rar: 'c', set: 'band' },
  s_sax: { e: '🎷', n: 'Saxophon', rar: 'r', set: 'band' }, s_trumpet: { e: '🎺', n: 'Trompete', rar: 'r', set: 'band' }, s_violin: { e: '🎻', n: 'Geige', rar: 'e', set: 'band' },
  /* Serie: Unterwasser */
  s_whale: { e: '🐳', n: 'Wal', rar: 'c', set: 'sea' }, s_crab: { e: '🦀', n: 'Krabbe', rar: 'c', set: 'sea' },
  s_turtle: { e: '🐢', n: 'Schildkröte', rar: 'r', set: 'sea' }, s_dolphin: { e: '🐬', n: 'Delfin', rar: 'r', set: 'sea' }, s_octopus: { e: '🐙', n: 'Krake', rar: 'e', set: 'sea' },
  /* Serie: Zirkus */
  s_tent: { e: '🎪', n: 'Zirkuszelt', rar: 'c', set: 'circus' }, s_carousel: { e: '🎠', n: 'Karussell', rar: 'c', set: 'circus' },
  s_mask: { e: '🎭', n: 'Theatermasken', rar: 'r', set: 'circus' }, s_coaster: { e: '🎢', n: 'Achterbahn', rar: 'r', set: 'circus' }, s_wheel: { e: '🎡', n: 'Riesenrad', rar: 'e', set: 'circus' },
  /* Serie: Weltraum */
  s_moon: { e: '🌙', n: 'Mond', rar: 'c', set: 'space' }, s_earth: { e: '🌍', n: 'Erde', rar: 'c', set: 'space' },
  s_comet: { e: '🌠', n: 'Sternschnuppe', rar: 'r', set: 'space' }, s_sat: { e: '🛰', n: 'Satellit', rar: 'r', set: 'space' }, s_rocket: { e: '🚀', n: 'Rakete', rar: 'e', set: 'space' },
  /* Serie: Naschwerk */
  s_cake: { e: '🍰', n: 'Torte', rar: 'c', set: 'sweet' }, s_donut: { e: '🍩', n: 'Donut', rar: 'c', set: 'sweet' },
  s_ice: { e: '🍦', n: 'Eis', rar: 'r', set: 'sweet' }, s_choc: { e: '🍫', n: 'Schokolade', rar: 'r', set: 'sweet' }, s_bday: { e: '🎂', n: 'Geburtstagstorte', rar: 'e', set: 'sweet' },
  /* Serie: Bauernhof */
  s_hen: { e: '🐔', n: 'Huhn', rar: 'c', set: 'farm' }, s_sheep: { e: '🐑', n: 'Schaf', rar: 'c', set: 'farm' },
  s_pig: { e: '🐷', n: 'Schwein', rar: 'r', set: 'farm' }, s_cow: { e: '🐮', n: 'Kuh', rar: 'r', set: 'farm' }, s_horse: { e: '🐴', n: 'Pferd', rar: 'e', set: 'farm' },
  /* Serie: Fahrzeuge */
  s_bike: { e: '🚲', n: 'Fahrrad', rar: 'c', set: 'car' }, s_tractor: { e: '🚜', n: 'Traktor', rar: 'c', set: 'car' },
  s_fire: { e: '🚒', n: 'Feuerwehrauto', rar: 'r', set: 'car' }, s_heli: { e: '🚁', n: 'Hubschrauber', rar: 'r', set: 'car' }, s_train: { e: '🚂', n: 'Lokomotive', rar: 'e', set: 'car' },
  /* Serie: Sportfest */
  s_soccer: { e: '⚽', n: 'Fußball', rar: 'c', set: 'sport' }, s_basket: { e: '🏀', n: 'Basketball', rar: 'c', set: 'sport' },
  s_rugby: { e: '🏈', n: 'Football', rar: 'r', set: 'sport' }, s_pong: { e: '🏓', n: 'Tischtennis', rar: 'r', set: 'sport' }, s_cup: { e: '🏆', n: 'Pokal', rar: 'e', set: 'sport' },
  /* Einzelstücke */
  s_pumpkin: { e: '🎃', n: 'Kürbis', rar: 'c' }, s_palm: { e: '🌴', n: 'Palme', rar: 'c' }, s_tentc: { e: '⛺', n: 'Zelt', rar: 'c' },
  s_bulb: { e: '💡', n: 'Glühbirne', rar: 'c' }, s_dice: { e: '🎲', n: 'Würfel', rar: 'c' }, s_palette: { e: '🎨', n: 'Farbpalette', rar: 'c' },
  s_ghost: { e: '👻', n: 'Geist', rar: 'r' }, s_alien: { e: '👽', n: 'Außerirdischer', rar: 'r' }, s_dart: { e: '🎯', n: 'Dartscheibe', rar: 'r' },
  s_tower: { e: '🗼', n: 'Turm', rar: 'r' }, s_medal: { e: '🏅', n: 'Medaille', rar: 'r' },
  s_robot: { e: '🤖', n: 'Roboter', rar: 'e' }, s_money: { e: '💰', n: 'Goldsack', rar: 'e' }, s_moai: { e: '🗿', n: 'Steinkopf', rar: 'e' },
  s_castle: { e: '🏰', n: 'Schloss', rar: 'l' }, s_dragon: { e: '🐉', n: 'Drache', rar: 'l' }, s_unicorn: { e: '🦄', n: 'Einhorn', rar: 'l' }
};

/* Serien: Sind alle Teile gesammelt, gibt es einen Bonus (Sterne) */
const SHOP_SETS = {
  band: { n: 'Pips Band', e: '🎸', bonus: 70 }, sea: { n: 'Unterwasser', e: '🐳', bonus: 70 }, circus: { n: 'Zirkus', e: '🎪', bonus: 70 },
  space: { n: 'Weltraum', e: '🚀', bonus: 70 }, sweet: { n: 'Naschwerk', e: '🍰', bonus: 70 }, farm: { n: 'Bauernhof', e: '🐮', bonus: 70 },
  car: { n: 'Fahrzeuge', e: '🚂', bonus: 70 }, sport: { n: 'Sportfest', e: '⚽', bonus: 70 }
};
Object.keys(SHOP_SETS).forEach(s => { SHOP_SETS[s].items = Object.keys(SHOP_ITEMS).filter(k => SHOP_ITEMS[k].set === s) });

/* Outfits für Pip: gibt es nur im Laden. Zeichnung wie in xmasdeco.js (Kopf: Mitte oben, Gesicht: Augen bei (-22,-12) und (24,-12), Hals: um y=36). */
const heartP = (x, y, s) => 'M' + x + ' ' + (y + s * .9) + 'C' + (x - s * 1.6) + ' ' + (y - s * .2) + ' ' + (x - s * .7) + ' ' + (y - s * 1.5) + ' ' + x + ' ' + (y - s * .5) + 'C' + (x + s * .7) + ' ' + (y - s * 1.5) + ' ' + (x + s * 1.6) + ' ' + (y - s * .2) + ' ' + x + ' ' + (y + s * .9) + 'Z';
const SHOP_OUTFITS = {
  o_gcrown: { name: 'Goldkrone', slot: 'head', rar: 'l', draw: () => pa('M-26 4L-31 -24L-14 -11L0 -32L14 -11L31 -24L26 4Z', '#ffd45a', 2.4) + rc(-27, -2, 54, 9, 3, '#f2b630', 2.2) + ci(0, 2.5, 3.2, '#e85d75', 0) + ci(-14, 2.5, 2.6, '#5db8e8', 0) + ci(14, 2.5, 2.6, '#5db8e8', 0) + ci(-31, -26, 3.4, '#fff3b0', 1.6) + ci(0, -34, 3.8, '#fff3b0', 1.6) + ci(31, -26, 3.4, '#fff3b0', 1.6) },
  o_wizard: { name: 'Zauberhut', slot: 'head', rar: 'e', draw: () => pa('M-26 4Q-14 -10 -2 -52Q12 -20 28 4Z', '#5a5fb8', 2.2) + pa('M-37 6Q0 -4 37 6Q0 13 -37 6Z', '#484c9e', 2.2) + star(-2, -20, 6, '#ffd45a', 0) + star(11, -6, 3.8, '#ffd45a', 0) + star(-13, -4, 3, '#fff3b0', 0) },
  o_chef: { name: 'Kochmütze', slot: 'head', rar: 'r', draw: () => pa('M-22 4V-8Q-34 -12 -30 -26Q-26 -38 -10 -34Q-4 -46 10 -36Q28 -40 30 -24Q34 -10 22 -8V4Z', '#fff', 2.2) + rc(-23, -6, 46, 10, 3, '#f1f1f1', 2) + ln('M-8 -17V-30M6 -17V-30', '#dcdcdc', 2) },
  o_flowerc: { name: 'Blumenkranz', slot: 'head', rar: 'r', draw: () => ln('M-31 3Q0 -11 31 3', '#7fc77f', 5.5) + [[-25, -1, '#ff8fb8'], [-11, -6, '#ffe27a'], [3, -8, '#fff'], [17, -6, '#ff8fb8'], [29, -1, '#ffe27a']].map(f => ci(f[0], f[1], 5.6, f[2], 1.4) + ci(f[0], f[1], 1.8, f[2] === '#ffe27a' ? '#ff8fb8' : '#ffe27a', 0)).join('') },
  o_pirate: { name: 'Piratenhut', slot: 'head', rar: 'e', draw: () => pa('M-34 4Q-30 -22 0 -26Q30 -22 34 4Q0 -5 -34 4Z', '#2f2f3d', 2.2) + pa('M-40 6Q0 -8 40 6Q38 11 0 4Q-38 11 -40 6Z', '#454558', 2.2) + ci(0, -14, 6.4, '#fff', 0) + ci(-2.6, -15, 1.5, '#2f2f3d', 0) + ci(2.6, -15, 1.5, '#2f2f3d', 0) + ln('M-9 -5L9 -10M9 -5L-9 -10', '#fff', 2.2) },
  o_shades: { name: 'Sonnenbrille', slot: 'face', rar: 'r', draw: () => rc(-38, -20, 31, 17, 6, '#2f3a4f', 2.4) + rc(9, -20, 31, 17, 6, '#2f3a4f', 2.4) + ln('M-7 -15Q1.5 -18.5 9 -15', '#2f3a4f', 2.6) + ln('M-33 -16L-26 -16M14 -16L21 -16', '#9fb8d8', 2) },
  o_hearts: { name: 'Herzchen-Brille', slot: 'face', rar: 'c', draw: () => '<path d="' + heartP(-22, -12, 11) + '" fill="#ff8fb8" fill-opacity=".5" stroke="#d9487f" stroke-width="2.4" stroke-linejoin="round"/><path d="' + heartP(24, -12, 11) + '" fill="#ff8fb8" fill-opacity=".5" stroke="#d9487f" stroke-width="2.4" stroke-linejoin="round"/>' + ln('M-10 -15Q1 -19 12 -15', '#d9487f', 2.2) },
  o_pearls: { name: 'Perlenkette', slot: 'neck', rar: 'r', draw: () => [-24, -18, -12, -6, 0, 6, 12, 18, 24].map(x => ci(x, 26 + 13 * (1 - (x / 27) * (x / 27)), 3.4, '#fff7ea', 1.5)).join('') },
  o_bandana: { name: 'Halstuch', slot: 'neck', rar: 'c', draw: () => pa('M-27 25Q0 32 27 25L3 58Q0 61 -3 58Z', '#e5574f', 2.2) + ci(-10, 33, 1.8, '#fff', 0) + ci(9, 34, 1.8, '#fff', 0) + ci(0, 44, 1.8, '#fff', 0) },
  o_medal: { name: 'Goldmedaille', slot: 'neck', rar: 'e', draw: () => ln('M-15 24L-4 46M15 24L4 46', '#e5574f', 5) + ci(0, 53, 10, '#ffd45a', 2.2) + star(0, 53, 5.6, '#fff0a8', 0) }
};
Object.keys(SHOP_OUTFITS).forEach(k => { const O = SHOP_OUTFITS[k]; O.shop = true; O.price = SHOP_RAR[O.rar].p });
Object.assign(OUTFITS, SHOP_OUTFITS);
