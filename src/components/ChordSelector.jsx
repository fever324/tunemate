import { useState } from 'react';
import { chordCategories } from '../data/chords';
import './ChordSelector.css';

function ChordSelector({ selectedChord, onChordSelect, chords }) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredChords = Object.entries(chords).reduce((acc, [key, chord]) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matches =
        key.toLowerCase().includes(query) ||
        chord.name.toLowerCase().includes(query) ||
        (chord.fullName && chord.fullName.toLowerCase().includes(query)) ||
        (chord.category && chord.category.toLowerCase().includes(query));
      if (!matches) return acc;
    }

    const category = chord.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push({ key, ...chord });
    return acc;
  }, {});

  const totalResults = Object.values(filteredChords).reduce((sum, arr) => sum + arr.length, 0);

  const handleDragStart = (e, chordKey) => {
    e.dataTransfer.setData('chordKey', chordKey);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  return (
    <div className="chord-selector">
      <h2>Select a Chord</h2>
      <p className="drag-hint">💡 Drag chords to the sequencer below</p>

      <div className="chord-search">
        <input
          type="text"
          placeholder="Search chords... (e.g., Am, major, 7th, jazz)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button className="search-clear" onClick={clearSearch}>✕</button>
        )}
      </div>

      {searchQuery && (
        <div className="search-results-info">
          Found {totalResults} chord{totalResults !== 1 ? 's' : ''}
        </div>
      )}

      {Object.entries(chordCategories).map(([categoryKey, categoryName]) => {
        const categoryChords = filteredChords[categoryKey];
        if (!categoryChords || categoryChords.length === 0) return null;

        return (
          <div key={categoryKey} className="chord-category">
            <h3 className="category-title">{categoryName}</h3>
            <div className="chord-buttons">
              {categoryChords.map((chord) => (
                <button
                  key={chord.key}
                  className={`chord-button ${selectedChord?.key === chord.key ? 'selected' : ''}`}
                  onClick={() => onChordSelect({ key: chord.key, ...chord })}
                  draggable
                  onDragStart={(e) => handleDragStart(e, chord.key)}
                  title={`${chord.fullName} - Click to view, drag to sequencer`}
                >
                  {chord.name}
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {searchQuery && totalResults === 0 && (
        <div className="no-search-results">
          No chords found for "{searchQuery}"
        </div>
      )}
    </div>
  );
}

export default ChordSelector;
