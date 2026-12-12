// A small plucked-string and bell synthesizer. No network requests or autoplay.
type Tone = 'tap' | 'reward' | 'cast' | 'rise';
let context: AudioContext | undefined;
let master: GainNode | undefined;
let timer: number | undefined;
let cursor = 0;
const tune = [0, 7, 12, 14, 16, null, 14, 12, 7, 9, 4, null, 2, 4, 7, null, 9, 14, 16, 19, 21, null, 19, 16, 14, 12, 9, 7, 4, null, 2, null];

function string(note: number, length: number, amplitude: number, delay = 0) {
  if (!context || !master || context.state !== 'running') return;
  const t = context.currentTime + delay;
  const f = 220 * Math.pow(2, note / 12);
  const ctx = context;
  const bus = master;
  [1, 2.001, 3.004].forEach((multiple, i) => {
    const wave = ctx.createOscillator();
    const g = ctx.createGain();
    wave.type = 'sine';
    wave.frequency.setValueAtTime(f * multiple * 1.003, t);
    wave.frequency.exponentialRampToValueAtTime(f * multiple, t + 0.14);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(amplitude / (1 + i * 4), t + 0.013);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length / (1 + i * 0.7));
    wave.connect(g).connect(bus);
    wave.start(t); wave.stop(t + length + 0.1);
  });
}
function next() {
  if (!document.hidden) {
    const n = tune[cursor];
    if (cursor % 8 === 0) string([-12, -17, -15, -12][cursor / 8], 6, 0.08);
    if (n !== null) { string(n, 3.4, 0.055); string(n + 12, 2.2, 0.008, 0.3); }
    cursor = (cursor + 1) % tune.length;
  }
  timer = window.setTimeout(next, cursor % 8 === 0 ? 1850 : cursor % 3 === 0 ? 580 : 920);
}
export function silence() {
  window.clearTimeout(timer); timer = undefined;
  if (master && context) master.gain.setTargetAtTime(0, context.currentTime, 0.04);
}
export function play(enabled: boolean, music: boolean, tone?: Tone) {
  if (!enabled || !window.AudioContext) { silence(); return; }
  try {
    if (!context) {
      context = new AudioContext(); master = context.createGain(); master.connect(context.destination);
    }
    if (context.state === 'suspended') void context.resume().catch(() => {});
    master?.gain.setTargetAtTime(0.55, context.currentTime, 0.025);
    if (music && !timer) next();
    if (!music) { window.clearTimeout(timer); timer = undefined; }
    if (tone === 'tap') { string(19, 0.45, 0.07); string(26, 0.4, 0.035, 0.03); }
    if (tone === 'reward') [12, 19, 24].forEach((n, i) => string(n, 1, 0.075, i * 0.08));
    if (tone === 'rise') [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => string(n, 1.8, 0.11, i * 0.09));
    if (tone === 'cast') { string(-10, 1.1, 0.22); string(9, 0.45, 0.1, 0.05); }
  } catch { /* Sound is optional in restricted browsers. */ }
}
