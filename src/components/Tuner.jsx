import { useState, useEffect, useRef, useCallback } from 'react';
import { pitchDetector, frequencyToNote, findClosestString, TUNINGS } from '../audio/pitchDetector';
import { guitarAudio } from '../audio/guitarAudio';
import { ukuleleAudio } from '../audio/ukuleleAudio';
import { bassAudio } from '../audio/bassAudio';
import './Tuner.css';

function Tuner() {
  const [isListening, setIsListening] = useState(false);
  const [frequency, setFrequency] = useState(null);
  const [noteInfo, setNoteInfo] = useState(null);
  const [closestString, setClosestString] = useState(null);
  const [instrument, setInstrument] = useState('guitar');
  const [volume, setVolume] = useState(0);
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState(null);
  const [playingString, setPlayingString] = useState(null);
  const animationRef = useRef(null);

  const tuning = TUNINGS[instrument];

  const getAudioEngine = useCallback(() => {
    switch (instrument) {
      case 'guitar':
        return guitarAudio;
      case 'ukulele':
        return ukuleleAudio;
      case 'bass':
        return bassAudio;
      default:
        return guitarAudio;
    }
  }, [instrument]);

  const playReferenceTone = useCallback((freq, stringIndex) => {
    const audioEngine = getAudioEngine();
    audioEngine.init();
    
    setPlayingString(stringIndex);
    
    const currentTime = audioEngine.audioContext.currentTime;
    const duration = instrument === 'bass' ? 2.5 : instrument === 'ukulele' ? 1.5 : 2.0;
    audioEngine.playString(freq, currentTime, duration);
    
    setTimeout(() => {
      setPlayingString(null);
    }, duration * 1000);
  }, [getAudioEngine, instrument]);

  const startTuner = async () => {
    setError(null);
    const success = await pitchDetector.startListening();
    if (success) {
      setIsListening(true);
    } else {
      setError('Could not access microphone. Please check permissions.');
    }
  };

  const stopTuner = () => {
    pitchDetector.stopListening();
    setIsListening(false);
    setFrequency(null);
    setNoteInfo(null);
    setClosestString(null);
    setVolume(0);
  };

  const updatePitch = useCallback(() => {
    if (!isListening) return;

    const detectedFreq = pitchDetector.detectPitch();
    const vol = pitchDetector.getVolume();
    const conf = pitchDetector.getConfidence();

    setVolume(vol);
    setConfidence(conf);

    if (detectedFreq) {
      setFrequency(detectedFreq);
      setNoteInfo(frequencyToNote(detectedFreq));
      setClosestString(findClosestString(detectedFreq, tuning));
    } else if (vol < 0.01) {
      // Only clear when truly silent
      setFrequency(null);
      setNoteInfo(null);
      setClosestString(null);
    }

    animationRef.current = requestAnimationFrame(updatePitch);
  }, [isListening, tuning]);

  useEffect(() => {
    if (isListening) {
      animationRef.current = requestAnimationFrame(updatePitch);
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isListening, updatePitch]);

  useEffect(() => {
    return () => {
      pitchDetector.stopListening();
    };
  }, []);

  const getCentsIndicator = (cents) => {
    if (cents === undefined || cents === null) return 50;
    // Clamp cents to -50 to +50 range for visual
    const clampedCents = Math.max(-50, Math.min(50, cents));
    return 50 + clampedCents;
  };

  const getTuningStatus = (cents) => {
    if (cents === undefined || cents === null) return 'waiting';
    if (Math.abs(cents) < 5) return 'in-tune';
    if (Math.abs(cents) < 15) return 'close';
    return 'out-of-tune';
  };

  return (
    <div className="tuner-container">
      <div className="tuner-header">
        <h1>🎯 Instrument Tuner</h1>
        <p className="tuner-subtitle">Tune your instrument using your device's microphone</p>
      </div>

      <div className="instrument-selector">
        {Object.entries(TUNINGS).map(([key, value]) => (
          <button
            key={key}
            className={`instrument-btn ${instrument === key ? 'active' : ''}`}
            onClick={() => setInstrument(key)}
          >
            {key === 'guitar' && '🎸'}
            {key === 'ukulele' && '🪕'}
            {key === 'bass' && '🎸'}
            <span>{value.name}</span>
          </button>
        ))}
      </div>

      <div className="tuner-main">
        <div className={`tuner-display ${getTuningStatus(closestString?.cents)}`}>
          <div className="note-display">
            {noteInfo ? (
              <>
                <span className="detected-note">{noteInfo.note}</span>
                <span className="detected-octave">{noteInfo.octave}</span>
              </>
            ) : (
              <span className="no-signal">—</span>
            )}
          </div>

          <div className="frequency-display">
            {frequency ? `${frequency.toFixed(1)} Hz` : 'Play a note'}
          </div>

          <div className="cents-meter">
            <div className="cents-labels">
              <span>♭ Flat</span>
              <span>In Tune</span>
              <span>Sharp ♯</span>
            </div>
            <div className="cents-track">
              <div className="cents-markers">
                {[-50, -25, 0, 25, 50].map(mark => (
                  <div key={mark} className={`marker ${mark === 0 ? 'center' : ''}`} />
                ))}
              </div>
              <div
                className={`cents-indicator ${getTuningStatus(closestString?.cents)}`}
                style={{ left: `${getCentsIndicator(closestString?.cents)}%` }}
              />
            </div>
            <div className="cents-value">
              {closestString?.cents !== undefined ? (
                <span className={closestString.cents > 0 ? 'sharp' : closestString.cents < 0 ? 'flat' : ''}>
                  {closestString.cents > 0 ? '+' : ''}{closestString.cents} cents
                </span>
              ) : (
                <span className="muted">—</span>
              )}
            </div>
          </div>
        </div>

        <div className="meters-container">
          <div className="volume-meter">
            <div className="meter-label">Input Level</div>
            <div className="volume-bar">
              <div
                className="volume-fill"
                style={{ width: `${Math.min(volume * 500, 100)}%` }}
              />
            </div>
          </div>

          <div className="confidence-meter">
            <div className="meter-label">Signal Stability</div>
            <div className="confidence-bar">
              <div
                className={`confidence-fill ${confidence > 0.8 ? 'stable' : confidence > 0.4 ? 'detecting' : ''}`}
                style={{ width: `${confidence * 100}%` }}
              />
            </div>
          </div>
        </div>

        <button
          className={`tuner-toggle ${isListening ? 'listening' : ''}`}
          onClick={isListening ? stopTuner : startTuner}
        >
          {isListening ? (
            <>
              <span className="pulse-dot" />
              Stop Tuning
            </>
          ) : (
            'Start Tuning'
          )}
        </button>

        {error && (
          <div className="tuner-error">
            <span>⚠️</span> {error}
          </div>
        )}
      </div>

      <div className="string-reference">
        <h3>String Reference <span className="click-hint">(click to play)</span></h3>
        <div className="strings-grid">
          {tuning.strings.map((string, index) => (
            <div
              key={index}
              className={`string-item ${closestString?.index === index ? 'active' : ''} ${playingString === index ? 'playing' : ''}`}
              onClick={() => playReferenceTone(string.frequency, index)}
            >
              <span className="string-number">{index + 1}</span>
              <span className="string-note">{string.display}</span>
              <span className="string-freq">{string.frequency.toFixed(1)} Hz</span>
              {playingString === index && <span className="playing-icon">🔊</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="tuner-tips">
        <h3>Tips for Better Tuning</h3>
        <ul>
          <li>🔇 Find a quiet environment for best results</li>
          <li>🎵 Pluck one string at a time clearly</li>
          <li>🎯 The center means you're in tune</li>
          <li>⬅️ Left means flat (tune up) • Right means sharp (tune down) ➡️</li>
        </ul>
      </div>
    </div>
  );
}

export default Tuner;
