let audioCtx: AudioContext | null = null;
let isMuted = false;

export function setSoundMuted(muted: boolean) {
  isMuted = muted;
}

export function getSoundMuted(): boolean {
  return isMuted;
}

function getCtx(): AudioContext | null {
  if (isMuted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.06,
  delaySec = 0,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

/** Subtle tactile UI click */
export function playClick() {
  playTone(620, 0.045, 'triangle', 0.035, 0, 420);
}

/** Crisp mechanical hardware latch / snap-in sound */
export function playSnap() {
  playTone(220, 0.055, 'triangle', 0.075, 0, 120);
  playTone(880, 0.065, 'sine', 0.05, 0.03, 1180);
}

/** Clean two-note positive chime */
export function playSuccess() {
  playTone(523.25, 0.14, 'sine', 0.055, 0);
  playTone(659.25, 0.22, 'sine', 0.06, 0.09);
}

/** Short soft low buzz for wrong order/answer */
export function playError() {
  playTone(190, 0.14, 'sawtooth', 0.035, 0, 150);
}

/** Classic single BIOS POST OK beep + subtle power-up rise */
export function playPostBeep() {
  playTone(1000, 0.13, 'square', 0.03, 0.05);
  playTone(320, 0.35, 'sine', 0.04, 0.22, 640);
}
