import { useState } from 'react';
import { ukuleleAudio } from '../audio/ukuleleAudio';
import './PlayButton.css';

function UkulelePlayButton({ frets, disabled = false }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playMode, setPlayMode] = useState('strum');

  const handlePlay = () => {
    if (disabled || !frets) return;

    setIsPlaying(true);

    if (playMode === 'strum') {
      ukuleleAudio.playChord(frets, 'medium');
    } else {
      ukuleleAudio.playArpeggio(frets, 0.18);
    }

    setTimeout(() => {
      setIsPlaying(false);
    }, playMode === 'strum' ? 400 : 1200);
  };

  const toggleMode = () => {
    setPlayMode(playMode === 'strum' ? 'arpeggio' : 'strum');
  };

  return (
    <div className="play-controls">
      <button
        className={`play-button ukulele-play ${isPlaying ? 'playing' : ''}`}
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
        {playMode === 'strum' ? '🪕 Strum' : '🎵 Arpeggio'}
      </button>
    </div>
  );
}

export default UkulelePlayButton;
