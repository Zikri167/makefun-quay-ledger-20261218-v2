// Synthesised harbour audio: card snaps, chain chimes, bust thuds and lamp jingles.
export function createAudio(state) {
  let context = null;
  const ensure = () => {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) context = new AudioCtor();
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  };
  const tone = (frequency, seconds, type = 'sine', gainValue = 0.08, delay = 0) => {
    const ctx = ensure();
    if (!ctx || state.muted) return;
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.02);
  };
  const noiseSnap = () => {
    const ctx = ensure();
    if (!ctx || state.muted) return;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.07, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.value = 0.12;
    source.buffer = buffer;
    source.connect(gain).connect(ctx.destination);
    source.start();
  };
  return {
    unlock: ensure,
    play(name) {
      if (state.muted) return;
      if (name === 'place') { noiseSnap(); tone(220, 0.09, 'triangle', 0.05); }
      else if (name === 'keeper') { noiseSnap(); tone(164, 0.11, 'triangle', 0.05); }
      else if (name === 'special') { tone(659, 0.16, 'sine', 0.07); tone(988, 0.2, 'sine', 0.06, 0.09); }
      else if (name === 'bust') { tone(82, 0.34, 'sawtooth', 0.09); tone(55, 0.4, 'triangle', 0.1, 0.05); }
      else if (name === 'winRound') [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'sine', 0.07, i * 0.09));
      else if (name === 'loseRound') [392, 311, 233].forEach((f, i) => tone(f, 0.24, 'triangle', 0.07, i * 0.1));
      else if (name === 'win') [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.42, 'sine', 0.08, i * 0.13));
      else if (name === 'loss') [440, 349, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.08, i * 0.17));
      else if (name === 'deal') noiseSnap();
    },
  };
}
