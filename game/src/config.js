// Mira and the Last Lantern — configuration and shared constants.
// A point-and-click game in one painted attic scene, 1280x720 logical pixels.
export const VIEW = { width: 1280, height: 720 };

export const SCREENS = { TITLE: 'title', PLAY: 'play', END: 'end' };

// The three puzzle hotspots (the character is a fourth, talk-only click target).
export const HOTSPOTS = {
  lantern: { id: 'lantern', label: 'Brass Lantern', x: 585, y: 298, w: 122, h: 138 },
  chest: { id: 'chest', label: 'Locked Chest', x: 104, y: 452, w: 238, h: 142 },
  window: { id: 'window', label: 'Round Window', x: 902, y: 92, w: 218, h: 218 },
  mira: { id: 'mira', label: 'Mira', x: 788, y: 288, w: 112, h: 332 },
};

export const INVENTORY = [
  { id: 'key', label: 'Brass Key', hint: 'fits the chest' },
  { id: 'jar', label: 'Firefly Jar', hint: 'living light' },
];

// UI bars laid over the bottom of the scene.
export const DIALOGUE_BAR = { x: 40, y: 596, w: 1200, h: 62 };
export const INVENTORY_BAR = { x: 40, y: 664, w: 1200, h: 48 };
export const SLOT = { w: 86, h: 40, y: 668, gap: 12 };
export const SLOT_X0 = 548; // first slot; the two slots sit centred under the scene

export const DIALOGUE = {
  intro: 'The last lantern in Port Solmar has gone dark. Tonight, Mira lights it again.',
  lanternDry: 'The wick is dry, and the brass is cold. This lantern has not burned in years.',
  lanternChart: 'The wick is dry. It needs oil — and a spark. Living light, the chart says.',
  lanternKey: 'The lantern needs no key. It needs light.',
  chestLocked: 'Locked tight. The brass key in my pocket should fit.',
  chestOpen: 'Inside: a folded star-chart, and a note in grandmother’s hand — “Light it with living light.”',
  chestJar: 'The fireflies would only get lost in there.',
  windowMoth: 'A pale moth taps the glass, chasing the moon. It wants a warmer star.',
  windowJar: 'The moth watches the jar, curious.',
  windowKey: 'Nothing to unlock up there.',
  mira: 'Mira brushes dust from her apron. “One more evening, one more light.”',
  lit: 'The fireflies rise… and the wick catches living light.',
  ending: 'The attic glows. The moth found its star.',
};

/** Deterministic PRNG (mulberry32) so staged screenshots are stable. */
export function createRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
