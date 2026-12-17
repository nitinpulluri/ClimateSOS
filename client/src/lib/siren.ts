/** Short two-tone siren with Web Audio (no sound file needed). Browsers allow it after any user tap. */
export function playSiren(seconds = 3) {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  gain.gain.value = 0.08;
  for (let t = 0; t < seconds; t += 0.5) osc.frequency.setValueAtTime(t % 1 === 0 ? 880 : 660, ctx.currentTime + t);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
  osc.onended = () => void ctx.close();
}
