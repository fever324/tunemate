import { useState } from 'react';
import { pianoAudio } from '../audio/pianoAudio';
import './PlayButton.css';

function PianoPlayButton({ notes, disabled = false }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playMode, setPlayMode] = useState('chord');

  const handlePlay = () => {
    if (disabled || !notes || notes.length === 0) return;

    setIsPlaying(true);

    if (playMode === 'chord') {
      pianoAudio.playChord(notes, 'chord');
    } else {
      pianoAudio.playArpeggio(notes, 0.25);
    }

    setTimeout(() => {
      setIsPlaying(false);
    }, playMode === 'chord' ? 500 : 1500);
  };

  const toggleMode = () => {
    setPlayMode(playMode === 'chord' ? 'arpeggio' : 'chord');
  };

  return (
    <div className="play-controls">
      <button
        className={`play-button piano-play ${isPlaying ? 'playing' : ''}`}
        onClick={handlePlay}
        disabled={disabled || isPlaying}
        title={`Play chord (${playMode})`}
      >
        <span className="play-icon">{isPlaying ? '🔊' : '▶️'}</span>
        <span className="play-label">{isPlaying ? 'Playing...' : 'Play'}</span>
      </button>
      <button
        className={`mode-button ${playMode}`}
        onClick={toggleMode}
        title={playMode === 'chord' ? 'Switch to arpeggio' : 'Switch to chord'}
      >
        {playMode === 'chord' ? '🎹 Chord' : '🎵 Arpeggio'}
      </button>
    </div>
  );
}

export default PianoPlayButton;
