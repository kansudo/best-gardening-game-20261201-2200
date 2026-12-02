// Sounds: tiny WebAudio synth, no files. Each garden action answers at once.
let ctx = null;

function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function blip(freq, dur, type, gain, when = 0) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sounds = {
  plant() { blip(520, 0.09, 'sine', 0.12); blip(780, 0.12, 'sine', 0.1, 0.06); },
  water() { blip(300, 0.16, 'sine', 0.1); blip(240, 0.2, 'sine', 0.08, 0.08); },
  harvest() { blip(660, 0.1, 'triangle', 0.12); blip(880, 0.14, 'triangle', 0.12, 0.07); },
  coin() { blip(990, 0.08, 'square', 0.05); blip(1320, 0.16, 'square', 0.05, 0.06); },
  error() { blip(180, 0.14, 'sawtooth', 0.06); },
  day() { blip(440, 0.12, 'sine', 0.1); blip(554, 0.12, 'sine', 0.1, 0.1); blip(659, 0.2, 'sine', 0.1, 0.2); },
};
