import { useState, useMemo } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ChordSelector from './components/ChordSelector';
import ChordDiagram from './components/ChordDiagram';
import PianoDiagram from './components/PianoDiagram';
import UkuleleDiagram from './components/UkuleleDiagram';
import InstrumentToggle from './components/InstrumentToggle';
import ChordSequencer from './components/ChordSequencer';
import TabNavigation from './components/TabNavigation';
import Tuner from './components/Tuner';
import { chords, chordCategories } from './data/chords';
import { ukuleleChords } from './data/ukuleleChords';
import './App.css';

function ChordLibrary() {
  const [selectedChordKey, setSelectedChordKey] = useState(null);
  const [instrument, setInstrument] = useState('guitar');

  const currentChords = useMemo(() => {
    if (instrument === 'ukulele') {
      return ukuleleChords;
    }
    return chords;
  }, [instrument]);

  const selectedChord = useMemo(() => {
    if (!selectedChordKey) return null;
    const chord = currentChords[selectedChordKey];
    if (chord) {
      return { key: selectedChordKey, ...chord };
    }
    return null;
  }, [selectedChordKey, currentChords]);

  const handleChordSelect = (chord) => {
    setSelectedChordKey(chord.key);
  };

  const handleInstrumentChange = (newInstrument) => {
    setInstrument(newInstrument);
    if (selectedChordKey) {
      const newChords = newInstrument === 'ukulele' ? ukuleleChords : chords;
      if (!newChords[selectedChordKey]) {
        setSelectedChordKey(null);
      }
    }
  };

  const renderDiagram = () => {
    switch (instrument) {
      case 'guitar':
        return <ChordDiagram chord={selectedChord} />;
      case 'ukulele':
        return <UkuleleDiagram chord={selectedChord} />;
      case 'piano':
        const pianoChord = selectedChordKey
          ? { key: selectedChordKey, ...chords[selectedChordKey] }
          : null;
        return <PianoDiagram chord={pianoChord} />;
      default:
        return <ChordDiagram chord={selectedChord} />;
    }
  };

  const getTip = () => {
    switch (instrument) {
      case 'guitar':
        return 'Tip: Click on any chord to see fingering, or drag to the sequencer to build a progression';
      case 'ukulele':
        return 'Tip: Click to view chords, drag to sequencer to create progressions (G-C-E-A tuning)';
      case 'piano':
        return 'Tip: Click any chord or key to hear it, drag chords to build a sequence';
      default:
        return '';
    }
  };

  return (
    <>
      <div className="library-header">
        <InstrumentToggle
          instrument={instrument}
          onInstrumentChange={handleInstrumentChange}
        />
      </div>

      <main className="app-main">
        <div className="selector-panel">
          <ChordSelector
            selectedChord={selectedChord}
            onChordSelect={handleChordSelect}
            chords={currentChords}
            chordCategories={chordCategories}
          />
        </div>
        <div className="diagram-panel">
          {renderDiagram()}
        </div>
      </main>

      <footer className="app-footer">
        <p>{getTip()}</p>
      </footer>
    </>
  );
}

function TunerPage() {
  return (
    <main className="tuner-page">
      <Tuner />
    </main>
  );
}

function SequencerPage() {
  return (
    <main className="sequencer-page">
      <ChordSequencer />
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="app-header">
          <h1>🎸 TuneMate</h1>
          <p className="subtitle">Your complete musical companion</p>
          <TabNavigation />
        </header>

        <Routes>
          <Route path="/" element={<ChordLibrary />} />
          <Route path="/sequencer" element={<SequencerPage />} />
          <Route path="/tuner" element={<TunerPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
