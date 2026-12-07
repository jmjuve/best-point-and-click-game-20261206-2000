// Tiny original synth: every sound is a few WebAudio oscillators, no audio files.
export function createSound() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, start, dur, type = 'triangle', gain = 0.12) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, ac.currentTime + start);
    g.gain.linearRampToValueAtTime(gain, ac.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + dur + 0.05);
  }

  return {
    unlock() {
      // A soft pluck when a hotspot answers.
      tone(392, 0, 0.18);
    },
    chime() {
      // The chest opening: three rising notes.
      tone(523.25, 0, 0.3);
      tone(659.25, 0.09, 0.3);
      tone(783.99, 0.18, 0.45);
    },
    light() {
      // The lantern catching: a warm major arpeggio.
      tone(261.63, 0, 0.5, 'sine', 0.1);
      tone(329.63, 0.12, 0.5, 'sine', 0.1);
      tone(392.0, 0.24, 0.5, 'sine', 0.1);
      tone(523.25, 0.36, 0.9, 'sine', 0.12);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}
