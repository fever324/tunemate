// Bass guitar audio synthesis using Web Audio API
// Standard bass tuning: E1-A1-D2-G2

export const openStringFrequencies = [41.2, 55.0, 73.42, 98.0]; // E1, A1, D2, G2

export const getFretFrequency = (stringIndex, fret) => {
  if (fret < 0) return null;
  const openFreq = openStringFrequencies[stringIndex];
  return openFreq * Math.pow(2, fret / 12);
};

export const getChordFrequencies = (frets) => {
  return frets
    .map((fret, index) => getFretFrequency(index, fret))
    .filter((freq) => freq !== null);
};

class BassAudioEngine {
  constructor() {
    this.audioContext = null;
    this.masterGain = null;
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.6;
      this.masterGain.connect(this.audioContext.destination);
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext;
  }

  playString(frequency, startTime, duration = 2.5) {
    const ctx = this.audioContext;

    // Bass uses fewer, stronger harmonics for a deep, round sound
    const fundamental = ctx.createOscillator();
    const harmonic2 = ctx.createOscillator();
    const subHarmonic = ctx.createOscillator();

    fundamental.frequency.value = frequency;
    harmonic2.frequency.value = frequency * 2;
    subHarmonic.frequency.value = frequency * 0.5; // Sub adds depth

    // Bass uses sine and triangle for warm, round tone
    fundamental.type = 'triangle';
    harmonic2.type = 'sine';
    subHarmonic.type = 'sine';

    const fundamentalGain = ctx.createGain();
    const harmonic2Gain = ctx.createGain();
    const subHarmonicGain = ctx.createGain();

    // Strong fundamental with subtle harmonics
    fundamentalGain.gain.value = 0.7;
    harmonic2Gain.gain.value = 0.2;
    subHarmonicGain.gain.value = 0.15;

    // Bass envelope - slower attack, longer sustain
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, startTime);
    envelope.gain.linearRampToValueAtTime(0.8, startTime + 0.01); // Quick but not instant attack
    envelope.gain.exponentialRampToValueAtTime(0.5, startTime + 0.15); // Initial decay
    envelope.gain.exponentialRampToValueAtTime(0.01, startTime + duration); // Long sustain decay

    // Low-pass filter for warm bass tone
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, startTime);
    filter.frequency.exponentialRampToValueAtTime(400, startTime + duration);
    filter.Q.value = 0.7;

    fundamental.connect(fundamentalGain);
    harmonic2.connect(harmonic2Gain);
    subHarmonic.connect(subHarmonicGain);

    fundamentalGain.connect(envelope);
    harmonic2Gain.connect(envelope);
    subHarmonicGain.connect(envelope);

    envelope.connect(filter);
    filter.connect(this.masterGain);

    fundamental.start(startTime);
    harmonic2.start(startTime);
    subHarmonic.start(startTime);

    fundamental.stop(startTime + duration);
    harmonic2.stop(startTime + duration);
    subHarmonic.stop(startTime + duration);
  }

  playNote(frequency, duration = 2.5) {
    this.init();
    const currentTime = this.audioContext.currentTime;
    this.playString(frequency, currentTime, duration);
  }

  playSingleNote(stringIndex, fret) {
    this.init();
    const frequency = getFretFrequency(stringIndex, fret);
    if (frequency) {
      const currentTime = this.audioContext.currentTime;
      this.playString(frequency, currentTime, 2.5);
    }
  }
}

export const bassAudio = new BassAudioEngine();
