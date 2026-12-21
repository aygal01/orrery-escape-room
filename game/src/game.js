// The Orrery Room — game logic. One room, one frame, twenty-five-plus
// puzzles, clues, items and locks chained so every answer is furniture:
// coat → matches → candle → atlas → books → screwdriver → vent → gear →
// orrery → brass key → cabinet → oil/cloth/fuse → telescope, clock, safe,
// ultraviolet writing, prism rainbow → keypad, moon dial, bolt, Moon Key.

import { ITEMS, CLUES, OBJECTIVES, HINTS, STARS, ACHIEVEMENTS } from './data.js';
import { roomSvg, STAR_POSITIONS } from './art.js';
import {
  initPanels, closePanel, panelOpen, examinePanel, booksPanel, orreryPanel,
  clockPanel, safePanel, moonDialPanel, keypadPanel, telescopePanel,
  journalPanel, objectivesPanel,
} from './panels.js';
import { sfx, setSoundEnabled, soundEnabled, startAmbient, stopAmbient } from './audio.js';

const $ = (id) => document.getElementById(id);

function freshState() {
  return {
    started: false, won: false, score: 0, hintsUsed: 0,
    inventory: [], selected: null, clues: [], starsFound: [],
    flags: {}, orreryNotches: null, clockTime: null,
    gearInstalled: false, orrerySolved: false, clockSolved: false,
    startAt: null, elapsedBeforePause: 0,
  };
}
let state = freshState();
let toastTimer = null;

// ---------- narration, score, HUD ----------
function say(text, icon = '🕯') {
  $('message-text').textContent = text;
  $('message-icon').textContent = icon;
}
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
function addScore(points, why) {
  state.score = Math.max(0, state.score + points);
  if (why) toast(`${points >= 0 ? '+' : ''}${points} · ${why}`);
  renderHud();
}
function locksOpened() {
  return ['keypadOpen', 'dialOpen', 'boltOpen', 'keyOpen'].filter((f) => state.flags[f]).length;
}
function renderHud() {
  $('score').textContent = state.score;
  $('stars').textContent = `${state.starsFound.length}/8`;
  $('locks').textContent = `${locksOpened()}/4`;
}
function elapsedSeconds() {
  if (!state.startAt) return state.elapsedBeforePause;
  return state.elapsedBeforePause + (Date.now() - state.startAt) / 1000;
}
function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
setInterval(() => { if (state.started && !state.won) $('timer').textContent = fmtTime(elapsedSeconds()); }, 250);

// ---------- inventory & clues ----------
function give(itemId, message) {
  if (!state.inventory.includes(itemId)) {
    state.inventory.push(itemId);
    addScore(25, `Found: ${ITEMS[itemId].name}`);
    sfx.pickup();
  }
  if (message) say(message, ITEMS[itemId].icon);
  renderInventory();
}
function take(itemId) {
  state.inventory = state.inventory.filter((i) => i !== itemId);
  if (state.selected === itemId) state.selected = null;
  renderInventory();
}
function learn(clueId) {
  if (!state.clues.includes(clueId)) {
    state.clues.push(clueId);
    toast(`✎ Journal: ${CLUES[clueId].title}`);
    sfx.page();
  }
}
function renderInventory() {
  const wrap = $('inventory');
  wrap.innerHTML = state.inventory.length ? '' :
    '<span class="inv-empty">Empty pockets. The room is full of answers — click around.</span>';
  state.inventory.forEach((id, i) => {
    const item = ITEMS[id];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'inv-item' + (state.selected === id ? ' selected' : '');
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', state.selected === id ? 'true' : 'false');
    btn.title = `${item.name} (key ${i + 1})`;
    btn.innerHTML = `<span class="icon">${item.icon}</span><span class="name">${item.name}</span>`;
    btn.addEventListener('click', () => selectItem(id));
    wrap.appendChild(btn);
  });
  $('selected-label').textContent = state.selected
    ? `— ${ITEMS[state.selected].name} selected: click where to use it (click again to examine)`
    : '— click an item, then click where to use it';
}
function selectItem(id) {
  if (state.selected === id) {
    examinePanel(`${ITEMS[id].icon} ${ITEMS[id].name}`, `<p>${ITEMS[id].use}</p>`);
    return;
  }
  state.selected = id;
  sfx.click();
  say(`${ITEMS[id].icon} ${ITEMS[id].name} in hand. ${ITEMS[id].use}`, ITEMS[id].icon);
  renderInventory();
}
function flag(name) { state.flags[name] = true; }
function solve(points, why) { addScore(points, why); sfx.solve(); }

// Show/hide a piece of the room artwork.
function show(id, on = true) {
  const el = document.getElementById(id);
  if (el) el.style.display = on ? '' : 'none';
}
function lockLight(id, open) {
  const el = document.getElementById(id);
  if (el) el.setAttribute('fill', open ? '#57c7b8' : '#a63a2e');
}

// ---------- the room's clickable furniture ----------
const has = (id) => state.inventory.includes(id);
const using = (id) => state.selected === id;

function checkWin() {
  if (locksOpened() === 4 && !state.won) win();
}
function openLock(flagName, lightId, message) {
  if (!state.flags[flagName]) {
    flag(flagName);
    lockLight(lightId, true);
    solve(150, message);
    say(message, '🔓');
    renderHud();
  }
  checkWin();
}

const ACTIONS = {
  coat() {
    if (!state.flags.hasMatchbox) {
      flag('hasMatchbox');
      give('matchbox', 'In the coat pocket: a tin of long matches. Voss dresses for emergencies.');
    } else say('The coat pockets hold only lint and a button shaped like a tiny moon.', '🧥');
  },
  bookshelf() {
    booksPanel(() => {
      flag('booksSolved');
      show('secretCompartment'); show('confessionBooks', false);
      learn('page1');
      solve(100, 'Secret compartment');
      give('screwdriver', 'Behind the four books: a brass screwdriver and a journal page about a rattling vent.');
    }, state.flags.booksSolved);
  },
  fern() {
    if (state.flags.fernDug) return say('The fern looks reproachful. Its secret is already yours.', '🌿');
    if (has('trowel')) {
      flag('fernDug');
      give('brassCoin', 'Digging gently in the fern’s soil, the trowel clinks on a heavy brass coin stamped with a comet.');
    } else say('A lush fern in a clay pot. The soil looks recently disturbed — you would need a tool to dig.', '🌿');
  },
  umbrella() {
    if (!state.flags.hasTrowel) {
      flag('hasTrowel');
      give('trowel', 'Among the umbrellas stands a gardener’s trowel. Indoor gardening, or hiding places?');
    } else say('Two umbrellas, one walking stick, no more secrets.', '☂️');
  },
  clock() {
    clockPanel(state, () => {
      state.clockSolved = true; flag('clockSolved');
      solve(100, 'Tea time: 11:47');
      give('crank', 'Inside the clock’s base: a square-shafted crank handle, heavy as a promise.');
    });
  },
  fireplace() {
    if (!state.flags.fireLit) {
      if (has('matchbox')) {
        flag('fireLit'); show('fireGroup'); sfx.fire();
        learn('digit3');
        solve(60, 'Fire lit — mantel carving revealed');
        say('The fire catches. In its light the mantel carving reads clearly: “III = IX”. Digit III is 9.', '🔥');
      } else say('A cold fireplace, laid and ready. It wants a match. The mantel carving is too soot-dark to read.', '🪵');
    } else if (!state.flags.ashSifted) {
      flag('ashSifted');
      give('ironToken', 'Sifting the warm ash with the poker: an iron token stamped with an owl and a crescent.');
    } else say('The fire crackles contentedly. The room feels almost kind.', '🔥');
  },
  owl() {
    learn('owlClue');
    if (state.flags.owlFed) return say('The brass owl’s eyes glow amber. It looks smug, and slightly richer.', '🦉');
    if (has('ironToken') && has('brassCoin')) {
      flag('owlFed'); take('ironToken'); take('brassCoin');
      document.getElementById('owlEyeL').setAttribute('fill', '#ffd97a');
      document.getElementById('owlEyeR').setAttribute('fill', '#ffd97a');
      sfx.owl(); setTimeout(() => sfx.coin(), 700);
      solve(80, 'Fed the brass owl');
      give('amethyst', 'Iron and brass slide into the owl. It hoots twice, and its beak opens on a violet amethyst.');
    } else {
      examinePanel('🦉 The Brass Owl', `<p>A clockwork owl with coin slots in its breast. Its plaque reads:</p>
        <div class="panel-note">“Feed me iron and brass, and I shall pay in violet.”</div>
        <p class="lede">You need an iron token and a brass coin. Ash and soil keep such things.</p>`);
    }
  },
  musicBox() {
    sfx.musicBox();
    if (!state.flags.musicPlayed) { flag('musicPlayed'); addScore(30, 'Music box waltz'); }
    say('The music box plays a clockwork waltz. For thirteen notes, the locked room is a ballroom.', '🎵');
  },
  vent() {
    if (state.flags.hasGear) return say('The open vent breathes cool air. Nothing else hides there.', '🌀');
    if (has('screwdriver')) {
      flag('hasGear'); show('ventCover', false); show('ventOpen'); sfx.creak();
      solve(80, 'Vent opened');
      give('smallGear', 'Four screws, one grille, and behind it: a small brass gear with nine teeth.');
    } else say('A vent grille, screwed shut. Something small and metallic rattles behind it when the house sighs.', '🌀');
  },
  candle() {
    if (state.flags.candleLit) return say('The candle burns steady and tall. Wax maps a tiny coastline on the desk.', '🕯');
    if (has('matchbox')) {
      flag('candleLit'); show('candleFlame'); show('candleGlow'); sfx.match();
      solve(50, 'Candle lit');
      say('Match, wick, flame. The desk blooms into lamplight — the faded atlas beside it can be read now.', '🕯');
    } else say('An unlit candle in a brass holder. You need matches.', '🕯');
  },
  atlas() {
    if (state.flags.candleLit) {
      learn('atlas');
      examinePanel('📖 The Faded Atlas', `<p>By candlelight, iron-gall ink rises from the page:</p>
        <div class="panel-note">“Ember, Verdant, Azure, Violet — pull, and the shelf confesses.”</div>
        <p class="lede">Four colours. Four books on the shelf stand proud of the rest.</p>`);
    } else say('A star atlas, its ink faded to ghosts. In better light it might confess something.', '📖');
  },
  desk() {
    if (!state.flags.drawerSearched) {
      flag('drawerSearched');
      document.getElementById('deskDrawer').setAttribute('fill', '#54381a');
      learn('note');
      give('tornNote');
      give('pencil', 'The desk drawer holds a torn note — “Tea at eleven forty-seven, as always” — and a carpenter’s pencil.');
    } else {
      examinePanel('🗄 The Desk', `<p>Blotters, nibs, a cold cup of tea, and an astrolabe that turns if you breathe on it.
        ${state.flags.candleLit ? 'The atlas glows in the candlelight.' : 'The atlas is too faded to read in this gloom.'}</p>`);
    }
  },
  letters() {
    learn('letters');
    examinePanel('✉️ Voss’s Letters', `<div class="panel-note">“My dear sister — the room is a lock with a library inside it.
      Every answer is furniture. If I am late for tea, set the clock and forgive me. — E.V.”</div>
      <p class="lede">Three more letters are shopping lists for telescope parts. Even geniuses buy screws.</p>`);
  },
  window() {
    if (using('prism') || (has('prism') && !state.flags.prismDone)) return ACTIONS.prismSill();
    examinePanel('🌕 The Dome Window', `<p>The moon rides over a sea of roofs. Its light falls in a clean beam
      across the windowsill, where a little brass stand waits — sized, perhaps, for a crystal.</p>
      <p class="lede">The glass is thick, the latch is painted shut, and dawn is a rumour. The door is the way out.</p>`);
  },
  prismSill() {
    if (state.flags.prismDone) return say('The prism still splits moonlight into a small, patient rainbow.', '🌈');
    if (!has('prism')) return say('A brass stand on the sill, empty. It is shaped to hold something triangular.', '🔷');
    flag('prismDone'); show('prismOnSill'); show('prismBeam');
    learn('dialClue');
    solve(100, 'Moonlight, split');
    say('The prism catches the moonbeam and throws a rainbow on the wall — with three moons painted in it: Crescent, Gibbous, Full.', '🌈');
  },
  globe() {
    if (!state.flags.globeSearched) {
      flag('globeSearched'); learn('digit4');
      solve(60, 'Globe drawer');
      say('The globe spins, slows, and its equator drawer pops open. A label inside reads: “IV = 1, and mind the fern.”', '🌍');
    } else say('Oceans, continents, and one drawer that has already told its secret.', '🌍');
  },
  painting() {
    const uv = state.flags.uvOn;
    if (uv) learn('digit2');
    examinePanel('🖼 The Painting', `<p>A comet over a night sea, a little ship sailing toward it.
      ${uv ? 'Above the frame, ultraviolet writing glows violet: <b>“II = 3”</b>.' : 'The gilt frame is heavy, and the painting hangs a fraction crooked.'}</p>`,
      state.flags.paintingSearched ? [] : [{
        label: 'Look behind the painting',
        run: () => {
          flag('paintingSearched'); learn('painting');
          addScore(50, 'Behind the painting');
          closePanel();
          say('Behind the painting: a niche, an empty velvet pouch, and pencilled plaster — “You looked. Good. That was the test.”', '🖼');
        },
      }]);
  },
};

Object.assign(ACTIONS, {
  orrery() {
    orreryPanel(state, {
      onInstallGear: () => {
        state.gearInstalled = true; take('smallGear'); sfx.creak();
        say('The gear seats with a click. The planets remember how to move.', '⚙️');
      },
      onSolved: () => {
        state.orrerySolved = true; flag('orrerySolved');
        solve(120, 'Planets aligned');
        give('brassKey');
        give('starChart', 'The pedestal drawer holds a brass key and Voss’s hand-drawn star chart: planet notches, and three circled symbols — Moon, Comet, Saturn.');
        learn('chart');
      },
    });
  },
  telescope() {
    if (state.flags.telescopeDone) { telescopePanel(); return; }
    if (using('oilCan') || (has('oilCan') && !state.flags.telescopeOiled)) {
      flag('telescopeOiled'); sfx.click();
      say('Clock oil on the mount. The telescope swings smooth as a dancer.', '🛢️');
      if (state.flags.telescopeCleaned) return ACTIONS.telescope();
      return;
    }
    if (using('lensCloth') || (has('lensCloth') && !state.flags.telescopeCleaned)) {
      flag('telescopeCleaned'); sfx.page();
      say('The chamois lifts years of dust. The lens turns to deep water.', '🧣');
      if (state.flags.telescopeOiled) return ACTIONS.telescope();
      return;
    }
    if (state.flags.telescopeOiled && state.flags.telescopeCleaned) {
      flag('telescopeDone'); learn('digit1');
      solve(100, 'Seven bright stars');
      telescopePanel();
      say('Seven bright stars in the little crown. Keypad digit I is 7.', '🔭');
      return;
    }
    const missing = [
      state.flags.telescopeOiled ? null : 'its mount is rusted stiff (oil?)',
      state.flags.telescopeCleaned ? null : 'its lens is filmed with dust (a cloth?)',
    ].filter(Boolean).join(' and ');
    say(`A beautiful brass telescope, aimed at the dome window — but ${missing}.`, '🔭');
  },
  cabinet() {
    if (state.flags.cabinetOpen) return say('The open cabinet smells of cedar and clock oil. Its treasures are yours already.', '🗄');
    if (has('brassKey')) {
      flag('cabinetOpen'); show('cabinetDoor', false); show('cabinetOpen'); sfx.unlock();
      solve(80, 'Cabinet unlocked');
      give('oilCan'); give('lensCloth');
      give('fuse', 'Inside the cabinet: a can of clock oil, a lens cloth, and a fat ceramic fuse.');
    } else say('A locked cabinet with a star-shaped keyhole. The key is somewhere in this room.', '🔒');
  },
  powerPanel() {
    if (state.flags.uvOn) return say('The panel hums. Somewhere above the painting, ultraviolet light is doing its quiet work.', '💡');
    if (has('fuse')) {
      flag('uvOn'); take('fuse');
      document.getElementById('panelLight').setAttribute('fill', '#57c7b8');
      document.getElementById('uvLamp').setAttribute('fill', '#7a3aa6');
      show('uvText'); learn('digit2');
      solve(100, 'Power restored — UV writing revealed');
      say('The fuse seats, the panel light turns teal, and above the painting violet writing blooms: “II = 3”.', '💡');
    } else say('An electrical panel with an empty fuse socket. A violet lamp above the painting is dark.', '🔌');
  },
  rug() {
    if (!state.flags.rugMoved) {
      flag('rugMoved'); sfx.creak();
      document.getElementById('rugGroup').setAttribute('transform', 'translate(-305 20) rotate(-5 640 640)');
      show('safeGroup');
      solve(50, 'Floor safe found');
      say('The rug rolls back over a steel floor safe with three symbol dials. Of course there is a floor safe.', '🔐');
      return;
    }
    safePanel(() => {
      flag('safeOpen');
      solve(120, 'Floor safe opened');
      give('moonKey');
      give('prism', 'Inside the safe, on velvet: a silver Moon Key and a crystal prism that splits the lamplight.');
    }, state.flags.safeOpen);
  },
  cat() {
    sfx.purr();
    if (!state.flags.catPetted) { flag('catPetted'); addScore(25, 'Cat petted'); }
    say('The cat opens one eye, decides you are furniture, and purrs like a small engine. Morale restored.', '🐈');
  },
  chess() {
    if (!state.flags.chessMoved) {
      flag('chessMoved'); addScore(30, 'Knight to f7');
      say('You move the knight. Somewhere in the walls, Voss is either furious or delighted. Check in two.', '♞');
    } else say('The chess position waits, mid-argument. The knight looks pleased with itself.', '♟');
  },
  keypad() {
    keypadPanel(() => openLock('keypadOpen', 'lockKeypadLight', 'Lock II open — keypad'), state.flags.keypadOpen);
  },
  moonDial() {
    moonDialPanel(() => openLock('dialOpen', 'lockDialLight', 'Lock III open — moon dial'), state.flags.dialOpen);
  },
  keyhole() {
    if (state.flags.keyOpen) return say('Lock I stands open. The Moon Key rests in it, crescent up.', '🌙');
    if (has('moonKey')) {
      sfx.key();
      openLock('keyOpen', 'lockKeyLight', 'Lock I open — Moon Key turned');
    } else say('Lock I: a silver keyhole shaped for a crescent-bowed key. You do not have it — yet.', '🔑');
  },
  bolt() {
    if (state.flags.boltOpen) return say('The iron bolt is cranked fully back. Only the three locks ever mattered, really.', '⛓');
    if (has('crank')) {
      document.getElementById('boltBar').setAttribute('transform', 'translate(-34 0)');
      sfx.bolt();
      openLock('boltOpen', 'lockBoltLight', 'Iron bolt cranked back');
    } else say('An iron bolt with a square crank socket. Brute force says no; a crank handle would say yes.', '⛓');
  },
  door() {
    const row = (done, label) => `<li>${done ? '🔓' : '🔒'} ${label}</li>`;
    examinePanel('🚪 The Triple-Locked Door', `
      <p>Voss’s door: oak, iron, and three locks with opinions. ${locksOpened()} of 4 mechanisms are open.</p>
      <ul class="objective-list">
        ${row(state.flags.keyOpen, 'Lock I — the silver Moon Key')}
        ${row(state.flags.keypadOpen, 'Lock II — the four-digit keypad')}
        ${row(state.flags.dialOpen, 'Lock III — the moon-phase dial')}
        ${row(state.flags.boltOpen, 'The iron bolt and its crank')}
      </ul>`,
      [
        { label: '⌨️ Keypad', run: () => ACTIONS.keypad() },
        { label: '🌙 Moon dial', run: () => ACTIONS.moonDial() },
        { label: '🌙 Moon Key', run: () => { closePanel(); ACTIONS.keyhole(); } },
        { label: '⛓ Crank the bolt', run: () => { closePanel(); ACTIONS.bolt(); } },
      ]);
  },
});

// Hotspot geometry, in percent of the stage, with the label a hover shows.
const HOTSPOTS = [
  ['bookshelf', 2, 13, 16, 62, '📚 Bookshelf'],
  ['coat', 16.5, 20, 7.5, 25, '🧥 Coat'],
  ['fern', 12, 58, 9.5, 17, '🌿 Fern'],
  ['clock', 24, 7, 9, 69, '🕰 Grandfather clock'],
  ['fireplace', 33.5, 48, 14, 27, '🔥 Fireplace'],
  ['musicBox', 34, 42.5, 5, 6, '🎵 Music box'],
  ['owl', 42.5, 36, 6, 12, '🦉 Brass owl'],
  ['window', 39.5, 8, 22, 37, '🌕 Dome window'],
  ['vent', 48.5, 39, 7, 9.5, '🌀 Vent'],
  ['candle', 36, 50, 4.5, 15, '🕯 Candle'],
  ['atlas', 39, 55, 9, 9, '📖 Star atlas'],
  ['letters', 49, 57, 6, 8, '✉️ Letters'],
  ['desk', 35, 63, 22, 14, '🗄 Desk drawer'],
  ['globe', 55.5, 49, 9, 27, '🌍 Globe'],
  ['painting', 61, 14, 14, 23, '🖼 Painting'],
  ['orrery', 63, 45, 17, 34, '🪐 Orrery'],
  ['telescope', 76.5, 42, 15, 37, '🔭 Telescope'],
  ['cabinet', 79, 64, 8.5, 14, '🗄 Cabinet'],
  ['powerPanel', 86, 41, 4.5, 13, '🔌 Power panel'],
  ['umbrella', 86, 61, 5, 18, '☂️ Umbrella stand'],
  ['door', 91.5, 15, 8.5, 64, '🚪 Triple-locked door'],
  ['keypad', 93, 22, 4.5, 11, '⌨️ Lock II · Keypad'],
  ['moonDial', 93, 35.5, 4.5, 9, '🌙 Lock III · Moon dial'],
  ['keyhole', 92.5, 51, 3.5, 6, '🌙 Lock I · Moon Key'],
  ['bolt', 92.5, 58, 4.5, 13, '⛓ Iron bolt'],
  ['rug', 39, 84, 42, 12, '🧶 Rug'],
  ['cat', 29, 84, 10, 10, '🐈 Sleeping cat'],
  ['chess', 62, 79, 8.5, 11, '♞ Chess table'],
  ['prismSill', 46, 40, 7, 6, '🔷 Windowsill stand'],
];

// ---------- building the stage ----------
function buildStage() {
  $('scene').innerHTML = roomSvg();
  const starsLayer = document.getElementById('brassStars');
  STARS.forEach((star) => {
    const [cx, cy] = STAR_POSITIONS[star.id];
    const text = document.createElementNS(starsLayer.namespaceURI, 'text');
    text.setAttribute('x', cx); text.setAttribute('y', cy);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('id', `svg-${star.id}`);
    text.textContent = '✧';
    starsLayer.appendChild(text);
  });
  const wrap = $('hotspots');
  wrap.innerHTML = '';
  HOTSPOTS.forEach(([id, x, y, w, h, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot';
    btn.dataset.action = id;
    btn.setAttribute('aria-label', label.replace(/^\S+\s/, ''));
    btn.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
    btn.innerHTML = `<span class="tag">${label}</span>`;
    btn.addEventListener('click', () => {
      if (!state.started || state.won) return;
      ACTIONS[id]();
    });
    wrap.appendChild(btn);
  });
  STARS.forEach((star) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot';
    btn.dataset.star = star.id;
    btn.setAttribute('aria-label', `Brass star ${star.where}`);
    btn.style.cssText = `left:${star.x - 1.6}%;top:${star.y - 2.4}%;width:3.2%;height:4.8%`;
    btn.innerHTML = '<span class="tag">✧ Brass star</span>';
    btn.addEventListener('click', () => {
      if (!state.started || state.won || state.starsFound.includes(star.id)) return;
      state.starsFound.push(star.id);
      btn.classList.add('done');
      document.getElementById(`svg-${star.id}`).textContent = '★';
      sfx.star();
      addScore(40, `Brass star ${state.starsFound.length}/8`);
      say(`A brass star, hidden ${star.where}. ${state.starsFound.length} of 8 found.`, '✧');
      renderHud();
    });
    wrap.appendChild(btn);
  });
}

// ---------- win, start, restart ----------
function win() {
  state.won = true;
  const seconds = elapsedSeconds();
  const timeBonus = Math.max(0, 900 - Math.floor(seconds));
  state.score += timeBonus;
  show('doorOpenGlow');
  sfx.fanfare();
  stopAmbient();
  const earned = ACHIEVEMENTS.filter((a) => ({
    swift: seconds < 600,
    nohint: state.hintsUsed === 0,
    stars: state.starsFound.length === 8,
    owl: state.flags.owlFed,
    cat: state.flags.catPetted,
    music: state.flags.musicPlayed,
    treasure: has('amethyst'),
    scholar: state.clues.length >= 12,
  }[a.id]));
  $('win-stats').innerHTML = [
    [fmtTime(seconds), 'Escape time'],
    [state.score, 'Final score'],
    [`+${timeBonus}`, 'Time bonus'],
    [`${state.starsFound.length}/8`, 'Brass stars'],
    [`${state.clues.length}/12`, 'Clues found'],
    [state.hintsUsed, 'Hints used'],
  ].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('');
  $('win-achievements').innerHTML = earned.length
    ? earned.map((a) => `<span>${a.label}</span>`).join('')
    : '<span>🌅 Out before dawn — that is achievement enough</span>';
  try {
    const best = Number(localStorage.getItem('orrery-room-best') || 0);
    if (!best || seconds < best) localStorage.setItem('orrery-room-best', String(Math.floor(seconds)));
  } catch { /* private mode: no best time, no harm */ }
  renderHud();
  setTimeout(() => $('win-screen').classList.remove('hidden'), 900);
  say('Key, keypad, moon dial, bolt — the door swings wide on a cold, gold dawn. You are out!', '🌅');
}

function startGame() {
  state.started = true;
  state.startAt = Date.now();
  $('title-screen').classList.add('hidden');
  startAmbient();
  sfx.creak();
  say('The door clicks shut behind you. Three locks, one room, and everything you need hiding in plain sight. Start searching.', '🚪');
}
function restart() {
  const keepSound = soundEnabled();
  state = freshState();
  buildStage();
  renderInventory();
  renderHud();
  $('timer').textContent = '00:00';
  $('win-screen').classList.add('hidden');
  closePanel();
  setSoundEnabled(keepSound);
  startGame();
  toast('↺ A fresh lock-in. The room resets its secrets.');
}

// ---------- hints, buttons, keyboard ----------
function hint() {
  if (!state.started || state.won) return;
  const i = OBJECTIVES.findIndex((o) => !state.flags[o.flag]);
  if (i === -1) { say('Every mechanism is open. Walk out through the door!', '🌅'); return; }
  state.hintsUsed += 1;
  addScore(-50, 'Hint');
  sfx.click();
  examinePanel('? Hint', `<p><b>Objective:</b> ${OBJECTIVES[i].text}</p>
    <div class="panel-note">${HINTS[i]}</div>
    <p class="lede">Hints cost 50 points. Pride is priceless; dawn is not.</p>`);
}

function init() {
  initPanels();
  buildStage();
  renderInventory();
  renderHud();
  try {
    const best = Number(localStorage.getItem('orrery-room-best') || 0);
    if (best) $('best-time').textContent = `Your fastest escape so far: ${fmtTime(best)}`;
  } catch { /* no storage, no best time */ }

  $('btn-start').addEventListener('click', startGame);
  $('btn-again').addEventListener('click', restart);
  $('btn-restart').addEventListener('click', () => { if (state.started) restart(); });
  $('btn-hint').addEventListener('click', hint);
  $('btn-journal').addEventListener('click', () => { sfx.page(); journalPanel(state.clues); });
  $('btn-objective').addEventListener('click', () => { sfx.click(); objectivesPanel(state); });
  $('btn-sound').addEventListener('click', (e) => {
    const on = setSoundEnabled(!soundEnabled());
    e.currentTarget.textContent = on ? '♪ Sound' : '♪ Muted';
    e.currentTarget.setAttribute('aria-pressed', String(on));
    if (on && state.started && !state.won) startAmbient();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panelOpen()) { closePanel(); return; }
    if (!state.started || state.won) {
      if ((e.key === 'Enter' || e.key === ' ') && !state.started) startGame();
      return;
    }
    const key = e.key.toLowerCase();
    if (key === 'j') { sfx.page(); journalPanel(state.clues); }
    else if (key === 'h') hint();
    else if (key === 'o') objectivesPanel(state);
    else if (/^[1-9]$/.test(key)) {
      const id = state.inventory[Number(key) - 1];
      if (id) selectItem(id);
    }
  });

  applyShotPreset();
}

// Screenshot presets (?shot=…), the same convention as the kit starter:
// real renders of the game's own code in a mid-escape state, for screenshots/.
function applyShotPreset() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  state.started = true;
  state.startAt = Date.now() - 372000;
  $('title-screen').classList.add('hidden');
  const midGame = () => {
    ['matchbox', 'tornNote', 'pencil', 'screwdriver', 'brassKey', 'oilCan', 'lensCloth', 'crank', 'moonKey', 'prism']
      .forEach((id) => { if (!has(id)) state.inventory.push(id); });
    Object.assign(state.flags, {
      hasMatchbox: true, candleLit: true, booksSolved: true, hasGear: true,
      orrerySolved: true, cabinetOpen: true, clockSolved: true, fireLit: true,
      rugMoved: true, safeOpen: true, uvOn: true, prismDone: true, drawerSearched: true,
    });
    state.gearInstalled = true; state.orrerySolved = true; state.clockSolved = true;
    state.clues = ['note', 'atlas', 'page1', 'chart', 'digit1', 'digit2', 'digit3'];
    state.starsFound = ['star1', 'star3', 'star6'];
    state.score = 1240;
    show('candleFlame'); show('candleGlow'); show('fireGroup');
    show('secretCompartment'); show('confessionBooks', false);
    show('ventCover', false); show('ventOpen');
    show('cabinetDoor', false); show('cabinetOpen');
    show('uvText'); show('prismOnSill'); show('prismBeam'); show('safeGroup');
    document.getElementById('rugGroup').setAttribute('transform', 'translate(-305 20) rotate(-5 640 640)');
    document.getElementById('panelLight').setAttribute('fill', '#57c7b8');
    renderInventory(); renderHud();
    $('timer').textContent = '06:12';
    say('Moonlight splits through the prism. The keypad wants four digits; your journal holds three of them.', '🌈');
  };
  if (shot === 'play') midGame();
  else if (shot === 'keypad') { midGame(); ACTIONS.keypad(); }
  else if (shot === 'orrery') { midGame(); state.gearInstalled = true; ACTIONS.orrery(); }
  else if (shot === 'win') {
    midGame();
    Object.assign(state.flags, { keypadOpen: true, dialOpen: true, boltOpen: true, keyOpen: true, owlFed: true, catPetted: true, musicPlayed: true });
    state.inventory.push('amethyst');
    state.starsFound = STARS.map((s) => s.id);
    state.clues = Object.keys(CLUES);
    ['lockKeypadLight', 'lockDialLight', 'lockBoltLight', 'lockKeyLight'].forEach((id) => lockLight(id, true));
    win();
    $('win-screen').classList.remove('hidden');
  }
  // 'start' shot: the title screen over the untouched room.
  if (shot === 'start') {
    state.started = false; state.startAt = null;
    $('title-screen').classList.remove('hidden');
  }
}

init();
