// The three staged screenshots behind ?shot=start|play|end. Each one sets the
// world to a fixed, deterministic state and returns the screen to paint, so a
// screenshot is exactly what a real play-through looks like at that moment.
import { DIALOGUE, SCREENS } from './config.js';

/**
 * Set `world` to the named scene and return the screen to draw.
 * - start: the title card over the dark attic, both objects in the satchel.
 * - play: mid-game — the chest stands open with the star-chart, the lantern
 *   still unlit, the moth still at the window.
 * - end: the lantern lit, the attic glowing, the moth at the flame.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  state.time = 6; // a fixed clock so fireflies and the flame never wander
  if (name === 'play') {
    state.screen = SCREENS.PLAY;
    state.chestOpen = true;
    state.chartFound = true;
    state.dialogue = 'The chart says: light it with living light.';
    return { screen: SCREENS.PLAY };
  }
  if (name === 'end') {
    state.screen = SCREENS.END;
    state.chestOpen = true;
    state.chartFound = true;
    state.lanternLit = true;
    state.mothAtLantern = true;
    state.moth = { x: 646, y: 330 };
    state.dialogue = DIALOGUE.ending;
    return { screen: SCREENS.END };
  }
  state.screen = SCREENS.TITLE;
  state.dialogue = DIALOGUE.intro;
  return { screen: SCREENS.TITLE };
}
