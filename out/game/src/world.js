// Mira and the Last Lantern — world state and the point-and-click rules.
// The whole game is one attic scene: three hotspots, two inventory objects,
// one small puzzle chain (key → chest → chart → living light → lantern).
import { DIALOGUE, HOTSPOTS, INVENTORY, SCREENS, createRandom } from './config.js';

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  // Fourteen fireflies, placed once so every staged screenshot is identical.
  const fireflies = Array.from({ length: 14 }, (_, i) => ({
    bx: 80 + random() * 1120,
    by: 120 + random() * 420,
    r: 22 + random() * 46,
    speed: 0.4 + random() * 0.7,
    phase: random() * Math.PI * 2,
    home: i < 5 ? 'jar' : 'room',
  }));

  const state = {
    screen: SCREENS.TITLE,
    lanternLit: false,
    chestOpen: false,
    chartFound: false,
    mothAtLantern: false,
    selected: null, // 'key' | 'jar' | null
    dialogue: DIALOGUE.intro,
    speaker: 'Mira',
    hover: null, // hotspot id under the pointer
    focusIndex: -1, // keyboard focus among the three puzzle hotspots
    moves: 0,
    muted: false,
    fireflies,
    moth: { x: 1010, y: 200 }, // starts on the window glass
    time: 0,
  };

  function say(text) {
    state.dialogue = text;
    state.speaker = 'Mira';
  }

  function useOn(hotspotId) {
    const item = state.selected;
    state.moves += 1;
    if (hotspotId === 'lantern') {
      if (item === 'jar') {
        state.lanternLit = true;
        state.mothAtLantern = true;
        state.selected = null;
        say(DIALOGUE.lit);
        return 'light';
      }
      if (item === 'key') {
        say(DIALOGUE.lanternKey);
        return 'talk';
      }
      say(state.chartFound ? DIALOGUE.lanternChart : DIALOGUE.lanternDry);
      return 'talk';
    }
    if (hotspotId === 'chest') {
      if (state.chestOpen) {
        say(DIALOGUE.chestOpen);
        return 'talk';
      }
      if (item === 'key') {
        state.chestOpen = true;
        state.chartFound = true;
        state.selected = null;
        say(DIALOGUE.chestOpen);
        return 'chime';
      }
      if (item === 'jar') {
        say(DIALOGUE.chestJar);
        return 'talk';
      }
      say(DIALOGUE.chestLocked);
      return 'talk';
    }
    if (hotspotId === 'window') {
      if (item === 'jar') {
        say(DIALOGUE.windowJar);
        return 'talk';
      }
      if (item === 'key') {
        say(DIALOGUE.windowKey);
        return 'talk';
      }
      say(DIALOGUE.windowMoth);
      return 'talk';
    }
    if (hotspotId === 'mira') {
      say(DIALOGUE.mira);
      return 'talk';
    }
    return 'talk';
  }

  return {
    state,
    reset() {
      state.screen = SCREENS.TITLE;
      state.lanternLit = false;
      state.chestOpen = false;
      state.chartFound = false;
      state.mothAtLantern = false;
      state.selected = null;
      state.dialogue = DIALOGUE.intro;
      state.moves = 0;
      state.time = 0;
      state.moth = { x: 1010, y: 200 };
    },
    start() {
      state.screen = SCREENS.PLAY;
      say(DIALOGUE.intro);
    },
    finish() {
      state.screen = SCREENS.END;
      state.dialogue = DIALOGUE.ending;
    },
    /** Advance the ambient animation clock (fireflies, moth, flame). */
    tick(dt) {
      state.time += dt;
      if (state.lanternLit && !state.mothAtLantern) state.mothAtLantern = true;
      if (state.mothAtLantern) {
        // The moth drifts from the window toward the lit lantern.
        const tx = 646;
        const ty = 330;
        state.moth.x += (tx - state.moth.x) * Math.min(1, dt * 0.7);
        state.moth.y += (ty - state.moth.y) * Math.min(1, dt * 0.7);
      }
    },
    clickHotspot(id) {
      if (state.screen !== SCREENS.PLAY) return null;
      const event = useOn(id);
      if (state.lanternLit && state.screen === SCREENS.PLAY) {
        // Let the light land for a beat, then the ending screen takes over.
        setTimeout(() => this.finish(), 1400);
      }
      return event;
    },
    selectItem(id) {
      state.selected = state.selected === id ? null : id;
    },
    hotspotAt(x, y) {
      for (const key of ['lantern', 'chest', 'window', 'mira']) {
        const h = HOTSPOTS[key];
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return key;
      }
      return null;
    },
    itemAt(x, y) {
      // Inventory slots live in the bottom bar; slots are laid out from SLOT_X0.
      if (y < 668 || y > 708) return null;
      for (let i = 0; i < INVENTORY.length; i += 1) {
        const sx = 548 + i * (86 + 12);
        if (x >= sx && x <= sx + 86) return INVENTORY[i].id;
      }
      return null;
    },
  };
}
