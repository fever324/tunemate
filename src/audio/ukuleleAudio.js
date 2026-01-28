// Ukulele audio synthesis using Web Audio API
// Standard ukulele tuning: G4-C4-E4-A4

export const openStringFrequencies = [392.0, 261.63, 329.63, 440.0]; // G4, C4, E4, A4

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

class UkuleleAudioEngine {
  constructor() {
    this.audioContext = null;
    this.masterGain = null;
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.5;
      this.masterGain.connect(this.audioContext.destination);
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext;
  }

  playString(frequency, startTime, duration = 1.5) {
    const ctx = this.audioContext;

    const fundamental = ctx.createOscillator();
    const harmonic2 = ctx.createOscillator();
    const harmonic3 = ctx.createOscillator();

    fundamental.frequency.value = frequency;
    harmonic2.frequency.value = frequency * 2;
    harmonic3.frequency.value = frequency * 3;

    // Ukulele has a bright, nylon string sound
    fundamental.type = 'triangle';
    harmonic2.type = 'sine';
    harmonic3.type = 'sine';

    const fundamentalGain = ctx.createGain();
    const harmonic2Gain = ctx.createGain();
    const harmonic3Gain = ctx.createGain();

    fundamentalGain.gain.value = 0.5;
    harmonic2Gain.gain.value = 0.3;
    harmonic3Gain.gain.value = 0.15;

    // Ukulele pluck envelope - brighter and shorter than guitar
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, startTime);
    envelope.gain.linearRampToValueAtTime(0.9, startTime + 0.003);
    envelope.gain.exponentialRampToValueAtTime(0.4, startTime + 0.08);
    envelope.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    // Brighter filter for ukulele
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(4000, startTime);
    filter.frequency.exponentialRampToValueAtTime(1500, startTime + duration);
    filter.Q.value = 1.5;

    fundamental.connect(fundamentalGain);
    harmonic2.connect(harmonic2Gain);
    harmonic3.connect(harmonic3Gain);

    fundamentalGain.connect(envelope);
    harmonic2Gain.connect(envelope);
    harmonic3Gain.connect(envelope);

    envelope.connect(filter);
    filter.connect(this.masterGain);

    fundamental.start(startTime);
    harmonic2.start(startTime);
    harmonic3.start(startTime);

    fundamental.stop(startTime + duration);
    harmonic2.stop(startTime + duration);
    harmonic3.stop(startTime + duration);
  }

  playChord(frets, strumSpeed = 'medium') {
    this.init();

    const frequencies = [];

    frets.forEach((fret, index) => {
      if (fret >= 0) {
        frequencies.push({
          freq: getFretFrequency(index, fret),
          stringIndex: index,
        });
      }
    });

    if (frequencies.length === 0) return;

    const strumDelays = { slow: 0.06, medium: 0.03, fast: 0.015 };
    const delayPerString = strumDelays[strumSpeed] || strumDelays.medium;
    const currentTime = this.audioContext.currentTime;

    frequencies.forEach((note, index) => {
      const startTime = currentTime + index * delayPerString;
      this.playString(note.freq, startTime, 2.0);
    });
  }

    playArpeggio(frets, noteDelay = 0.15) {
    this.init();

    const frequencies = [];

    frets.forEach((fret, index) => {
      if (fret >= 0) {
        frequencies.push({
          freq: getFretFrequency(index, fret),
          stringIndex: index,
        });
      }
    });

    if (frequencies.length === 0) return;

    const currentTime = this.audioContext.currentTime;

    frequencies.forEach((note, index) => {
      const startTime = currentTime + index * noteDelay;
      this.playString(note.freq, startTime, 1.2);
    });
  }

  // Play a single note by string index and fret
  playSingleNote(stringIndex, fret) {
    this.init();
    const frequency = getFretFrequency(stringIndex, fret);
    if (frequency) {
      const currentTime = this.audioContext.currentTime;
      this.playString(frequency, currentTime, 1.5);
    }
  }
}

export const ukuleleAudio = new UkuleleAudioEngine();
