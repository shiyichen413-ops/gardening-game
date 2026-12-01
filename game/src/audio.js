// Verdant Acres — tiny procedural sound kit.
// No audio files: every effect is a short oscillator or filtered-noise
// gesture made with the WebAudio API, created lazily on first use so the
// page stays silent (and error-free) until the player interacts.

let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

// A single pitched blip with an exponential decay envelope.
function blip(freqA, freqB, seconds, type, gain) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqA, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t + seconds);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

// A burst of white noise through a band-pass filter: digging and
// splashing are both shaped noise, just tuned differently.
function noiseBurst(centerFreq, seconds, gain) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const len = Math.max(1, Math.floor(ac.sampleRate * seconds));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = centerFreq;
  filter.Q.value = 0.9;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

// The named effects the game calls. Each is deliberately tiny; together
// they give every tool its own feel without a single asset file.
export const sfx = {
  dig() { noiseBurst(300, 0.16, 0.25); blip(120, 60, 0.12, 'triangle', 0.12); },
  plant() { blip(420, 660, 0.1, 'sine', 0.16); },
  splash() { noiseBurst(1400, 0.28, 0.22); },
  refill() { noiseBurst(900, 0.4, 0.18); blip(300, 520, 0.3, 'sine', 0.08); },
  pick() { blip(620, 940, 0.12, 'sine', 0.18); },
  coin() { blip(990, 990, 0.07, 'square', 0.1); setTimeout(() => blip(1320, 1320, 0.12, 'square', 0.1), 60); },
  error() { blip(180, 120, 0.16, 'sawtooth', 0.1); },
  chirp() { blip(2400, 3100, 0.09, 'sine', 0.05); setTimeout(() => blip(2600, 2000, 0.08, 'sine', 0.04), 110); },
  day() { blip(523, 523, 0.12, 'sine', 0.1); setTimeout(() => blip(784, 784, 0.18, 'sine', 0.1), 120); },
};
