// Mouse + keyboard input for the attic: pointer position mapped into the
// 1280x720 logical scene, Tab cycles the three puzzle hotspots, 1/2 pick
// an inventory object, Enter uses it, Esc puts it away, M toggles sound.
import { VIEW } from './config.js';

export function createInput(canvas, hooks) {
  function toScene(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    hooks.onHover(toScene(event));
  });
  canvas.addEventListener('pointerleave', () => hooks.onHover(null));
  canvas.addEventListener('click', (event) => {
    hooks.onClick(toScene(event));
  });

  const order = ['lantern', 'chest', 'window'];
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      hooks.onFocusCycle(event.shiftKey ? -1 : 1, order);
    } else if (event.key === 'Enter' || event.key === ' ') {
      hooks.onConfirm(order);
    } else if (event.key === '1' || event.key === '2') {
      hooks.onSelectItem(event.key === '1' ? 'key' : 'jar');
    } else if (event.key === 'Escape') {
      hooks.onEscape();
    } else if (event.key === 'm' || event.key === 'M') {
      hooks.onMute();
    }
  });
}
