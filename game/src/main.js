// Mira and the Last Lantern — boot and the one loop.
// The attic is mostly still, so the loop only advances the ambient clock
// (fireflies, moth, flame) and repaints; input is handled by events.
//
// ?seed=N fixes the fireflies. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the game, paints it twice and sets
// window.__shotReady for a screenshot.
import { SCREENS } from './config.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
const sound = createSound();

function announce(message) {
  status.textContent = message;
}

function playSound(event) {
  if (!event) return;
  if (event === 'chime') sound.chime();
  else if (event === 'light') sound.light();
  else sound.unlock();
}

function runShot(name) {
  const scene = stageShot(name, world);
  void scene;
  let painted = 0;
  function paint() {
    renderer.draw(world.state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const state = world.state;
  let last = performance.now();

  createInput(canvas, {
    onHover(pos) {
      if (!pos || state.screen !== SCREENS.PLAY) {
        state.hover = null;
        return;
      }
      state.hover = world.hotspotAt(pos.x, pos.y);
    },
    onClick(pos) {
      if (state.screen === SCREENS.TITLE) {
        world.start();
        announce('Playing. Click the lantern, the chest, or the window.');
        return;
      }
      if (state.screen === SCREENS.END) {
        world.reset();
        world.start();
        announce('Playing again.');
        return;
      }
      const item = world.itemAt(pos.x, pos.y);
      if (item) {
        world.selectItem(item);
        announce(`${item === 'key' ? 'Brass key' : 'Firefly jar'} ${state.selected ? 'in hand' : 'put away'}.`);
        return;
      }
      const hotspot = world.hotspotAt(pos.x, pos.y);
      if (hotspot) {
        playSound(world.clickHotspot(hotspot));
        announce(state.dialogue);
      } else if (state.selected) {
        world.selectItem(state.selected);
      }
    },
    onFocusCycle(step, order) {
      if (state.screen !== SCREENS.PLAY) return;
      state.focusIndex = (state.focusIndex + step + order.length) % order.length;
      state.hover = null;
      announce(`Focused: ${order[state.focusIndex]}. Press Enter to use it.`);
    },
    onConfirm(order) {
      if (state.screen === SCREENS.TITLE) {
        world.start();
        return;
      }
      if (state.screen === SCREENS.END) {
        world.reset();
        world.start();
        return;
      }
      if (state.focusIndex >= 0) {
        playSound(world.clickHotspot(order[state.focusIndex]));
        announce(state.dialogue);
      }
    },
    onSelectItem(id) {
      if (state.screen !== SCREENS.PLAY) return;
      world.selectItem(id);
      announce(`${id === 'key' ? 'Brass key' : 'Firefly jar'} ${state.selected ? 'in hand' : 'put away'}.`);
    },
    onEscape() {
      if (state.selected) {
        state.selected = null;
        announce('Put away.');
      }
    },
    onMute() {
      state.muted = sound.toggleMute();
      announce(state.muted ? 'Sound off.' : 'Sound on.');
    },
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    world.tick(dt);
    renderer.draw(state);
  }

  document.addEventListener('visibilitychange', () => {
    // Nothing to pause: the attic waits patiently.
  });

  announce('Mira and the Last Lantern. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
