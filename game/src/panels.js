// The Orrery Room — close-up puzzle panels. Clicking a lock, the bookshelf,
// the orrery, the clock or the safe opens one of these over the room. Each
// panel is a real little machine: a working keypad, three moon rings, four
// planet notches, clock hands you set, symbol dials you turn.

import { CLUES, OBJECTIVES } from './data.js';
import { sfx } from './audio.js';

const backdrop = () => document.getElementById('panel-backdrop');
const body = () => document.getElementById('panel-body');
const title = () => document.getElementById('panel-title');

export function openPanel(heading, html) {
  title().textContent = heading;
  body().innerHTML = html;
  backdrop().classList.remove('hidden');
  document.getElementById('panel-close').focus();
}
export function closePanel() {
  backdrop().classList.add('hidden');
  body().innerHTML = '';
}
export function panelOpen() {
  return !backdrop().classList.contains('hidden');
}
export function initPanels() {
  document.getElementById('panel-close').addEventListener('click', () => { sfx.click(); closePanel(); });
  backdrop().addEventListener('click', (e) => { if (e.target === backdrop()) closePanel(); });
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// A readable thing: note, letter, plaque, view description.
export function examinePanel(heading, html, actions = []) {
  openPanel(heading, html + (actions.length
    ? `<div class="panel-actions">${actions.map((a, i) =>
        `<button type="button" data-action="${i}" class="${a.ghost ? 'ghost' : ''}">${a.label}</button>`).join('')}</div>`
    : ''));
  actions.forEach((a, i) => {
    body().querySelector(`[data-action="${i}"]`).addEventListener('click', () => a.run());
  });
}

// ---- The confession books: pull Ember, Verdant, Azure, Violet ----
export function booksPanel(onSolved, alreadySolved) {
  const books = [
    { name: 'Ember', color: '#a63a2e', title: 'Ember — A History of Fire' },
    { name: 'Verdant', color: '#2e7a4c', title: 'Verdant — Gardens of the Moon' },
    { name: 'Azure', color: '#2e5aa6', title: 'Azure — Charts of the Deep Sky' },
    { name: 'Violet', color: '#7a3aa6', title: 'Violet — Poems for a Locked Room' },
    { name: 'Umber', color: '#704214', title: 'Umber — Soil, and Other Sorrows' },
    { name: 'Slate', color: '#3a4a5e', title: 'Slate — A Treatise on Roofs' },
  ];
  const order = ['Ember', 'Verdant', 'Azure', 'Violet'];
  let pulled = [];
  openPanel('📚 The Bookshelf', `
    <p class="lede">Six books stand a little proud of the shelf, their spines brighter than the rest.
    ${alreadySolved ? 'The secret compartment behind them stands open.' : 'The atlas spoke of four colours, pulled in order.'}</p>
    <div class="book-row">${books.map((b) =>
      `<button type="button" class="book" data-book="${b.name}" title="${b.title}"
        style="background:${b.color};height:${150 + (b.name.length % 3) * 14}px">${b.title}</button>`).join('')}
    </div>
    <div class="sequence-track" id="book-track">· · · ·</div>
    <p class="lede" id="book-feedback">Pull a book to begin.</p>`);
  body().querySelectorAll('.book').forEach((el) => {
    el.addEventListener('click', () => {
      const name = el.dataset.book;
      sfx.page();
      if (alreadySolved) return;
      if (name === order[pulled.length]) {
        pulled.push(name);
        el.classList.add('pulled');
        body().querySelector('#book-track').textContent =
          order.map((_, i) => (i < pulled.length ? '✦' : '·')).join(' ');
        body().querySelector('#book-feedback').textContent =
          pulled.length < 4 ? `The ${name} book tilts with a soft click…` : 'Behind the books, something heavy slides aside!';
        if (pulled.length === 4) setTimeout(() => { closePanel(); onSolved(); }, 650);
      } else {
        pulled = [];
        body().querySelectorAll('.book').forEach((b) => b.classList.remove('pulled'));
        body().querySelector('#book-track').textContent = '· · · ·';
        body().querySelector('#book-feedback').textContent =
          `The ${name} book resists, and the others settle back. Wrong order.`;
        sfx.error();
      }
    });
  });
}

// ---- The orrery: install the gear, align four planets to their notches ----
export function orreryPanel(state, { onInstallGear, onSolved }) {
  const planets = [
    { name: 'Mercury', icon: '☿', target: 2 },
    { name: 'Venus', icon: '♀', target: 0 },
    { name: 'Earth', icon: '⊕', target: 3 },
    { name: 'Mars', icon: '♂', target: 1 },
  ];
  state.orreryNotches ??= [0, 1, 0, 2];
  const render = () => {
    openPanel('🪐 The Orrery', `
      <p class="lede">${state.gearInstalled
        ? 'The little gear meshes perfectly. Turn each planet to the notch the star chart demands: Mercury 2 · Venus 0 · Earth 3 · Mars 1.'
        : 'A brass model of the inner solar system — but its drive gear is missing, and the planets hang limp.'}</p>
      <div class="dial-row">${planets.map((p, i) => `
        <div class="dial">
          <span class="face">${p.icon}</span>
          <span class="caption">${p.name}<br>notch <b>${state.orreryNotches[i]}</b> / 3</span>
          <button type="button" data-planet="${i}" ${state.gearInstalled ? '' : 'disabled'}>Turn ⟳</button>
        </div>`).join('')}
      </div>
      <p class="lede" id="orrery-feedback">${state.orrerySolved
        ? 'The planets stand aligned; the pedestal drawer is open.'
        : state.gearInstalled ? 'Each turn clicks through notches 0–3.' : 'It needs a small gear with nine teeth.'}</p>
      ${!state.gearInstalled && state.inventory.includes('smallGear')
        ? '<div class="panel-actions"><button type="button" id="install-gear">⚙️ Fit the small gear</button></div>' : ''}`);
    body().querySelectorAll('[data-planet]').forEach((el) => {
      el.addEventListener('click', () => {
        const i = Number(el.dataset.planet);
        state.orreryNotches[i] = (state.orreryNotches[i] + 1) % 4;
        sfx.key();
        if (!state.orrerySolved && planets.every((p, j) => state.orreryNotches[j] === p.target)) {
          body().querySelector('#orrery-feedback').textContent =
            'Mercury, Venus, Earth, Mars — the orrery whirs, and the pedestal drawer springs open!';
          sfx.solve();
          setTimeout(() => { closePanel(); onSolved(); }, 800);
        } else render();
      });
    });
    const install = body().querySelector('#install-gear');
    if (install) install.addEventListener('click', () => { onInstallGear(); render(); });
  };
  render();
}

// ---- The grandfather clock: set it to tea time, 11:47 ----
export function clockPanel(state, onSolved) {
  state.clockTime ??= { h: 4, m: 20 };
  const render = () => {
    const { h, m } = state.clockTime;
    const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    openPanel('🕰 The Grandfather Clock', `
      <p class="lede">Stopped, but not broken — its hands move freely, waiting for the hour
      someone in this house never missed. ${state.clockSolved ? 'Its little door stands open.' : ''}</p>
      <div class="clock-face">
        ${numerals.map((n, i) => {
          const a = i * Math.PI / 6 - Math.PI / 2;
          return `<span class="numeral" style="left:${50 + Math.cos(a) * 40}%;top:${50 + Math.sin(a) * 40}%">${n}</span>`;
        }).join('')}
        <div class="clock-hand hour" style="transform:rotate(${(h % 12) * 30 + m * 0.5}deg)"></div>
        <div class="clock-hand minute" style="transform:rotate(${m * 6}deg)"></div>
        <div class="clock-pin"></div>
      </div>
      <div class="clock-readout">${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}</div>
      <div class="clock-controls">
        <button type="button" data-step="h-1">Hour −</button>
        <button type="button" data-step="h1">Hour +</button>
        <button type="button" data-step="m-1">Minute −</button>
        <button type="button" data-step="m1">Minute +</button>
        <button type="button" data-step="m10">Minute +10</button>
      </div>
      <p class="lede" id="clock-feedback" style="text-align:center"></p>`);
    body().querySelectorAll('[data-step]').forEach((el) => {
      el.addEventListener('click', () => {
        const step = el.dataset.step;
        if (step === 'h1') state.clockTime.h = state.clockTime.h % 12 + 1;
        if (step === 'h-1') state.clockTime.h = (state.clockTime.h + 10) % 12 + 1;
        if (step.startsWith('m')) {
          const d = Number(step.slice(1));
          state.clockTime.m = (state.clockTime.m + d + 60) % 60;
        }
        sfx.key();
        if (!state.clockSolved && state.clockTime.h === 11 && state.clockTime.m === 47) {
          body().querySelector('#clock-feedback').textContent =
            'Eleven forty-seven. The clock chimes once, and a door in its base clicks open!';
          sfx.chime();
          setTimeout(() => { closePanel(); onSolved(); }, 900);
        } else render();
      });
    });
  };
  render();
}

// ---- A three-dial machine, reused by the floor safe and the moon lock ----
function threeDialPanel({ heading, lede, faces, captions, target, solvedText, onSolved, alreadySolved }) {
  const values = [0, 0, 0];
  const render = () => {
    openPanel(heading, `
      <p class="lede">${lede}</p>
      <div class="dial-row">${faces.map((_, i) => `
        <div class="dial">
          <span class="face">${faces[i][values[i]]}</span>
          <span class="caption">${captions[i]}<br><b>${captions[i].split(' ')[0]}: ${faceName(faces[i][values[i]])}</b></span>
          <button type="button" data-dial="${i}" data-dir="-1" aria-label="Turn dial ${i + 1} back">◀</button>
          <button type="button" data-dial="${i}" data-dir="1" aria-label="Turn dial ${i + 1} forward">▶</button>
        </div>`).join('')}
      </div>
      <p class="lede" id="dial-feedback" style="text-align:center">${alreadySolved ? solvedText : ''}</p>`);
    body().querySelectorAll('[data-dial]').forEach((el) => {
      el.addEventListener('click', () => {
        const i = Number(el.dataset.dial), dir = Number(el.dataset.dir);
        values[i] = (values[i] + dir + faces[i].length) % faces[i].length;
        sfx.key();
        if (!alreadySolved && values.every((v, j) => v === target[j])) {
          body().querySelector('#dial-feedback').textContent = solvedText;
          sfx.unlock();
          setTimeout(() => { closePanel(); onSolved(); }, 750);
        } else render();
      });
    });
  };
  render();
}
function faceName(face) {
  return { '☾': 'Moon', '☄': 'Comet', '♄': 'Saturn', '☀': 'Sun', '★': 'Star',
           '🌑': 'New', '🌙': 'Crescent', '🌓': 'Half', '🌔': 'Gibbous', '🌕': 'Full' }[face] || face;
}

// Floor safe: Moon, Comet, Saturn (indices into the symbol ring).
export function safePanel(onSolved, alreadySolved) {
  const ring = ['☀', '☾', '★', '☄', '♄'];
  threeDialPanel({
    heading: '🔐 The Floor Safe',
    lede: 'Three symbol dials under the rug. The star chart circled three symbols in red ink…',
    faces: [ring, ring, ring],
    captions: ['First symbol', 'Second symbol', 'Third symbol'],
    target: [1, 3, 4], // Moon, Comet, Saturn
    solvedText: 'Moon, Comet, Saturn — the safe sighs open!',
    onSolved, alreadySolved,
  });
}

// Lock III: Crescent, Gibbous, Full.
export function moonDialPanel(onSolved, alreadySolved) {
  const phases = ['🌑', '🌙', '🌓', '🌔', '🌕'];
  threeDialPanel({
    heading: '🌙 Lock III — The Moon Dial',
    lede: 'Three rings of moon phases guard the door. Somewhere, light itself wrote the order…',
    faces: [phases, phases, phases],
    captions: ['First moon', 'Second moon', 'Third moon'],
    target: [1, 3, 4], // Crescent, Gibbous, Full
    solvedText: 'Crescent, Gibbous, Full — Lock III turns with a deep, satisfied clunk!',
    onSolved, alreadySolved,
  });
}

// ---- Lock II: the four-digit keypad (code 7391, earned digit by digit) ----
export function keypadPanel(onSolved, alreadySolved) {
  let entry = '';
  const render = (feedback = '') => {
    openPanel('⌨️ Lock II — The Keypad', `
      <p class="lede">Four digits, each hidden somewhere in this room and written in your journal.
      ${alreadySolved ? 'Lock II already stands open.' : 'The display waits, patient as moonlight.'}</p>
      <div class="keypad-display" id="keypad-display">${(entry + '····').slice(0, 4)}</div>
      <div class="keypad-grid">
        ${['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) =>
          `<button type="button" data-key="${d}">${d}</button>`).join('')}
        <button type="button" data-key="clear" class="wide">CLEAR</button>
        <button type="button" data-key="0">0</button>
        <button type="button" data-key="enter" class="wide">ENTER ⏎</button>
      </div>
      <p class="lede" id="keypad-feedback" style="text-align:center">${esc(feedback)}</p>`);
    body().querySelectorAll('[data-key]').forEach((el) => {
      el.addEventListener('click', () => {
        const key = el.dataset.key;
        if (alreadySolved) return;
        if (key === 'clear') { entry = ''; sfx.click(); render(); return; }
        if (key === 'enter') {
          if (entry === '7391') {
            sfx.unlock();
            render('7 · 3 · 9 · 1 — Lock II springs open!');
            setTimeout(() => { closePanel(); onSolved(); }, 800);
          } else {
            sfx.error();
            entry = '';
            render('A flat buzz. The lock stays shut — check your journal (J).');
            document.getElementById('panel').classList.add('shake');
            setTimeout(() => document.getElementById('panel').classList.remove('shake'), 450);
          }
          return;
        }
        if (entry.length < 4) { entry += key; sfx.key(); render(); }
      });
    });
  };
  render();
}

// ---- The telescope view: seven bright stars in the little crown ----
export function telescopePanel() {
  // Deterministic star scatter with exactly seven bright, haloed stars.
  let seed = 7391;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  let stars = '';
  for (let i = 0; i < 130; i++) {
    const x = 4 + rand() * 92, y = 4 + rand() * 92, s = 1 + rand() * 2.2;
    stars += `<i style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;opacity:${0.35 + rand() * 0.6}"></i>`;
  }
  const crown = [[30, 58], [40, 44], [50, 38], [60, 44], [70, 58], [45, 66], [58, 68]];
  crown.forEach(([x, y]) => {
    stars += `<i class="bright" style="left:${x}%;top:${y}%;width:7px;height:7px"></i>`;
  });
  openPanel('🔭 Through the Telescope', `
    <p class="lede">The little crown constellation swims into focus. Count its bright,
    haloed stars — Voss circled this patch of sky for a reason.</p>
    <div class="star-view">${stars}</div>
    <p class="lede" style="text-align:center">Seven bright stars. <b>Keypad digit I = 7</b> — noted in your journal.</p>`);
}

// ---- Journal & objectives ----
export function journalPanel(foundClueIds) {
  const found = Object.entries(CLUES).filter(([id]) => foundClueIds.includes(id));
  openPanel('✎ Journal', found.length
    ? `<p class="lede">${found.length} of ${Object.keys(CLUES).length} clues found. Nothing here is ever lost.</p>` +
      found.map(([, c]) => `<div class="journal-entry"><h3>${c.title}</h3><p>${c.text}</p></div>`).join('')
    : '<p class="journal-empty">No clues yet. Search the room — pockets, drawers, shelves — and every answer will be written here.</p>');
}

export function objectivesPanel(state) {
  const current = OBJECTIVES.findIndex((o) => !state.flags[o.flag]);
  openPanel('◎ Objective', `
    <p class="lede">Open the door’s three locks and its iron bolt before dawn.
    ${current === -1 ? 'Every step is done — walk out!' : 'Your current step glows.'}</p>
    <ol class="objective-list">${OBJECTIVES.map((o, i) =>
      `<li class="${state.flags[o.flag] ? 'done' : i === current ? 'current' : ''}">${o.text}</li>`).join('')}
    </ol>`);
}
