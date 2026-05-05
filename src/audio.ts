// Simple Synth with Web Audio API to avoid external assets

const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();

function playTone(freq: number, type: OscillatorType, duration: number, vol: number = 0.1) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  
  gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

export function playShootSound() {
  playTone(400, 'square', 0.1, 0.05);
  playTone(300, 'sawtooth', 0.1, 0.05);
}

export function playParrySound() {
  playTone(800, 'sine', 0.1, 0.1);
  playTone(1200, 'sine', 0.2, 0.1);
}

export function playHitSound() {
  playTone(150, 'sawtooth', 0.3, 0.2);
  playTone(100, 'square', 0.4, 0.2);
}

export function playBossHitSound() {
  playTone(200, 'square', 0.1, 0.1);
}

export function playExplosionSound() {
  playTone(100, 'sawtooth', 0.8, 0.3);
  playTone(50, 'square', 1.0, 0.3);
}
