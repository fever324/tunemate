// Piano audio synthesis using Web Audio API
import { parseNote, noteToMidi } from '../data/pianoNotes';

const A4_FREQ = 440;
const A4_MIDI = 69;

export const noteToFrequency = (noteStr) => {
  const parsed = parseNote(noteStr);
  if (!parsed) return null;

  const semitone = noteToMidi[parsed.note];
  if (semitone === undefined) return null;

  const midiNote = semitone + (parsed.octave + 1) * 12;
  return A4_FREQ * Math.pow(2, (midiNote - A4_MIDI) / 12);
};

class PianoAudioEngine {
  constructor() {
    this.audioContext = null;
    this.masterGain = null;
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.4;
      this.masterGain.connect(this.audioContext.destination);
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext;
  }

  playNote(frequency, startTime, duration = 2.0, velocity = 0.8) {
    const ctx = this.audioContext;

    const fundamental = ctx.createOscillator();
    const harmonic2 = ctx.createOscillator();
    const harmonic3 = ctx.createOscillator();

    fundamental.frequency.value = frequency;
    harmonic2.frequency.value = frequency * 2;
    harmonic3.frequency.value = frequency * 3;

    fundamental.type = 'sine';
    harmonic2.type = 'sine';
    harmonic3.type = 'triangle';

    const fundamentalGain = ctx.createGain();
    const harmonic2Gain = ctx.createGain();
    const harmonic3Gain = ctx.createGain();

    fundamentalGain.gain.value = 0.5 * velocity;
    harmonic2Gain.gain.value = 0.2 * velocity;
    harmonic3Gain.gain.value = 0.1 * velocity;

    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, startTime);
    envelope.gain.linearRampToValueAtTime(1, startTime + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.7, startTime + 0.1);
    envelope.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.min(frequency * 10, 8000);
    filter.Q.value = 0.5;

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

  playChord(notes, mode = 'chord') {
    this.init();

    const frequencies = notes
      .map(note => noteToFrequency(note))
      .filter(freq => freq !== null);

    if (frequencies.length === 0) return;

    const currentTime = this.audioContext.currentTime;

    if (mode === 'chord') {
      frequencies.forEach((freq, index) => {
        const startTime = currentTime + index * 0.01;
        this.playNote(freq, startTime, 2.5);
      });
    } else {
      frequencies.forEach((freq, index) => {
        const startTime = currentTime + index * 0.2;
        this.playNote(freq, startTime, 1.5);
      });
    }
  }

  playArpeggio(notes, noteDelay = 0.2) {
    this.init();

    const frequencies = notes
      .map(note => noteToFrequency(note))
      .filter(freq => freq !== null);

    if (frequencies.length === 0) return;

    const currentTime = this.audioContext.currentTime;

    frequencies.forEach((freq, index) => {
      const startTime = currentTime + index * noteDelay;
      this.playNote(freq, startTime, 1.5);
    });
  }

  // Play a single note by note string (e.g., 'C4', 'F#5')
  playSingleNote(noteStr) {
    this.init();
    const frequency = noteToFrequency(noteStr);
    if (frequency) {
      const currentTime = this.audioContext.currentTime;
      this.playNote(frequency, currentTime, 1.5);
    }
  }

  // Play a single note by frequency directly
  playSingleFrequency(frequency) {
    this.init();
    if (frequency) {
      const currentTime = this.audioContext.currentTime;
      this.playNote(frequency, currentTime, 1.5);
    }
  }
}

export const pianoAudio = new PianoAudioEngine();
