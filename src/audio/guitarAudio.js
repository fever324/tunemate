// Guitar audio synthesis using Web Audio API
// Simulates guitar string sounds with pluck-like characteristics

// Standard guitar tuning frequencies (Hz) for open strings
// Strings: E2, A2, D3, G3, B3, E4 (low to high)
export const openStringFrequencies = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63];

// Calculate frequency for a fretted note
// Each fret is a semitone higher (multiply by 2^(1/12))
export const getFretFrequency = (stringIndex, fret) => {
  if (fret < 0) return null; // Muted string
  const openFreq = openStringFrequencies[stringIndex];
  return openFreq * Math.pow(2, fret / 12);
};

// Get all frequencies for a chord
export const getChordFrequencies = (frets) => {
  return frets
    .map((fret, index) => getFretFrequency(index, fret))
    .filter((freq) => freq !== null);
};

class GuitarAudioEngine {
  constructor() {
    this.audioContext = null;
    this.masterGain = null;
  }

  // Initialize audio context (must be called after user interaction)
  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.5;
      this.masterGain.connect(this.audioContext.destination);
    }

    // Resume if suspended (browser autoplay policy)
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    return this.audioContext;
  }

  // Create a guitar-like pluck sound for a single string
  playString(frequency, startTime, duration = 2.0) {
    const ctx = this.audioContext;

    // Create oscillators for rich harmonic content
    const fundamental = ctx.createOscillator();
    const harmonic2 = ctx.createOscillator();
    const harmonic3 = ctx.createOscillator();

    fundamental.frequency.value = frequency;
    harmonic2.frequency.value = frequency * 2;
    harmonic3.frequency.value = frequency * 3;

    // Use triangle waves for warmer guitar-like tone
    fundamental.type = 'triangle';
    harmonic2.type = 'triangle';
    harmonic3.type = 'sine';

    // Create gain nodes for each harmonic
    const fundamentalGain = ctx.createGain();
    const harmonic2Gain = ctx.createGain();
    const harmonic3Gain = ctx.createGain();

    // Harmonic balance (fundamental loudest)
    fundamentalGain.gain.value = 0.6;
    harmonic2Gain.gain.value = 0.25;
    harmonic3Gain.gain.value = 0.15;

    // Create envelope for pluck attack and decay
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, startTime);
    envelope.gain.linearRampToValueAtTime(0.8, startTime + 0.005); // Quick attack
    envelope.gain.exponentialRampToValueAtTime(0.3, startTime + 0.1); // Initial decay
    envelope.gain.exponentialRampToValueAtTime(0.01, startTime + duration); // Sustain decay

    // Add a subtle low-pass filter for warmth
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3000, startTime);
    filter.frequency.exponentialRampToValueAtTime(800, startTime + duration);
    filter.Q.value = 1;

    // Connect oscillators through gains
    fundamental.connect(fundamentalGain);
    harmonic2.connect(harmonic2Gain);
    harmonic3.connect(harmonic3Gain);

    // Mix harmonics
    fundamentalGain.connect(envelope);
    harmonic2Gain.connect(envelope);
    harmonic3Gain.connect(envelope);

    // Through filter to master
    envelope.connect(filter);
    filter.connect(this.masterGain);

    // Start and stop oscillators
    fundamental.start(startTime);
    harmonic2.start(startTime);
    harmonic3.start(startTime);

    fundamental.stop(startTime + duration);
    harmonic2.stop(startTime + duration);
    harmonic3.stop(startTime + duration);
  }

  // Play a full chord with staggered strumming
  playChord(frets, strumSpeed = 'medium') {
    this.init();

    const frequencies = [];
    const stringDelays = [];

    // Calculate frequencies and determine which strings to play
    frets.forEach((fret, index) => {
      if (fret >= 0) {
        frequencies.push({
          freq: getFretFrequency(index, fret),
          stringIndex: index,
        });
      }
    });

    if (frequencies.length === 0) return;

    // Strum delay settings (in seconds)
    const strumDelays = {
      slow: 0.08,
      medium: 0.04,
      fast: 0.02,
    };

    const delayPerString = strumDelays[strumSpeed] || strumDelays.medium;
    const currentTime = this.audioContext.currentTime;

    // Play each string with slight delay for strumming effect
    frequencies.forEach((note, index) => {
      const startTime = currentTime + index * delayPerString;
      this.playString(note.freq, startTime, 2.5);
    });
  }

  // Play chord as arpeggio (one note at a time)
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
      this.playString(note.freq, startTime, 1.5);
    });
  }

  // Set master volume (0-1)
  setVolume(volume) {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  // Play a single note by string index and fret
  playSingleNote(stringIndex, fret) {
    this.init();
    const frequency = getFretFrequency(stringIndex, fret);
    if (frequency) {
      const currentTime = this.audioContext.currentTime;
      this.playString(frequency, currentTime, 2.0);
    }
  }
}

// Export singleton instance
export const guitarAudio = new GuitarAudioEngine();
