import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { guitarAudio } from '../audio/guitarAudio';
import { ukuleleAudio } from '../audio/ukuleleAudio';
import { pianoAudio } from '../audio/pianoAudio';
import { pianoChordNotes } from '../data/pianoNotes';
import { chords as guitarChords } from '../data/chords';
import { ukuleleChords } from '../data/ukuleleChords';
import './ChordSequencer.css';

const INSTRUMENTS = [
  { id: 'guitar', name: 'Guitar', icon: '🎸' },
  { id: 'ukulele', name: 'Ukulele', icon: '🪕' },
  { id: 'piano', name: 'Piano', icon: '🎹' },
];

function getChordsByInstrument(instrument) {
  switch (instrument) {
    case 'ukulele':
      return ukuleleChords;
    case 'piano':
    case 'guitar':
    default:
      return guitarChords;
  }
}

function TrackRow({
  track,
  trackIndex,
  onUpdateTrack,
  onRemoveTrack,
  currentBeat,
  isPlaying,
  repeats,
  totalTracks
}) {
  const [isDraggingOverAdd, setIsDraggingOverAdd] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [selectedBlockIndex, setSelectedBlockIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);
  const nextIdRef = useRef(track.sequence.length + 1);

  const allChords = useMemo(() => getChordsByInstrument(track.instrument), [track.instrument]);

  const filteredChords = Object.entries(allChords).filter(([key, chord]) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      key.toLowerCase().includes(query) ||
      chord.name.toLowerCase().includes(query) ||
      (chord.category && chord.category.toLowerCase().includes(query))
    );
  });

  const handleInstrumentChange = (newInstrument) => {
    onUpdateTrack(trackIndex, {
      ...track,
      instrument: newInstrument,
      sequence: track.sequence.map(s => ({ ...s, chordKey: null }))
    });
  };

  const handleDrop = (e, index) => {
    e.preventDefault();
    const chordKey = e.dataTransfer.getData('chordKey');
    if (chordKey && allChords[chordKey]) {
      const newSequence = [...track.sequence];
      newSequence[index] = { ...newSequence[index], chordKey };
      onUpdateTrack(trackIndex, { ...track, sequence: newSequence });
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const removeChord = (index) => {
    const newSequence = [...track.sequence];
    newSequence[index] = { ...newSequence[index], chordKey: null };
    onUpdateTrack(trackIndex, { ...track, sequence: newSequence });
  };

  const removeBlock = (index) => {
    if (track.sequence.length <= 1) return;
    const newSequence = track.sequence.filter((_, i) => i !== index);
    onUpdateTrack(trackIndex, { ...track, sequence: newSequence });
  };

  const addBlock = (chordKey = null) => {
    const newSequence = [...track.sequence, { id: nextIdRef.current++, chordKey }];
    onUpdateTrack(trackIndex, { ...track, sequence: newSequence });
  };

  const handleDropOnAdd = (e) => {
    e.preventDefault();
    setIsDraggingOverAdd(false);
    const chordKey = e.dataTransfer.getData('chordKey');
    if (chordKey && allChords[chordKey]) {
      addBlock(chordKey);
    }
  };

  const toggleMute = () => {
    onUpdateTrack(trackIndex, { ...track, muted: !track.muted });
  };

  const openPalette = (index = null) => {
    setSelectedBlockIndex(index);
    setShowPalette(true);
    setSearchQuery('');
    setTimeout(() => searchInputRef.current?.focus(), 50);
  };

  const closePalette = () => {
    setShowPalette(false);
    setSearchQuery('');
    setSelectedBlockIndex(null);
  };

  const selectChordFromPalette = (chordKey) => {
    if (selectedBlockIndex !== null) {
      const newSequence = [...track.sequence];
      newSequence[selectedBlockIndex] = { ...newSequence[selectedBlockIndex], chordKey };
      onUpdateTrack(trackIndex, { ...track, sequence: newSequence });
    } else {
      addBlock(chordKey);
    }
    closePalette();
  };

  const getChordDisplay = (chordKey) => {
    if (!chordKey || !allChords[chordKey]) return null;
    return allChords[chordKey].name;
  };

  const currentBlockIndex = isPlaying ? Math.floor(currentBeat / repeats) % track.sequence.length : -1;
  const currentBeatInBlock = isPlaying ? (currentBeat % repeats) + 1 : 0;

  return (
    <div className={`track-row ${track.muted ? 'muted' : ''}`}>
      <div className="track-controls">
        <div className="track-header">
          <span className="track-number">Track {trackIndex + 1}</span>
          <select
            className="track-instrument-select"
            value={track.instrument}
            onChange={(e) => handleInstrumentChange(e.target.value)}
          >
            {INSTRUMENTS.map(inst => (
              <option key={inst.id} value={inst.id}>
                {inst.icon} {inst.name}
              </option>
            ))}
          </select>
        </div>
        <div className="track-actions">
          <button
            className={`track-mute-btn ${track.muted ? 'muted' : ''}`}
            onClick={toggleMute}
            title={track.muted ? 'Unmute' : 'Mute'}
          >
            {track.muted ? '🔇' : '🔊'}
          </button>
          {totalTracks > 1 && (
            <button
              className="track-remove-btn"
              onClick={() => onRemoveTrack(trackIndex)}
              title="Remove track"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="track-sequence">
        {track.sequence.map((block, index) => (
          <div
            key={block.id}
            className={`sequence-block ${block.chordKey ? 'has-chord' : 'empty'} ${currentBlockIndex === index && isPlaying ? 'playing' : ''}`}
            onDrop={(e) => handleDrop(e, index)}
            onDragOver={handleDragOver}
            onClick={() => openPalette(index)}
          >
            <div className="block-number">{index + 1}</div>
            {currentBlockIndex === index && isPlaying && (
              <div className="beat-indicator">
                {currentBeatInBlock}/{repeats}
              </div>
            )}
            {block.chordKey ? (
              <div className="block-content">
                <span className="chord-label">{getChordDisplay(block.chordKey)}</span>
                <button
                  className="remove-chord-btn"
                  onClick={(e) => { e.stopPropagation(); removeChord(index); }}
                  title="Remove chord"
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="drop-hint">
                <span>+</span>
              </div>
            )}
            {track.sequence.length > 1 && (
              <button
                className="remove-block-btn"
                onClick={(e) => { e.stopPropagation(); removeBlock(index); }}
                title="Remove block"
              >
                −
              </button>
            )}
          </div>
        ))}

        <button
          className={`add-block-btn ${isDraggingOverAdd ? 'drag-over' : ''}`}
          onClick={() => openPalette(null)}
          onDrop={handleDropOnAdd}
          onDragOver={handleDragOver}
          onDragEnter={(e) => { e.preventDefault(); setIsDraggingOverAdd(true); }}
          onDragLeave={(e) => { e.preventDefault(); setIsDraggingOverAdd(false); }}
          title="Add block"
        >
          <span>+</span>
        </button>
      </div>

      {showPalette && (
        <div className="chord-palette-overlay" onClick={closePalette}>
          <div className="chord-palette" onClick={(e) => e.stopPropagation()}>
            <div className="palette-header">
              <h4>
                {selectedBlockIndex !== null
                  ? `Set Chord for Block ${selectedBlockIndex + 1}`
                  : 'Add New Chord'}
                <span className="palette-instrument">({INSTRUMENTS.find(i => i.id === track.instrument)?.name})</span>
              </h4>
              <button className="palette-close" onClick={closePalette}>✕</button>
            </div>
            <div className="palette-search">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search chords... (e.g., Am, major, 7th)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') closePalette();
                  if (e.key === 'Enter' && filteredChords.length > 0) {
                    selectChordFromPalette(filteredChords[0][0]);
                  }
                }}
              />
            </div>
            <div className="palette-chords">
              {filteredChords.length === 0 ? (
                <div className="no-results">No chords found</div>
              ) : (
                filteredChords.slice(0, 50).map(([key, chord]) => (
                  <button
                    key={key}
                    className="palette-chord-btn"
                    onClick={() => selectChordFromPalette(key)}
                  >
                    {chord.name}
                  </button>
                ))
              )}
            </div>
            {filteredChords.length > 50 && (
              <div className="palette-more">
                Showing 50 of {filteredChords.length} results. Type to narrow down.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ChordSequencer() {
  const [tracks, setTracks] = useState([
    {
      id: 1,
      instrument: 'guitar',
      muted: false,
      sequence: [
        { id: 1, chordKey: null },
        { id: 2, chordKey: null },
        { id: 3, chordKey: null },
        { id: 4, chordKey: null },
      ]
    }
  ]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const [bpm, setBpm] = useState(120);
  const [loop, setLoop] = useState(false);
  const [repeats, setRepeats] = useState(4);
  const [repeatsInput, setRepeatsInput] = useState('4');
  const [songName, setSongName] = useState('');
  const [isFetchingSong, setIsFetchingSong] = useState(false);
  const [songError, setSongError] = useState('');
  const playIntervalRef = useRef(null);
  const nextTrackIdRef = useRef(2);

  const fetchSongChords = useCallback(async () => {
    const trimmed = songName.trim();
    if (!trimmed) return;

    setIsFetchingSong(true);
    setSongError('');
    try {
      const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const baseUrl = isDev
        ? '/api/chords'
        : 'https://chord-generator-api.onrender.com/chords';
      const res = await fetch(
        `${baseUrl}?song_name=${encodeURIComponent(trimmed)}`
      );
      if (!res.ok) throw new Error(`API returned ${res.status}`);
      const data = await res.json();
      const chords = data.Chords;
      if (!Array.isArray(chords) || chords.length === 0) {
        setSongError('No chords found for this song.');
        return;
      }

      // Populate the first track with the returned chords
      setTracks(prev => {
        const newTracks = [...prev];
        const firstTrack = newTracks[0];
        const instrument = firstTrack.instrument;
        const allChords = getChordsByInstrument(instrument);

        const newSequence = chords.map((chordKey, i) => ({
          id: i + 1,
          chordKey: allChords[chordKey] ? chordKey : null,
        }));

        const unmatched = chords.filter(c => !allChords[c]);

        newTracks[0] = { ...firstTrack, sequence: newSequence };

        if (unmatched.length > 0) {
          setSongError(`Some chords not found for ${instrument}: ${unmatched.join(', ')}`);
        }

        return newTracks;
      });
    } catch (err) {
      setSongError(err.message || 'Failed to fetch chords.');
    } finally {
      setIsFetchingSong(false);
    }
  }, [songName]);

  const playChordForTrack = useCallback((track, chordKey) => {
    if (!chordKey || track.muted) return;

    const allChords = getChordsByInstrument(track.instrument);
    const chord = allChords[chordKey];
    if (!chord) return;

    switch (track.instrument) {
      case 'guitar':
        guitarAudio.playChord(chord.frets, 'fast');
        break;
      case 'ukulele':
        ukuleleAudio.playChord(chord.frets, 'fast');
        break;
      case 'piano':
        const notes = pianoChordNotes[chordKey];
        if (notes) {
          pianoAudio.playChord(notes, 'chord');
        }
        break;
      default:
        break;
    }
  }, []);

  const stopPlayback = useCallback(() => {
    if (playIntervalRef.current) {
      clearInterval(playIntervalRef.current);
      playIntervalRef.current = null;
    }
    setIsPlaying(false);
    setCurrentBeat(0);
  }, []);

  const startPlayback = useCallback(() => {
    const maxSequenceLength = Math.max(...tracks.map(t => t.sequence.length));
    if (maxSequenceLength === 0) return;

    const hasAnyChords = tracks.some(t =>
      !t.muted && t.sequence.some(s => s.chordKey !== null)
    );
    if (!hasAnyChords) return;

    setIsPlaying(true);
    setCurrentBeat(0);
    const intervalMs = (60 / bpm) * 1000;
    let beat = 0;
    const totalBeats = maxSequenceLength * repeats;

    const playNext = () => {
      setCurrentBeat(beat);
      const blockIndex = Math.floor(beat / repeats);

      tracks.forEach(track => {
        if (track.muted) return;
        const block = track.sequence[blockIndex % track.sequence.length];
        if (block?.chordKey) {
          playChordForTrack(track, block.chordKey);
        }
      });

      beat++;

      if (beat >= totalBeats) {
        if (loop) {
          beat = 0;
        } else {
          stopPlayback();
        }
      }
    };

    playNext();
    playIntervalRef.current = setInterval(playNext, intervalMs);
  }, [tracks, bpm, loop, repeats, playChordForTrack, stopPlayback]);

  useEffect(() => {
    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, []);

  const addTrack = () => {
    setTracks(prev => [...prev, {
      id: nextTrackIdRef.current++,
      instrument: 'piano',
      muted: false,
      sequence: [
        { id: 1, chordKey: null },
        { id: 2, chordKey: null },
        { id: 3, chordKey: null },
        { id: 4, chordKey: null },
      ]
    }]);
  };

  const removeTrack = (index) => {
    if (tracks.length <= 1) return;
    setTracks(prev => prev.filter((_, i) => i !== index));
  };

  const updateTrack = (index, newTrack) => {
    setTracks(prev => {
      const newTracks = [...prev];
      newTracks[index] = newTrack;
      return newTracks;
    });
  };

  const clearAll = () => {
    stopPlayback();
    setTracks(prev => prev.map(track => ({
      ...track,
      sequence: track.sequence.map(s => ({ ...s, chordKey: null }))
    })));
  };

  const totalChords = tracks.reduce(
    (sum, track) => sum + track.sequence.filter(s => s.chordKey).length,
    0
  );

  return (
    <div className="chord-sequencer multi-track">
      <div className="sequencer-header">
        <h3>🎼 Multi-Track Sequencer</h3>
        <p className="sequencer-hint">Create layered chord progressions with multiple instruments</p>
      </div>

      <div className="sequencer-controls">
        <button
          className={`control-btn play-btn ${isPlaying ? 'playing' : ''}`}
          onClick={isPlaying ? stopPlayback : startPlayback}
        >
          {isPlaying ? '⏹ Stop' : '▶ Play'}
        </button>

        <div className="bpm-control">
          <label>BPM:</label>
          <input
            type="range"
            min="40"
            max="200"
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
          />
          <span className="bpm-value">{bpm}</span>
        </div>

        <div className="repeat-control">
          <label>Repeats:</label>
          <input
            type="number"
            min="1"
            max="16"
            value={repeatsInput}
            onChange={(e) => setRepeatsInput(e.target.value)}
            onBlur={(e) => {
              const val = Number(e.target.value);
              if (isNaN(val) || val < 1) {
                setRepeats(1);
                setRepeatsInput('1');
              } else if (val > 16) {
                setRepeats(16);
                setRepeatsInput('16');
              } else {
                setRepeats(val);
                setRepeatsInput(String(val));
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.target.blur();
              }
            }}
          />
        </div>

        <button
          className={`control-btn loop-btn ${loop ? 'active' : ''}`}
          onClick={() => setLoop(!loop)}
          title="Toggle loop"
        >
          🔁 {loop ? 'On' : 'Off'}
        </button>

        <button className="control-btn clear-btn" onClick={clearAll}>
          🗑 Clear All
        </button>
      </div>

      <div className="song-search">
        <div className="song-search-input-group">
          <input
            type="text"
            className="song-search-input"
            placeholder="Enter song name (e.g., Yesterday)"
            value={songName}
            onChange={(e) => setSongName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') fetchSongChords();
            }}
            disabled={isFetchingSong}
          />
          <button
            className="control-btn song-search-btn"
            onClick={fetchSongChords}
            disabled={isFetchingSong || !songName.trim()}
          >
            {isFetchingSong ? 'Loading...' : 'Get Chords'}
          </button>
        </div>
        {songError && <div className="song-search-error">{songError}</div>}
      </div>

      <div className="tracks-container">
        {tracks.map((track, index) => (
          <TrackRow
            key={track.id}
            track={track}
            trackIndex={index}
            onUpdateTrack={updateTrack}
            onRemoveTrack={removeTrack}
            currentBeat={currentBeat}
            isPlaying={isPlaying}
            repeats={repeats}
            totalTracks={tracks.length}
          />
        ))}

        <button className="add-track-btn" onClick={addTrack}>
          <span>+ Add Track</span>
        </button>
      </div>

      <div className="sequencer-footer">
        <span className="track-count">{tracks.length} track{tracks.length !== 1 ? 's' : ''}</span>
        <span className="chord-count">{totalChords} chord{totalChords !== 1 ? 's' : ''} loaded</span>
      </div>
    </div>
  );
}

export default ChordSequencer;
