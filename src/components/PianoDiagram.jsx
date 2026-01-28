import { pianoChordNotes, parseNote, getSemitone } from '../data/pianoNotes';
import { pianoAudio } from '../audio/pianoAudio';
import PianoPlayButton from './PianoPlayButton';
import './PianoDiagram.css';

function PianoDiagram({ chord }) {
  if (!chord) {
    return (
      <div className="piano-diagram-container empty">
        <div className="empty-state">
          <div className="piano-icon">🎹</div>
          <p>Select a chord to see the piano keys</p>
        </div>
      </div>
    );
  }

  const { key, fullName } = chord;
  const notes = pianoChordNotes[key] || [];

  const startOctave = 4;
  const numOctaves = 2;
  const whiteKeys = [];
  const blackKeys = [];

  const whiteKeyNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const blackKeyNotes = ['C#', 'D#', null, 'F#', 'G#', 'A#', null];

  for (let octave = startOctave; octave < startOctave + numOctaves; octave++) {
    whiteKeyNotes.forEach((note, index) => {
      const noteStr = `${note}${octave}`;
      const isActive = notes.some(n => {
        const parsed = parseNote(n);
        if (!parsed) return false;
        const noteSemitone = getSemitone(n);
        const keySemitone = getSemitone(noteStr);
        return noteSemitone === keySemitone && parsed.octave === octave;
      });
      whiteKeys.push({
        note: noteStr,
        displayNote: note,
        octave,
        index: (octave - startOctave) * 7 + index,
        isActive,
      });
    });
  }

  for (let octave = startOctave; octave < startOctave + numOctaves; octave++) {
    blackKeyNotes.forEach((note, index) => {
      if (!note) return;
      const noteStr = `${note}${octave}`;
      const isActive = notes.some(n => {
        const parsed = parseNote(n);
        if (!parsed) return false;
        const noteSemitone = getSemitone(n);
        const keySemitone = getSemitone(noteStr);
        return noteSemitone === keySemitone && parsed.octave === octave;
      });
      blackKeys.push({
        note: noteStr,
        displayNote: note,
        octave,
        whiteKeyIndex: (octave - startOctave) * 7 + index,
        isActive,
      });
    });
  }

  const handleKeyClick = (noteStr) => {
    pianoAudio.playSingleNote(noteStr);
  };

  const whiteKeyWidth = 40;
  const whiteKeyHeight = 150;
  const blackKeyWidth = 24;
  const blackKeyHeight = 95;
  const totalWidth = whiteKeys.length * whiteKeyWidth;

  return (
    <div className="piano-diagram-container">
      <h2 className="chord-name">{fullName}</h2>

      <PianoPlayButton notes={notes} />

      <div className="piano-wrapper">
        <svg
          viewBox={`0 0 ${totalWidth} ${whiteKeyHeight + 20}`}
          className="piano-svg"
          aria-label={`${fullName} piano chord diagram`}
        >
          {whiteKeys.map((keyData, idx) => (
            <g
              key={`white-${idx}`}
              className="clickable-key"
              onClick={() => handleKeyClick(keyData.note)}
            >
              <rect
                x={idx * whiteKeyWidth}
                y={0}
                width={whiteKeyWidth - 2}
                height={whiteKeyHeight}
                rx={4}
                className={`white-key ${keyData.isActive ? 'active' : ''}`}
              />
              {keyData.isActive && (
                <circle
                  cx={idx * whiteKeyWidth + whiteKeyWidth / 2 - 1}
                  cy={whiteKeyHeight - 25}
                  r={12}
                  className="key-marker"
                />
              )}
              <text
                x={idx * whiteKeyWidth + whiteKeyWidth / 2 - 1}
                y={whiteKeyHeight + 15}
                className="key-label"
              >
                {keyData.displayNote}
                {keyData.displayNote === 'C' && <tspan className="octave-num">{keyData.octave}</tspan>}
              </text>
            </g>
          ))}

          {blackKeys.map((keyData, idx) => {
            const xPos = keyData.whiteKeyIndex * whiteKeyWidth + whiteKeyWidth - blackKeyWidth / 2 - 1;
            return (
              <g
                key={`black-${idx}`}
                className="clickable-key"
                onClick={() => handleKeyClick(keyData.note)}
              >
                <rect
                  x={xPos}
                  y={0}
                  width={blackKeyWidth}
                  height={blackKeyHeight}
                  rx={3}
                  className={`black-key ${keyData.isActive ? 'active' : ''}`}
                />
                {keyData.isActive && (
                  <circle
                    cx={xPos + blackKeyWidth / 2}
                    cy={blackKeyHeight - 20}
                    r={10}
                    className="key-marker black-marker"
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="click-hint">
        <span>👆 Click on any key to hear it</span>
      </div>

      <div className="notes-display">
        <h4>Notes in this chord:</h4>
        <div className="notes-list">
          {notes.map((note, idx) => (
            <span
              key={idx}
              className="note-badge clickable-badge"
              onClick={() => handleKeyClick(note)}
            >
              {note}
            </span>
          ))}
        </div>
      </div>

      <div className="piano-tips">
        <h4>Tips:</h4>
        <ul>
          <li>
            <span className="tip-icon">●</span> Highlighted keys show which notes to play
          </li>
          <li>
            <span className="tip-icon">👆</span> Click any key or note badge to hear it
          </li>
          {notes.length > 4 && (
            <li>
              <span className="tip-icon">✋</span> You may need both hands for this chord
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

export default PianoDiagram;
