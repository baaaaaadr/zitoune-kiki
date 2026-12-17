let ctx: AudioContext | null = null;
let enabled = true;
export function setSoundEnabled(v: boolean) {
  enabled = v;
}
function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}
function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.18) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + start;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}
function vibrate(p: number | number[]) {
  try {
    navigator.vibrate?.(p);
  } catch {
    /* ignore */
  }
}
export const sfx = {
  tap() {
    tone(660, 0, 0.06, 'triangle', 0.08);
  },
  pop() {
    tone(520, 0, 0.05, 'sine', 0.15);
    tone(880, 0.03, 0.08, 'sine', 0.1);
  },
  correct() {
    tone(784, 0, 0.12, 'triangle');
    tone(1047, 0.1, 0.22, 'triangle');
    vibrate(30);
  },
  wrong() {
    tone(330, 0, 0.15, 'sine', 0.15);
    tone(262, 0.13, 0.25, 'sine', 0.15);
    vibrate([40, 60, 40]);
  },
  levelUp() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 0.2, 'triangle', 0.14));
  },
  fanfare() {
    [523, 523, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.25, 'square', 0.06));
    [262, 392, 523].forEach((f, i) => tone(f, i * 0.26, 0.4, 'triangle', 0.08));
  },
  munch() {
    [0, 0.12, 0.24].forEach((s) => tone(180 + Math.random() * 60, s, 0.07, 'square', 0.05));
  },
  whoosh() {
    tone(300, 0, 0.2, 'sawtooth', 0.03);
    tone(600, 0.05, 0.15, 'sawtooth', 0.02);
  },
};
