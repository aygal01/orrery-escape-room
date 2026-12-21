// The Orrery Room — the room itself, drawn as one hand-built SVG frame:
// a lamplit observatory with a domed star window, bookshelf, fireplace,
// desk, globe, orrery, telescope, cabinet and the triple-locked door.
// Everything the player can see is in this single frame; puzzle close-ups
// open as panels over it. State changes (lit candle, open vent, moved rug,
// ultraviolet writing…) toggle groups by id from game.js.

// Deterministic pseudo-random so the stars and books are the same every load.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function starField(rand, x, y, w, h, n) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const sx = (x + rand() * w).toFixed(1), sy = (y + rand() * h).toFixed(1);
    const r = (0.7 + rand() * 1.7).toFixed(1), o = (0.35 + rand() * 0.65).toFixed(2);
    out += `<circle cx="${sx}" cy="${sy}" r="${r}" fill="#fff7dd" opacity="${o}"/>`;
    if (rand() > 0.86) out += `<path d="M${sx} ${sy - 6} L${sx} ${+sy + 6} M${sx - 6} ${sy} L${+sx + 6} ${sy}" stroke="#ffeec2" stroke-width="0.8" opacity="${o}"/>`;
  }
  return out;
}

function books(rand, x, y, w, h) {
  const palette = ['#7a2e2e', '#2e5a4c', '#2e4470', '#5d2e63', '#8a6420', '#704214', '#33555e', '#6e2434'];
  let out = '', cx = x;
  while (cx < x + w - 12) {
    const bw = 11 + rand() * 13, bh = h - rand() * 16;
    const c = palette[Math.floor(rand() * palette.length)];
    out += `<rect x="${cx.toFixed(1)}" y="${(y + h - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${c}"/>`;
    out += `<rect x="${(cx + 2).toFixed(1)}" y="${(y + h - bh + 7).toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="3" fill="#d9a441" opacity="0.75"/>`;
    out += `<rect x="${(cx + 2).toFixed(1)}" y="${(y + h - 12).toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="2.4" fill="#e8dcc0" opacity="0.5"/>`;
    cx += bw + 2.5;
  }
  return out;
}

function bricks(x, y, w, h) {
  let out = '';
  for (let row = 0; row < h / 22; row++) {
    const off = row % 2 ? -26 : 0;
    for (let cx = x + off; cx < x + w; cx += 52) {
      out += `<rect x="${Math.max(cx, x)}" y="${y + row * 22}" width="${Math.min(49, x + w - Math.max(cx, x))}" height="19" rx="3" fill="${row % 3 ? '#5a3532' : '#653d38'}"/>`;
    }
  }
  return out;
}

function floorPlanks() {
  let out = '';
  for (let i = 0; i <= 14; i++) {
    const xTop = 150 + i * 72, xBot = -120 + i * 112;
    out += `<line x1="${xTop}" y1="532" x2="${xBot}" y2="720" stroke="#2c1c10" stroke-width="3" opacity="0.65"/>`;
  }
  [566, 606, 652, 700].forEach((y, i) => {
    out += `<line x1="0" y1="${y}" x2="1280" y2="${y}" stroke="#2c1c10" stroke-width="${2 + i}" opacity="0.5"/>`;
  });
  return out;
}

export function roomSvg() {
  const rand = rng(20261221);
  return `
<svg viewBox="0 0 1280 720" role="img" aria-label="A lamplit observatory room with a triple-locked door">
<defs>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3b2c52"/><stop offset="0.65" stop-color="#2c2044"/><stop offset="1" stop-color="#211735"/>
  </linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5a3d22"/><stop offset="1" stop-color="#38240f"/>
  </linearGradient>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0a1440"/><stop offset="0.7" stop-color="#16265e"/><stop offset="1" stop-color="#27407e"/>
  </linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6e4a26"/><stop offset="1" stop-color="#472c12"/>
  </linearGradient>
  <linearGradient id="woodDark" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4e3319"/><stop offset="1" stop-color="#2e1c0a"/>
  </linearGradient>
  <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f2cd72"/><stop offset="0.55" stop-color="#c9962e"/><stop offset="1" stop-color="#8a6420"/>
  </linearGradient>
  <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#ffd97a" stop-opacity="0.5"/><stop offset="1" stop-color="#ffd97a" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#dfe9ff" stop-opacity="0.55"/><stop offset="1" stop-color="#dfe9ff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="paintSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1b2a5e"/><stop offset="1" stop-color="#0d3b46"/>
  </linearGradient>
  <clipPath id="domeClip"><path d="M512 318 L512 190 A128 128 0 0 1 768 190 L768 318 Z"/></clipPath>
  <clipPath id="paintClip"><rect x="800" y="122" width="150" height="128"/></clipPath>
</defs>

<!-- walls, floor, skirting -->
<rect x="0" y="0" width="1280" height="540" fill="url(#wall)"/>
<polygon points="0,0 150,60 150,532 0,720" fill="#241a3a" opacity="0.75"/>
<polygon points="1280,0 1130,60 1130,532 1280,720" fill="#241a3a" opacity="0.75"/>
<rect x="0" y="532" width="1280" height="188" fill="url(#floor)"/>
${floorPlanks()}
<rect x="0" y="516" width="1280" height="18" fill="#191126"/>
<rect x="0" y="512" width="1280" height="5" fill="#d9a441" opacity="0.35"/>
<!-- damask wallpaper diamonds -->
${Array.from({ length: 9 }, (_, r) => Array.from({ length: 17 }, (_, c) =>
  `<path d="M${70 + c * 74} ${36 + r * 56} l7 10 l-7 10 l-7 -10 Z" fill="#ffffff" opacity="0.045"/>`).join('')).join('')}

<!-- domed star window with the moon -->
<g>
  <path d="M496 330 L496 190 A144 144 0 0 1 784 190 L784 330 Z" fill="#191126"/>
  <path d="M512 318 L512 190 A128 128 0 0 1 768 190 L768 318 Z" fill="url(#sky)"/>
  <g clip-path="url(#domeClip)">
    ${starField(rand, 512, 62, 256, 256, 110)}
    <circle cx="688" cy="140" r="74" fill="url(#moonGlow)"/>
    <circle cx="688" cy="140" r="34" fill="#f4ecd2"/>
    <circle cx="676" cy="128" r="7" fill="#ddd0ac"/><circle cx="700" cy="152" r="5" fill="#ddd0ac"/>
    <circle cx="694" cy="122" r="4" fill="#e6dabb"/>
    <path d="M512 318 Q600 268 680 300 T768 292 L768 318 Z" fill="#0a1030"/>
    <line x1="640" y1="62" x2="640" y2="318" stroke="#191126" stroke-width="9"/>
    <line x1="512" y1="190" x2="768" y2="190" stroke="#191126" stroke-width="8"/>
    <path d="M512 190 A128 128 0 0 1 768 190" fill="none" stroke="#191126" stroke-width="8"/>
    <g id="prismBeam" style="display:none">
      <polygon points="688,168 612,392 648,404" fill="#cfe4ff" opacity="0.28"/>
      <polygon points="630,396 560,470 586,482" fill="#ff7a7a" opacity="0.4"/>
      <polygon points="630,396 592,486 618,494" fill="#ffd97a" opacity="0.4"/>
      <polygon points="630,396 628,500 654,500" fill="#7dffb0" opacity="0.35"/>
      <polygon points="630,396 668,492 692,482" fill="#8ab6ff" opacity="0.4"/>
      <text x="520" y="452" font-size="30" fill="#ffe9b8">☾ ◐ ●</text>
    </g>
  </g>
  <rect x="488" y="318" width="304" height="16" rx="4" fill="url(#woodDark)"/>
  <g id="prismOnSill" style="display:none">
    <polygon points="618,318 642,318 630,292" fill="#bfe9ff" opacity="0.85" stroke="#eaf7ff"/>
  </g>
</g>

<!-- bookshelf with the four coloured books and a secret compartment -->
<g>
  <rect x="28" y="104" width="196" height="436" rx="8" fill="url(#woodDark)"/>
  <rect x="40" y="118" width="172" height="408" fill="#241708"/>
  ${[118, 196, 274, 352, 430].map((y) => `<rect x="40" y="${y + 66}" width="172" height="9" fill="url(#wood)"/>`).join('')}
  ${books(rand, 46, 126, 160, 58)}${books(rand, 46, 204, 160, 58)}
  ${books(rand, 46, 360, 160, 58)}${books(rand, 46, 438, 160, 58)}
  <!-- the four confession books, third shelf -->
  <g id="confessionBooks">
    <rect x="58" y="284" width="30" height="66" rx="3" fill="#a63a2e"/><rect x="58" y="292" width="30" height="4" fill="#ffd97a"/>
    <rect x="94" y="284" width="30" height="66" rx="3" fill="#2e7a4c"/><rect x="94" y="292" width="30" height="4" fill="#ffd97a"/>
    <rect x="130" y="284" width="30" height="66" rx="3" fill="#2e5aa6"/><rect x="130" y="292" width="30" height="4" fill="#ffd97a"/>
    <rect x="166" y="284" width="30" height="66" rx="3" fill="#7a3aa6"/><rect x="166" y="292" width="30" height="4" fill="#ffd97a"/>
  </g>
  <g id="secretCompartment" style="display:none">
    <rect x="52" y="282" width="150" height="70" fill="#120b04" stroke="#d9a441" stroke-dasharray="5 4"/>
    <text x="127" y="322" text-anchor="middle" font-size="15" fill="#ffd97a">secret compartment</text>
  </g>
  <rect x="20" y="92" width="212" height="16" rx="6" fill="url(#wood)"/>
  <circle cx="126" cy="88" r="13" fill="url(#brass)"/><text x="126" y="94" text-anchor="middle" font-size="15" fill="#4a3410">✦</text>
</g>

<!-- coat on a hook, fern, umbrella stand with trowel -->
<g>
  <circle cx="258" cy="150" r="6" fill="url(#brass)"/>
  <path d="M258 156 L232 196 L240 316 L276 316 L284 196 Z" fill="#3d4a63"/>
  <path d="M258 156 L246 316 L270 316 Z" fill="#2e3a50"/>
  <rect x="246" y="258" width="24" height="20" rx="3" fill="#232f44" stroke="#54678a"/>
  <path d="M232 196 L214 268 L230 274 L242 214 Z" fill="#34425a"/>
  <path d="M284 196 L302 268 L286 274 L274 214 Z" fill="#34425a"/>
</g>
<g>
  <path d="M168 540 L182 486 L226 486 L240 540 Z" fill="#7a4436"/>
  <rect x="176" y="476" width="56" height="14" rx="4" fill="#93543f"/>
  ${[-52, -34, -16, 0, 16, 34, 52].map((dx, i) =>
    `<path d="M204 478 Q${204 + dx} ${430 - (i % 3) * 14} ${204 + dx * 1.5} ${452 + (i % 2) * 16}" stroke="#2e7a4c" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}
</g>

<!-- grandfather clock, stopped at a meaningful hour -->
<g>
  <rect x="318" y="96" width="96" height="444" rx="12" fill="url(#woodDark)"/>
  <rect x="330" y="108" width="72" height="420" rx="8" fill="url(#wood)"/>
  <circle cx="366" cy="168" r="44" fill="#f6ecd2" stroke="url(#brass)" stroke-width="6"/>
  ${['XII', 'III', 'VI', 'IX'].map((n, i) => {
    const a = i * Math.PI / 2 - Math.PI / 2;
    return `<text x="${366 + Math.cos(a) * 32}" y="${174 + Math.sin(a) * 32}" text-anchor="middle" font-size="13" font-weight="bold" fill="#3a2c14">${n}</text>`;
  }).join('')}
  <g id="clockHands">
    <line x1="366" y1="168" x2="366" y2="140" stroke="#2c1e08" stroke-width="6" stroke-linecap="round"/>
    <line x1="366" y1="168" x2="392" y2="184" stroke="#2c1e08" stroke-width="4" stroke-linecap="round"/>
  </g>
  <circle cx="366" cy="168" r="5" fill="url(#brass)"/>
  <rect x="342" y="232" width="48" height="196" rx="20" fill="#1c1206" opacity="0.85"/>
  <line x1="366" y1="240" x2="366" y2="372" stroke="#d9a441" stroke-width="3"/>
  <circle cx="366" cy="392" r="19" fill="url(#brass)"/>
  <rect x="338" y="448" width="56" height="58" rx="5" fill="#2e1c0a" stroke="#8a6420"/>
  <text x="366" y="482" text-anchor="middle" font-size="19" fill="#ffd97a">☾</text>
  <path d="M310 96 L366 58 L422 96 Z" fill="url(#woodDark)"/>
  <circle cx="366" cy="54" r="9" fill="url(#brass)"/>
</g>

<!-- fireplace with mantel carving and the brass owl -->
<g>
  ${bricks(432, 356, 168, 184)}
  <rect x="424" y="344" width="184" height="18" rx="4" fill="url(#wood)"/>
  <path d="M462 540 L462 438 A54 54 0 0 1 570 438 L570 540 Z" fill="#140c08"/>
  <g id="fireGroup" style="display:none">
    <ellipse cx="516" cy="520" rx="52" ry="16" fill="#ff7a2e" opacity="0.55"/>
    <ellipse cx="516" cy="452" rx="76" ry="34" fill="#ff9a3c" opacity="0.3"/><path class="flicker" d="M516 522 Q480 462 504 402 Q516 438 528 398 Q558 464 516 522Z" fill="#ff9a3c"/>
    <path class="flicker" d="M516 522 Q498 484 512 452 Q522 476 532 454 Q540 494 516 522Z" fill="#ffd97a"/>
  </g>
  <rect x="478" y="516" width="76" height="13" rx="6" fill="#3a2410" transform="rotate(-4 516 522)"/>
  <rect x="484" y="504" width="66" height="12" rx="6" fill="#4a2e14" transform="rotate(5 517 510)"/>
  <text id="mantelCarving" x="516" y="338" text-anchor="middle" font-size="17" letter-spacing="3" fill="#8d7bb5">III = IX</text>
  <!-- brass owl automaton -->
  <g>
    <ellipse cx="574" cy="312" rx="24" ry="30" fill="url(#brass)"/>
    <circle cx="565" cy="298" r="8" fill="#2c1e08"/><circle cx="583" cy="298" r="8" fill="#2c1e08"/>
    <circle id="owlEyeL" cx="565" cy="298" r="3.4" fill="#6b5a86"/>
    <circle id="owlEyeR" cx="583" cy="298" r="3.4" fill="#6b5a86"/>
    <polygon points="574,306 567,314 581,314" fill="#8a6420"/>
    <path d="M554 286 L560 272 L568 284 M580 284 L588 272 L594 286" stroke="#c9962e" stroke-width="4" fill="none"/>
    <rect x="552" y="338" width="44" height="7" rx="3" fill="#8a6420"/>
  </g>
  <!-- music box on the mantel -->
  <g>
    <rect x="444" y="316" width="46" height="28" rx="5" fill="#5d2e63" stroke="#d9a441"/>
    <circle cx="467" cy="330" r="8" fill="url(#brass)"/><text x="467" y="335" text-anchor="middle" font-size="11" fill="#4a3410">♪</text>
  </g>
</g>

<!-- vent grille above the desk -->
<g>
  <rect x="626" y="286" width="86" height="62" rx="6" fill="#120c1e"/>
  <g id="ventCover">
    <rect x="626" y="286" width="86" height="62" rx="6" fill="#4a4266" stroke="#8d7bb5" stroke-width="2"/>
    ${[298, 310, 322, 334].map((y) => `<rect x="636" y="${y}" width="66" height="6" rx="3" fill="#241b36"/>`).join('')}
    ${[[634, 294], [704, 294], [634, 340], [704, 340]].map(([cx, cy]) =>
      `<circle cx="${cx}" cy="${cy}" r="4" fill="#c9b995"/><line x1="${cx - 3}" y1="${cy}" x2="${cx + 3}" y2="${cy}" stroke="#4a3a20" stroke-width="1.6"/>`).join('')}
  </g>
  <g id="ventOpen" style="display:none">
    <rect x="626" y="286" width="86" height="62" rx="6" fill="#05030a" stroke="#8d7bb5" stroke-width="2"/>
    <circle cx="669" cy="317" r="15" fill="none" stroke="#d9a441" stroke-width="5" stroke-dasharray="6 5"/>
  </g>
</g>

<!-- the desk: candle, faded atlas, letters, astrolabe, drawer -->
<g>
  <ellipse cx="590" cy="566" rx="180" ry="18" fill="#000" opacity="0.35"/>
  <rect x="452" y="452" width="276" height="20" rx="5" fill="url(#wood)"/>
  <rect x="466" y="472" width="248" height="76" fill="url(#woodDark)"/>
  <rect x="482" y="486" width="100" height="48" rx="4" fill="#3a2410" stroke="#8a6420"/>
  <rect id="deskDrawer" x="598" y="486" width="100" height="48" rx="4" fill="#3a2410" stroke="#8a6420"/>
  <circle cx="532" cy="510" r="6" fill="url(#brass)"/><circle cx="648" cy="510" r="6" fill="url(#brass)"/>
  <rect x="466" y="548" width="16" height="26" fill="#2e1c0a"/><rect x="698" y="548" width="16" height="26" fill="#2e1c0a"/>
  <!-- atlas -->
  <g transform="rotate(-4 560 440)">
    <path d="M508 452 L560 438 L612 452 L612 420 L560 406 L508 420 Z" fill="#e8dcc0"/>
    <path d="M560 406 L560 438" stroke="#b09a68" stroke-width="2"/>
    <circle cx="534" cy="424" r="11" fill="none" stroke="#2e4470" stroke-width="2"/>
    <path d="M578 416 l4 9 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1 Z" fill="#d9a441"/>
  </g>
  <!-- letters -->
  <g transform="rotate(7 668 438)">
    <rect x="634" y="420" width="68" height="42" rx="3" fill="#efe3c2"/>
    <path d="M634 422 L668 446 L702 422" fill="none" stroke="#b09a68" stroke-width="2"/>
    <circle cx="668" cy="448" r="7" fill="#a63a2e"/>
  </g>
  <!-- astrolabe -->
  <g class="spin-slow" style="transform-origin:640px 404px">
    <circle cx="640" cy="404" r="21" fill="none" stroke="url(#brass)" stroke-width="4"/>
    <circle cx="640" cy="404" r="12" fill="none" stroke="#c9962e" stroke-width="2.4"/>
    <line x1="619" y1="404" x2="661" y2="404" stroke="#c9962e" stroke-width="2.4"/>
  </g>
  <rect x="634" y="424" width="12" height="28" fill="#8a6420"/>
  <!-- candle -->
  <circle id="candleGlow" cx="486" cy="402" r="86" fill="url(#lampGlow)" style="display:none"/>
  <rect x="476" y="414" width="20" height="38" rx="4" fill="#f0e2c0"/>
  <path d="M476 420 q5 10 0 18 M496 418 q-5 12 0 22" stroke="#d8c49a" stroke-width="3" fill="none"/>
  <ellipse cx="486" cy="454" rx="20" ry="6" fill="url(#brass)"/>
  <g id="candleFlame" style="display:none">
    <path class="flicker" d="M486 414 Q476 392 486 374 Q496 392 486 414Z" fill="#ffb84d"/>
    <path class="flicker" d="M486 412 Q481 398 486 388 Q491 398 486 412Z" fill="#fff0c0"/>
  </g>
  <!-- teacup, cold -->
  <path d="M700 438 h30 l-5 16 h-20 Z" fill="#7fb3c8"/><path d="M730 442 q12 4 0 10" fill="none" stroke="#7fb3c8" stroke-width="3"/>
</g>

<!-- globe on its stand -->
<g>
  <circle cx="772" cy="420" r="52" fill="#274b73"/>
  <path d="M738 388 q26 -16 44 2 q-8 20 -30 18 q-20 -2 -14 -20Z" fill="#3f7a4c"/>
  <path d="M782 434 q30 -8 38 12 q-14 20 -36 12 q-12 -12 -2 -24Z" fill="#3f7a4c"/>
  <path d="M730 440 q14 16 34 10 q-4 14 -22 12 q-16 -6 -12 -22Z" fill="#35704a"/>
  <ellipse cx="772" cy="420" rx="52" ry="16" fill="none" stroke="#8ab6d9" stroke-width="1.6" opacity="0.7"/>
  <path d="M772 368 A52 52 0 0 1 772 472" fill="none" stroke="url(#brass)" stroke-width="4"/>
  <rect x="720" y="468" width="104" height="12" rx="4" fill="url(#woodDark)"/>
  <polygon points="762,480 782,480 792,540 752,540" fill="url(#woodDark)"/>
  <rect x="736" y="514" width="72" height="18" rx="4" fill="#3a2410" stroke="#8a6420"/>
  <circle cx="772" cy="523" r="4.5" fill="url(#brass)"/>
</g>

<!-- painting of a comet over the sea; UV writing hides above it -->
<g id="paintingGroup">
  <rect x="788" y="110" width="174" height="152" rx="6" fill="url(#brass)"/>
  <rect x="800" y="122" width="150" height="128" fill="url(#paintSky)"/>
  <g clip-path="url(#paintClip)">
    ${starField(rand, 800, 122, 150, 80, 42)}
    <circle cx="922" cy="148" r="13" fill="#f4ecd2"/>
    <path d="M838 150 Q880 128 922 146" stroke="#bfe9ff" stroke-width="3" fill="none" opacity="0.85"/>
    <circle cx="838" cy="150" r="5" fill="#eaf7ff"/>
    <path d="M800 226 Q838 204 875 222 T950 218 L950 250 L800 250 Z" fill="#0d3b46"/>
    <path d="M856 222 L866 192 L876 222 Z" fill="#e8dcc0"/>
    <rect x="852" y="220" width="28" height="7" rx="3" fill="#4a2e14"/>
  </g>
  <text id="uvText" x="875" y="100" text-anchor="middle" font-size="26" font-weight="bold"
        fill="#c99aff" style="display:none">✦ II = 3 ✦</text>
  <rect id="uvLamp" x="838" y="66" width="74" height="10" rx="5" fill="#33264d" stroke="#5d4a82"/>
</g>

<!-- the orrery: brass planets on a pedestal -->
<g>
  <ellipse cx="902" cy="566" rx="104" ry="15" fill="#000" opacity="0.35"/>
  <polygon points="876,470 928,470 946,560 858,560" fill="url(#woodDark)"/>
  <rect x="848" y="448" width="108" height="24" rx="6" fill="url(#wood)"/>
  <rect x="876" y="492" width="52" height="40" rx="5" fill="#241708" stroke="#8a6420"/>
  <text x="902" y="518" text-anchor="middle" font-size="16" fill="#ffd97a">⚙</text>
  <line x1="902" y1="448" x2="902" y2="372" stroke="url(#brass)" stroke-width="6"/>
  <circle cx="902" cy="356" r="21" fill="#ffb84d"/>
  <circle cx="902" cy="356" r="30" fill="url(#lampGlow)"/>
  ${[[46, '#b8a88e', 8, -18], [68, '#e8c88a', 11, 24], [92, '#5a8ac8', 12, 158], [118, '#c86a4a', 10, 205]].map(([r, c, pr, deg]) => {
    const a = deg * Math.PI / 180, cx = 902 + Math.cos(a) * r, cy = 392 + Math.sin(a) * r * 0.34;
    return `<ellipse cx="902" cy="392" rx="${r}" ry="${(r * 0.34).toFixed(1)}" fill="none" stroke="#c9962e" stroke-width="1.8" opacity="0.75"/>
            <line x1="902" y1="392" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#8a6420" stroke-width="2.4"/>
            <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${pr}" fill="${c}"/>`;
  }).join('')}
  <circle cx="902" cy="392" r="7" fill="url(#brass)"/>
</g>

<!-- telescope aimed at the dome window -->
<g>
  <line x1="1046" y1="452" x2="1004" y2="560" stroke="#4a3410" stroke-width="9" stroke-linecap="round"/>
  <line x1="1046" y1="452" x2="1092" y2="560" stroke="#4a3410" stroke-width="9" stroke-linecap="round"/>
  <line x1="1046" y1="452" x2="1048" y2="560" stroke="#5e4314" stroke-width="7" stroke-linecap="round"/>
  <g transform="rotate(-38 1046 440)">
    <rect x="972" y="422" width="168" height="36" rx="16" fill="url(#brass)"/>
    <rect x="972" y="422" width="34" height="36" rx="14" fill="#8a6420"/>
    <rect x="1106" y="428" width="44" height="24" rx="10" fill="#6e4f16"/>
    <circle cx="1148" cy="440" r="10" fill="#bfe9ff"/>
    <rect x="1018" y="420" width="10" height="40" fill="#5e4314"/>
    <rect x="1072" y="420" width="10" height="40" fill="#5e4314"/>
  </g>
  <circle cx="1046" cy="452" r="13" fill="url(#brass)" stroke="#5e4314" stroke-width="3"/>
</g>

<!-- cabinet beside the door -->
<g>
  <rect x="1018" y="470" width="104" height="96" rx="7" fill="url(#woodDark)"/>
  <g id="cabinetDoor">
    <rect x="1028" y="480" width="84" height="76" rx="5" fill="url(#wood)" stroke="#8a6420"/>
    <circle cx="1070" cy="512" r="10" fill="none" stroke="url(#brass)" stroke-width="3.4"/>
    <circle cx="1070" cy="512" r="3.4" fill="#2c1e08"/>
    <text x="1070" y="546" text-anchor="middle" font-size="12" fill="#e8dcc0">cabinet</text>
  </g>
  <g id="cabinetOpen" style="display:none">
    <rect x="1028" y="480" width="84" height="76" rx="5" fill="#170e04" stroke="#d9a441"/>
    <text x="1070" y="514" text-anchor="middle" font-size="22">🛢️🧣</text>
    <text x="1070" y="542" text-anchor="middle" font-size="12" fill="#ffd97a">open</text>
  </g>
</g>

<!-- electrical panel -->
<g>
  <rect x="1108" y="300" width="54" height="76" rx="6" fill="#3a3f4a" stroke="#8d97a8" stroke-width="2"/>
  <rect x="1118" y="312" width="34" height="24" rx="3" fill="#191d26"/>
  <circle id="panelLight" cx="1135" cy="356" r="7" fill="#5a2e2e"/>
  <text x="1135" y="392" text-anchor="middle" font-size="11" fill="#c9d4e8">POWER</text>
</g>

<!-- umbrella stand with the trowel -->
<g>
  <path d="M1108 566 L1116 500 L1152 500 L1160 566 Z" fill="#33555e"/>
  <rect x="1112" y="492" width="44" height="12" rx="4" fill="#24404a"/>
  <line x1="1128" y1="496" x2="1118" y2="448" stroke="#8a6420" stroke-width="6" stroke-linecap="round"/>
  <path d="M1118 448 q-14 -22 4 -34 q10 16 -4 34Z" fill="#a63a2e"/>
  <line x1="1146" y1="496" x2="1156" y2="456" stroke="#6e4a26" stroke-width="6" stroke-linecap="round"/>
  <path d="M1156 456 l10 -18 l8 14 l-12 12 Z" fill="#b8c4cc"/>
</g>

<!-- THE DOOR: three locks and an iron bolt, all in plain sight -->
<g>
  <rect x="1172" y="118" width="104" height="448" rx="8" fill="#191126"/>
  <rect x="1182" y="128" width="84" height="428" rx="6" fill="url(#woodDark)"/>
  ${[150, 252, 354].map((y) => `<rect x="1194" y="${y}" width="60" height="86" rx="6" fill="none" stroke="#6e4a26" stroke-width="4"/>`).join('')}
  <rect x="1182" y="462" width="84" height="94" rx="6" fill="none" stroke="#6e4a26" stroke-width="4"/>
  <!-- Lock II: keypad -->
  <g>
    <rect x="1198" y="166" width="52" height="70" rx="7" fill="#141a24" stroke="#57c7b8" stroke-width="2"/>
    <rect x="1205" y="173" width="38" height="16" rx="3" fill="#0c2b26"/>
    <text id="doorKeypadText" x="1224" y="186" text-anchor="middle" font-family="monospace" font-size="12" fill="#7dffd4">····</text>
    ${[0, 1, 2].map((r) => [0, 1, 2].map((c) =>
      `<circle cx="${1211 + c * 13}" cy="${200 + r * 12}" r="4" fill="#3a4a5e"/>`).join('')).join('')}
    <circle id="lockKeypadLight" cx="1243" cy="160" r="6" fill="#a63a2e"/>
  </g>
  <!-- Lock III: moon-phase dial -->
  <g>
    <circle cx="1224" cy="292" r="30" fill="#241b36" stroke="url(#brass)" stroke-width="4"/>
    <text id="doorDialText" x="1224" y="301" text-anchor="middle" font-size="19" fill="#ffe9b8">☾ ◐ ●</text>
    <circle id="lockDialLight" cx="1243" cy="262" r="6" fill="#a63a2e"/>
  </g>
  <!-- Lock I: silver moon keyhole -->
  <g>
    <circle cx="1206" cy="392" r="15" fill="#c9d4e8" stroke="#7a8aa8" stroke-width="3"/>
    <circle cx="1206" cy="387" r="5" fill="#191126"/>
    <rect x="1202.5" y="387" width="7" height="13" fill="#191126"/>
    <circle id="lockKeyLight" cx="1243" cy="372" r="6" fill="#a63a2e"/>
  </g>
  <!-- iron bolt + crank socket -->
  <g>
    <rect id="boltBar" x="1186" y="428" width="76" height="15" rx="6" fill="#4a505e" stroke="#8d97a8" stroke-width="2"/>
    <circle cx="1224" cy="492" r="17" fill="#2c313c" stroke="#8d97a8" stroke-width="3"/>
    <rect x="1217" y="485" width="14" height="14" fill="#14181f"/>
    <circle id="lockBoltLight" cx="1243" cy="466" r="6" fill="#a63a2e"/>
  </g>
  <text x="1224" y="108" text-anchor="middle" font-size="13" letter-spacing="1" fill="#ffd97a">3 LOCKS</text>
  <g id="doorOpenGlow" style="display:none">
    <rect x="1182" y="128" width="84" height="428" fill="#ffe9b8" opacity="0.85"/>
    <text x="1224" y="350" text-anchor="middle" font-size="30">🌅</text>
  </g>
</g>

<!-- rug, floor safe beneath it, sleeping cat, chess table -->
<g>
  <g id="safeGroup" style="display:none">
    <rect x="560" y="596" width="160" height="84" rx="10" fill="#2c313c" stroke="#8d97a8" stroke-width="3"/>
    <circle cx="640" cy="638" r="27" fill="none" stroke="url(#brass)" stroke-width="5"/>
    <circle cx="640" cy="638" r="6" fill="url(#brass)"/>
    <text x="640" y="614" text-anchor="middle" font-size="13" fill="#c9d4e8">FLOOR SAFE</text>
  </g>
  <g id="rugGroup">
    <ellipse cx="640" cy="640" rx="252" ry="58" fill="#5d2438"/>
    <ellipse cx="640" cy="640" rx="228" ry="48" fill="none" stroke="#d9a441" stroke-width="3"/>
    <ellipse cx="640" cy="640" rx="176" ry="35" fill="none" stroke="#8a5aa6" stroke-width="2.4"/>
    ${Array.from({ length: 13 }, (_, i) => {
      const a = i / 13 * Math.PI * 2;
      return `<text x="${(640 + Math.cos(a) * 202).toFixed(0)}" y="${(646 + Math.sin(a) * 42).toFixed(0)}" text-anchor="middle" font-size="15" fill="#ffd97a">✦</text>`;
    }).join('')}
    <circle cx="640" cy="640" r="17" fill="none" stroke="#ffd97a" stroke-width="2.4"/>
    <text x="640" y="647" text-anchor="middle" font-size="17" fill="#ffd97a">☾</text>
  </g>
  <g id="catGroup" class="breathe">
    <ellipse cx="452" cy="652" rx="46" ry="19" fill="#3a3f4a"/>
    <circle cx="414" cy="642" r="16" fill="#454b58"/>
    <polygon points="402,632 406,618 414,630" fill="#454b58"/>
    <polygon points="418,630 426,618 428,632" fill="#454b58"/>
    <path d="M414 642 q4 3 8 0 M428 642 q4 3 8 0" stroke="#191d26" stroke-width="2" fill="none"/>
    <path d="M494 650 q34 4 30 -18" stroke="#3a3f4a" stroke-width="9" fill="none" stroke-linecap="round"/>
    <text x="452" y="616" font-size="15" fill="#c9b995" opacity="0.8">z z</text>
  </g>
  <g>
    <rect x="806" y="606" width="92" height="12" rx="4" fill="url(#wood)"/>
    <rect x="820" y="618" width="10" height="44" fill="#2e1c0a"/><rect x="874" y="618" width="10" height="44" fill="#2e1c0a"/>
    ${Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) =>
      `<rect x="${812 + c * 20}" y="${578 + r * 7}" width="20" height="7" fill="${(r + c) % 2 ? '#2c1c10' : '#e8dcc0'}" opacity="0.92"/>`).join('')).join('')}
    <text x="832" y="600" font-size="19" fill="#f3e9d2">♞</text>
    <text x="862" y="592" font-size="17" fill="#191126">♜</text>
  </g>
</g>

<!-- hidden brass stars, twinkling in plain sight -->
<g id="brassStars" font-size="19" fill="#ffd97a"></g>

<!-- vignette + lamplight -->
<ellipse cx="640" cy="360" rx="760" ry="430" fill="none" stroke="#000" stroke-width="130" opacity="0.28"/>
<circle cx="486" cy="402" r="190" fill="url(#lampGlow)" opacity="0.5"/>
<circle cx="902" cy="356" r="170" fill="url(#lampGlow)" opacity="0.45"/>
</svg>`;
}

// Positions of the eight collectible stars inside the SVG (viewBox coords),
// matching the percentage hotspots in data.js.
export const STAR_POSITIONS = {
  star1: [211, 173], star2: [365, 324], star3: [646, 94], star4: [813, 274],
  star5: [915, 446], star6: [1082, 158], star7: [1184, 504], star8: [531, 590],
};



