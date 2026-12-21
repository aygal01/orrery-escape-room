// The Orrery Room — content data: items, journal clues, objectives, hints and
// the hidden brass stars. The puzzle chain itself lives in game.js; this file
// is the room's inventory of everything a player can find, read or chase.

// Seventeen findable items. `use` is the examine text shown when the item is
// clicked while already selected; most items are used by selecting them and
// then clicking the right part of the room.
export const ITEMS = {
  matchbox:    { icon: '🔥', name: 'Matchbox',      use: 'A tin of long matches, still dry. Fire is the oldest key.' },
  tornNote:    { icon: '📜', name: 'Torn Note',     use: '“Tea at eleven forty-seven, as always. — E.V.” The rest is torn away.' },
  pencil:      { icon: '✏️', name: 'Pencil',        use: 'A carpenter’s pencil, sharpened to a chisel point.' },
  screwdriver: { icon: '🪛', name: 'Screwdriver',   use: 'Flat-head, brass handle, well loved. Vents fear it.' },
  smallGear:   { icon: '⚙️', name: 'Small Gear',    use: 'Nine brass teeth. Something in this room is missing exactly this.' },
  ironToken:   { icon: '🪙', name: 'Iron Token',    use: 'Stamped with an owl on one side and a crescent on the other.' },
  trowel:      { icon: '🌱', name: 'Trowel',        use: 'A gardener’s trowel. The fern by the shelf looks… recently disturbed.' },
  brassCoin:   { icon: '◉',  name: 'Brass Coin',    use: 'Heavy, warm, stamped with a comet. Not currency — a counterweight?' },
  brassKey:    { icon: '🗝️', name: 'Brass Key',     use: 'A small cabinet key with a star-shaped bow.' },
  oilCan:      { icon: '🛢️', name: 'Oil Can',       use: 'Clock oil, thin as water. Rusty pivots surrender to it.' },
  lensCloth:   { icon: '🧣', name: 'Lens Cloth',    use: 'Soft chamois, folded in quarters. For glass that must see far.' },
  fuse:        { icon: '🔌', name: 'Ceramic Fuse',  use: 'A fat ceramic fuse, unblown. Somewhere a circuit is waiting.' },
  crank:       { icon: '🕹️', name: 'Crank Handle',  use: 'A square-shafted crank. It fits something heavy and iron.' },
  moonKey:     { icon: '🌙', name: 'Moon Key',      use: 'Silver, crescent-bowed. This is plainly Lock I of the door.' },
  prism:       { icon: '🔷', name: 'Crystal Prism', use: 'A perfect triangular prism. It begs for a beam of light.' },
  amethyst:    { icon: '💜', name: 'Amethyst',      use: 'A violet gem the size of a plum. Pure treasure — Voss won’t miss it. Probably.' },
  starChart:   { icon: '🗺️', name: 'Star Chart',    use: 'Hand-drawn: four planets on numbered notches, three symbols circled in red.' },
};

// Twelve journal clues. Each is earned by solving or examining something and
// stays readable forever (J key), so no code is ever lost.
export const CLUES = {
  note:      { title: 'The torn note',        text: '“Tea at eleven forty-seven, as always.” A stopped clock somewhere wants that time.' },
  atlas:     { title: 'Candlelit atlas',      text: 'By candlelight the faded atlas reads: “Ember, Verdant, Azure, Violet — pull, and the shelf confesses.”' },
  page1:     { title: 'Journal page I',       text: '“The vent above my desk rattles. I hid the spare gear where only a screwdriver argues.”' },
  chart:     { title: 'Star chart',           text: 'Orrery notches: Mercury 2 · Venus 0 · Earth 3 · Mars 1. Circled symbols: Moon, Comet, Saturn.' },
  digit1:    { title: 'Keypad digit I',       text: 'Through the telescope, seven bright stars burn in the little crown. Digit I = 7.' },
  digit2:    { title: 'Keypad digit II',      text: 'Ultraviolet writing over the painting glows: “II = 3”. Someone planned this.' },
  digit3:    { title: 'Keypad digit III',     text: 'Carved into the fireplace mantel, blackened by smoke: “III = IX”. Digit III = 9.' },
  digit4:    { title: 'Keypad digit IV',      text: 'Inside the globe’s equator drawer, a label: “IV = 1, and mind the fern.”' },
  dialClue:  { title: 'The prism’s rainbow',  text: 'Rainbow light through the prism paints three moons on the wall: Crescent, Gibbous, Full.' },
  owlClue:   { title: 'The brass owl',        text: 'A plaque under the owl: “Feed me iron and brass, and I shall pay in violet.”' },
  letters:   { title: 'Voss’s letters',       text: '“My dear sister — the room is a lock with a library inside it. Every answer is furniture.”' },
  painting:  { title: 'Behind the painting',  text: 'A niche, a velvet pouch, and pencilled on the plaster: “You looked. Good. That was the test.”' },
};

// The escape in order. The objective panel and hint system walk this list;
// each step is done when its flag is set in game state.
export const OBJECTIVES = [
  { flag: 'hasMatchbox',   text: 'Search the room — start with what a person would leave in a coat' },
  { flag: 'candleLit',     text: 'Bring light to the desk and read what is faded there' },
  { flag: 'booksSolved',   text: 'Make the bookshelf confess its secret' },
  { flag: 'hasGear',       text: 'Open the rattling vent above the desk' },
  { flag: 'orrerySolved',  text: 'Repair and align the orrery’s four planets' },
  { flag: 'cabinetOpen',   text: 'Unlock the cabinet with what the orrery gave you' },
  { flag: 'telescopeDone', text: 'Restore the telescope and count the bright stars' },
  { flag: 'clockSolved',   text: 'Set the stopped clock to tea time' },
  { flag: 'safeOpen',      text: 'Move the rug; open the floor safe with the chart’s symbols' },
  { flag: 'uvOn',          text: 'Restore power and see what the walls hide' },
  { flag: 'prismDone',     text: 'Split moonlight with the prism' },
  { flag: 'keypadOpen',    text: 'Enter the four keypad digits (Lock II)' },
  { flag: 'dialOpen',      text: 'Set the moon-phase dial (Lock III)' },
  { flag: 'boltOpen',      text: 'Crank back the iron bolt' },
  { flag: 'keyOpen',       text: 'Turn the Moon Key (Lock I) and walk out' },
];

// Contextual hints, one per objective, each costing score but never blocking.
export const HINTS = [
  'The coat on the hook by the bookshelf. Pockets are a room’s first confession.',
  'Select the matchbox, then click the candle on the desk. Then read the atlas beside it.',
  'Pull the four coloured books in atlas order: Ember (red), Verdant (green), Azure (blue), Violet.',
  'Select the screwdriver and click the vent grille above the desk.',
  'Put the small gear into the orrery, then set Mercury 2, Venus 0, Earth 3, Mars 1.',
  'The brass key from the orrery fits the cabinet beside the door.',
  'Oil the telescope mount, clean its lens with the cloth, then look through it.',
  'The torn note says eleven forty-seven. Set the clock to 11:47.',
  'Click the rug, then set the safe dials to Moon, Comet, Saturn.',
  'The fuse from the cabinet goes in the panel by the door. Then look at the painting.',
  'Select the crystal prism and click the moonlit windowsill stand.',
  'Digits: telescope 7, ultraviolet 3, mantel IX, globe 1 — the code is in your journal.',
  'The prism’s rainbow showed Crescent, Gibbous, Full. Set the door dial to match.',
  'The crank handle from the clock fits the bolt wheel on the door.',
  'Select the Moon Key and click the door’s silver keyhole. Dawn, here you come.',
];

// Eight brass stars hidden in plain sight; each is a small clickable sparkle.
export const STARS = [
  { id: 'star1', x: 16.5, y: 24, where: 'on the bookshelf cornice' },
  { id: 'star2', x: 28.5, y: 45, where: 'in the fireplace brickwork' },
  { id: 'star3', x: 50.5, y: 13, where: 'at the dome window’s crown' },
  { id: 'star4', x: 63.5, y: 38, where: 'on the globe’s meridian ring' },
  { id: 'star5', x: 71.5, y: 62, where: 'under the orrery pedestal' },
  { id: 'star6', x: 84.5, y: 22, where: 'in the painting’s gilt frame' },
  { id: 'star7', x: 92.5, y: 70, where: 'behind the umbrella stand' },
  { id: 'star8', x: 41.5, y: 82, where: 'at the rug’s corner tassel' },
];

// Achievements evaluated on the win screen.
export const ACHIEVEMENTS = [
  { id: 'swift',    label: '⚡ Swift Escape (under 10 minutes)' },
  { id: 'nohint',   label: '🧠 Unaided (no hints used)' },
  { id: 'stars',    label: '✧ Star Collector (all 8 brass stars)' },
  { id: 'owl',      label: '🦉 Owl Friend (fed the brass owl)' },
  { id: 'cat',      label: '🐈 Cat Whisperer (petted the cat)' },
  { id: 'music',    label: '🎵 Music Box (wound the music box)' },
  { id: 'treasure', label: '💜 Treasure Hunter (took the amethyst)' },
  { id: 'scholar',  label: '📚 Scholar (found all 12 clues)' },
];
