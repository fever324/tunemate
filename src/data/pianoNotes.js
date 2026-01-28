// Piano notes for each chord
// Notes are represented as pitch names with octave (e.g., 'C4' = middle C)
// This maps chord names to their piano notes

export const pianoChordNotes = {
  // Major Chords
  C: ['C4', 'E4', 'G4'],
  D: ['D4', 'F#4', 'A4'],
  E: ['E4', 'G#4', 'B4'],
  F: ['F4', 'A4', 'C5'],
  G: ['G4', 'B4', 'D5'],
  A: ['A4', 'C#5', 'E5'],
  B: ['B4', 'D#5', 'F#5'],

  // Minor Chords
  Am: ['A4', 'C5', 'E5'],
  Bm: ['B4', 'D5', 'F#5'],
  Cm: ['C4', 'Eb4', 'G4'],
  Dm: ['D4', 'F4', 'A4'],
  Em: ['E4', 'G4', 'B4'],
  Fm: ['F4', 'Ab4', 'C5'],
  Gm: ['G4', 'Bb4', 'D5'],

  // 7th Chords
  A7: ['A4', 'C#5', 'E5', 'G5'],
  B7: ['B4', 'D#5', 'F#5', 'A5'],
  C7: ['C4', 'E4', 'G4', 'Bb4'],
  D7: ['D4', 'F#4', 'A4', 'C5'],
  E7: ['E4', 'G#4', 'B4', 'D5'],
  F7: ['F4', 'A4', 'C5', 'Eb5'],
  G7: ['G4', 'B4', 'D5', 'F5'],

  // Major 7th Chords
  Amaj7: ['A4', 'C#5', 'E5', 'G#5'],
  Cmaj7: ['C4', 'E4', 'G4', 'B4'],
  Dmaj7: ['D4', 'F#4', 'A4', 'C#5'],
  Emaj7: ['E4', 'G#4', 'B4', 'D#5'],
  Fmaj7: ['F4', 'A4', 'C5', 'E5'],
  Gmaj7: ['G4', 'B4', 'D5', 'F#5'],

  // Minor 7th Chords
  Am7: ['A4', 'C5', 'E5', 'G5'],
  Bm7: ['B4', 'D5', 'F#5', 'A5'],
  Dm7: ['D4', 'F4', 'A4', 'C5'],
  Em7: ['E4', 'G4', 'B4', 'D5'],

  // Suspended Chords
  Asus2: ['A4', 'B4', 'E5'],
  Asus4: ['A4', 'D5', 'E5'],
  Dsus2: ['D4', 'E4', 'A4'],
  Dsus4: ['D4', 'G4', 'A4'],
  Esus4: ['E4', 'A4', 'B4'],

  // Power Chords (5ths)
  A5: ['A4', 'E5'],
  B5: ['B4', 'F#5'],
  C5: ['C4', 'G4'],
  D5: ['D4', 'A4'],
  E5: ['E4', 'B4'],
  F5: ['F4', 'C5'],
  G5: ['G4', 'D5'],

  // 9th Chords
  A9: ['A4', 'C#5', 'E5', 'G5', 'B5'],
  B9: ['B4', 'D#5', 'F#5', 'A5', 'C#6'],
  C9: ['C4', 'E4', 'G4', 'Bb4', 'D5'],
  D9: ['D4', 'F#4', 'A4', 'C5', 'E5'],
  E9: ['E4', 'G#4', 'B4', 'D5', 'F#5'],
  F9: ['F4', 'A4', 'C5', 'Eb5', 'G5'],
  G9: ['G4', 'B4', 'D5', 'F5', 'A5'],
  Amaj9: ['A4', 'C#5', 'E5', 'G#5', 'B5'],
  Cmaj9: ['C4', 'E4', 'G4', 'B4', 'D5'],
  Dmaj9: ['D4', 'F#4', 'A4', 'C#5', 'E5'],
  Gmaj9: ['G4', 'B4', 'D5', 'F#5', 'A5'],
  Am9: ['A4', 'C5', 'E5', 'G5', 'B5'],
  Dm9: ['D4', 'F4', 'A4', 'C5', 'E5'],
  Em9: ['E4', 'G4', 'B4', 'D5', 'F#5'],

  // 11th Chords
  A11: ['A4', 'C#5', 'E5', 'G5', 'D5'],
  C11: ['C4', 'E4', 'G4', 'Bb4', 'F5'],
  D11: ['D4', 'F#4', 'A4', 'C5', 'G5'],
  E11: ['E4', 'G#4', 'B4', 'D5', 'A5'],
  G11: ['G4', 'B4', 'D5', 'F5', 'C5'],

  // 13th Chords
  A13: ['A4', 'C#5', 'E5', 'G5', 'F#5'],
  B13: ['B4', 'D#5', 'F#5', 'A5', 'G#5'],
  C13: ['C4', 'E4', 'G4', 'Bb4', 'A5'],
  D13: ['D4', 'F#4', 'A4', 'C5', 'B5'],
  E13: ['E4', 'G#4', 'B4', 'D5', 'C#5'],
  G13: ['G4', 'B4', 'D5', 'F5', 'E5'],

  // Diminished Chords
  Adim: ['A4', 'C5', 'Eb5'],
  Bdim: ['B4', 'D5', 'F5'],
  Cdim: ['C4', 'Eb4', 'Gb4'],
  Ddim: ['D4', 'F4', 'Ab4'],
  Edim: ['E4', 'G4', 'Bb4'],
  Fdim: ['F4', 'Ab4', 'B4'],
  Gdim: ['G4', 'Bb4', 'Db5'],
  Adim7: ['A4', 'C5', 'Eb5', 'Gb5'],
  Bdim7: ['B4', 'D5', 'F5', 'Ab5'],
  Cdim7: ['C4', 'Eb4', 'Gb4', 'A4'],
  Ddim7: ['D4', 'F4', 'Ab4', 'B4'],
  Edim7: ['E4', 'G4', 'Bb4', 'Db5'],

  // Augmented Chords
  Aaug: ['A4', 'C#5', 'F5'],
  Baug: ['B4', 'D#5', 'G5'],
  Caug: ['C4', 'E4', 'G#4'],
  Daug: ['D4', 'F#4', 'A#4'],
  Eaug: ['E4', 'G#4', 'C5'],
  Faug: ['F4', 'A4', 'C#5'],
  Gaug: ['G4', 'B4', 'D#5'],
  Aaug7: ['A4', 'C#5', 'F5', 'G5'],
  Caug7: ['C4', 'E4', 'G#4', 'Bb4'],
  Eaug7: ['E4', 'G#4', 'C5', 'D5'],

  // Altered Chords
  'A7b9': ['A4', 'C#5', 'E5', 'G5', 'Bb5'],
  'A7#9': ['A4', 'C#5', 'E5', 'G5', 'C6'],
  'C7b9': ['C4', 'E4', 'G4', 'Bb4', 'Db5'],
  'C7#9': ['C4', 'E4', 'G4', 'Bb4', 'D#5'],
  'E7b9': ['E4', 'G#4', 'B4', 'D5', 'F5'],
  'E7#9': ['E4', 'G#4', 'B4', 'D5', 'G5'],
  'G7b9': ['G4', 'B4', 'D5', 'F5', 'Ab5'],
  'G7#9': ['G4', 'B4', 'D5', 'F5', 'A#5'],
  'A7b5': ['A4', 'C#5', 'Eb5', 'G5'],
  'C7b5': ['C4', 'E4', 'Gb4', 'Bb4'],
  'D7b5': ['D4', 'F#4', 'Ab4', 'C5'],
  'E7#5': ['E4', 'G#4', 'C5', 'D5'],
  'A7alt': ['A4', 'C#5', 'Eb5', 'G5', 'Bb5'],

  // Half-Diminished (m7b5) Chords
  'Am7b5': ['A4', 'C5', 'Eb5', 'G5'],
  'Bm7b5': ['B4', 'D5', 'F5', 'A5'],
  'Cm7b5': ['C4', 'Eb4', 'Gb4', 'Bb4'],
  'Dm7b5': ['D4', 'F4', 'Ab4', 'C5'],
  'Em7b5': ['E4', 'G4', 'Bb4', 'D5'],
  'Fm7b5': ['F4', 'Ab4', 'B4', 'Eb5'],
  'Gm7b5': ['G4', 'Bb4', 'Db5', 'F5'],

  // Add Chords
  Cadd9: ['C4', 'E4', 'G4', 'D5'],
  Dadd9: ['D4', 'F#4', 'A4', 'E5'],
  Eadd9: ['E4', 'G#4', 'B4', 'F#5'],
  Fadd9: ['F4', 'A4', 'C5', 'G5'],
  Gadd9: ['G4', 'B4', 'D5', 'A5'],
  Aadd9: ['A4', 'C#5', 'E5', 'B5'],
  'Am(add9)': ['A4', 'C5', 'E5', 'B5'],
  'Em(add9)': ['E4', 'G4', 'B4', 'F#5'],

  // 6th Chords
  A6: ['A4', 'C#5', 'E5', 'F#5'],
  B6: ['B4', 'D#5', 'F#5', 'G#5'],
  C6: ['C4', 'E4', 'G4', 'A4'],
  D6: ['D4', 'F#4', 'A4', 'B4'],
  E6: ['E4', 'G#4', 'B4', 'C#5'],
  F6: ['F4', 'A4', 'C5', 'D5'],
  G6: ['G4', 'B4', 'D5', 'E5'],
  Am6: ['A4', 'C5', 'E5', 'F#5'],
  Dm6: ['D4', 'F4', 'A4', 'B4'],
  Em6: ['E4', 'G4', 'B4', 'C#5'],
  'Am6/9': ['A4', 'C5', 'E5', 'F#5', 'B5'],
  'C6/9': ['C4', 'E4', 'G4', 'A4', 'D5'],
  'G6/9': ['G4', 'B4', 'D5', 'E5', 'A5'],
};

// Note to MIDI number mapping (for determining key positions)
export const noteToMidi = {
  'C': 0, 'C#': 1, 'Db': 1,
  'D': 2, 'D#': 3, 'Eb': 3,
  'E': 4, 'Fb': 4,
  'F': 5, 'E#': 5, 'F#': 6, 'Gb': 6,
  'G': 7, 'G#': 8, 'Ab': 8,
  'A': 9, 'A#': 10, 'Bb': 10,
  'B': 11, 'Cb': 11,
};

// Parse a note string like 'C#4' into { note: 'C#', octave: 4 }
export const parseNote = (noteStr) => {
  const match = noteStr.match(/^([A-G][#b]?)(\d)$/);
  if (!match) return null;
  return {
    note: match[1],
    octave: parseInt(match[2], 10),
  };
};

// Get the semitone position (0-11) for a note
export const getSemitone = (noteStr) => {
  const parsed = parseNote(noteStr);
  if (!parsed) return -1;
  return noteToMidi[parsed.note];
};

// Check if a note is a black key
export const isBlackKey = (semitone) => {
  return [1, 3, 6, 8, 10].includes(semitone);
};
