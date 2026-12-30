let ctx, gain, timer;

export function startAmbient() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  try {
    ctx = new AC();
    gain = ctx.createGain();
    gain.gain.value = 0.06;
    gain.connect(ctx.destination);
    const notes = [523.25, 659.25, 783.99, 1046.5, 880, 659.25, 783.99, 587.33];
    let i = 0;
    const play = () => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = notes[i++ % notes.length];
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
      o.connect(g);
      g.connect(gain);
      o.start();
      o.stop(ctx.currentTime + 1.5);
    };
    timer = setInterval(play, 1400);
    return true;
  } catch {
    return false;
  }
}

export function stopAmbient() {
  clearInterval(timer);
  timer = null;
  try {
    ctx?.close();
  } catch {}
  ctx = null;
  gain = null;
}
