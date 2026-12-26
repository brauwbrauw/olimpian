// Descanso: se guarda la hora de fin, así que sigue siendo correcto al volver a la app.
let ctx, lock, wanted = false, onLock = () => {};

// Debe llamarse dentro de un toque para que iOS permita el sonido.
export function unlockAudio() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'transient';
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch { /* sin sonido: queda el aviso visual */ }
}

export function beep() {
  if (!ctx) return;
  const play = () => [0, .3, .6].forEach(t => {
    const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + t;
    o.frequency.value = 880; o.connect(g).connect(ctx.destination);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(.5, at + .02); g.gain.exponentialRampToValueAtTime(.0001, at + .22);
    o.start(at); o.stop(at + .24);
  });
  ctx.state === 'running' ? play() : ctx.resume().then(play).catch(() => {});
}

export async function keepAwake(on, cb) {
  wanted = on; if (cb) onLock = cb;
  if (!on) { lock?.release().catch(() => {}); lock = null; return; }
  if (lock && !lock.released) return onLock(true);
  if (document.visibilityState !== 'visible') return;
  try {
    const l = await navigator.wakeLock.request('screen');
    if (!wanted) return void l.release();
    lock = l; onLock(true);
  } catch { onLock(false); }
}
document.addEventListener('visibilitychange', () => { if (wanted && document.visibilityState === 'visible') keepAwake(true); });

export const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
