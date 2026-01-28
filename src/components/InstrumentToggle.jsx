import './InstrumentToggle.css';

function InstrumentToggle({ instrument, onInstrumentChange }) {
  return (
    <div className="instrument-toggle">
      <button
        className={`toggle-btn ${instrument === 'guitar' ? 'active' : ''}`}
        onClick={() => onInstrumentChange('guitar')}
      >
        <span className="toggle-icon">🎸</span>
        <span className="toggle-label">Guitar</span>
      </button>
      <button
        className={`toggle-btn ${instrument === 'ukulele' ? 'active' : ''}`}
        onClick={() => onInstrumentChange('ukulele')}
      >
        <span className="toggle-icon">🪕</span>
        <span className="toggle-label">Ukulele</span>
      </button>
      <button
        className={`toggle-btn ${instrument === 'piano' ? 'active' : ''}`}
        onClick={() => onInstrumentChange('piano')}
      >
        <span className="toggle-icon">🎹</span>
        <span className="toggle-label">Piano</span>
      </button>
    </div>
  );
}

export default InstrumentToggle;
