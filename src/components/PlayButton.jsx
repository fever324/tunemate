import { useState } from 'react';
import { guitarAudio } from '../audio/guitarAudio';
import './PlayButton.css';

function PlayButton({ frets, disabled = false }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playMode, setPlayMode] = useState('strum'); // 'strum' or 'arpeggio'

  const handlePlay = () => {
    if (disabled || !frets) return;

    setIsPlaying(true);

    if (playMode === 'strum') {
      guitarAudio.playChord(frets, 'medium');
    } else {
      guitarAudio.playArpeggio(frets, 0.2);
    }

    // Reset playing state after sound duration
    setTimeout(() => {
      setIsPlaying(false);
    }, playMode === 'strum' ? 500 : 1500);
  };

  const toggleMode = () => {
    setPlayMode(playMode === 'strum' ? 'arpeggio' : 'strum');
  };

  return (
    <div className="play-controls">
      <button
        className={`play-button ${isPlaying ? 'playing' : ''}`}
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
        title={playMode === 'strum' ? 'Switch to arpeggio' : 'Switch to strum'}
      >
        {playMode === 'strum' ? '🎸 Strum' : '🎵 Arpeggio'}
      </button>
    </div>
  );
}

export default PlayButton;
