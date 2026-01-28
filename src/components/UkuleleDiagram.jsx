import { ukuleleFingerNames, ukuleleStringNames } from '../data/ukuleleChords';
import { ukuleleAudio } from '../audio/ukuleleAudio';
import UkulelePlayButton from './UkulelePlayButton';
import './UkuleleDiagram.css';

function UkuleleDiagram({ chord }) {
  if (!chord) {
    return (
      <div className="ukulele-diagram-container empty">
        <div className="empty-state">
          <div className="ukulele-icon">🪕</div>
          <p>Select a chord to see the fingering</p>
        </div>
      </div>
    );
  }

  const { frets, fingers, barres, startFret, fullName } = chord;
  const numFrets = 5;
  const numStrings = 4;

  const maxFret = Math.max(...frets.filter(f => f > 0));
  const displayStartFret = startFret || (maxFret > 4 ? maxFret - 3 : 1);

  const getFingerPosition = (stringIndex, fret) => {
    if (fret <= 0) return null;
    const fretPosition = fret - displayStartFret + 1;
    if (fretPosition < 1 || fretPosition > numFrets) return null;
    return fretPosition;
  };

  const handleStringClick = (stringIndex, fret) => {
    if (fret >= 0) {
      ukuleleAudio.playSingleNote(stringIndex, fret);
    }
  };

  const fingerColors = {
    1: '#4CAF50',
    2: '#2196F3',
    3: '#FF9800',
    4: '#E91E63',
  };

  return (
    <div className="ukulele-diagram-container">
      <h2 className="chord-name">{fullName}</h2>

      <UkulelePlayButton frets={frets} />

      <div className="diagram-wrapper">
        <svg
          viewBox="0 0 160 280"
          className="ukulele-svg"
          aria-label={`${fullName} ukulele chord diagram`}
        >
          {displayStartFret === 1 && (
            <rect x="30" y="40" width="100" height="6" fill="#8B4513" rx="2" />
          )}

          {displayStartFret > 1 && (
            <text x="18" y="70" className="fret-number">
              {displayStartFret}fr
            </text>
          )}

          {[...Array(numStrings)].map((_, i) => (
            <line
              key={`string-${i}`}
              x1={40 + i * 26}
              y1={46}
              x2={40 + i * 26}
              y2={240}
              stroke="#D4A574"
              strokeWidth={1.2 + (numStrings - i - 1) * 0.15}
            />
          ))}

          {[...Array(numFrets + 1)].map((_, i) => (
            <line
              key={`fret-${i}`}
              x1={40}
              y1={46 + i * 40}
              x2={118}
              y2={46 + i * 40}
              stroke="#4a5568"
              strokeWidth={i === 0 ? 0 : 2}
            />
          ))}

          {[...Array(numStrings)].map((_, i) => (
            <text
              key={`string-name-${i}`}
              x={40 + i * 26}
              y={265}
              className="string-name"
            >
              {ukuleleStringNames[i]}
            </text>
          ))}

          {frets.map((fret, stringIndex) => {
            if (fret === -1) {
              return (
                <g key={`muted-${stringIndex}`}>
                  <text
                    x={40 + stringIndex * 26}
                    y={30}
                    className="muted-marker"
                  >
                    ✕
                  </text>
                </g>
              );
            }
            if (fret === 0) {
              return (
                <g key={`open-${stringIndex}`}>
                  <circle
                    cx={40 + stringIndex * 26}
                    cy={25}
                    r={8}
                    fill="none"
                    stroke="#4CAF50"
                    strokeWidth={2}
                    className="clickable-string"
                    onClick={() => handleStringClick(stringIndex, 0)}
                  />
                  <circle
                    cx={40 + stringIndex * 26}
                    cy={25}
                    r={12}
                    fill="transparent"
                    className="click-area"
                    onClick={() => handleStringClick(stringIndex, 0)}
                  />
                </g>
              );
            }
            return null;
          })}

          {barres?.map((barre, idx) => {
            const barreY = 46 + (barre.fret - displayStartFret + 0.5) * 40;
            const fromX = 40 + (barre.fromString - 1) * 26;
            const toX = 40 + (barre.toString - 1) * 26;
            return (
              <g key={`barre-${idx}`} className="clickable-barre">
                <rect
                  x={fromX - 10}
                  y={barreY - 12}
                  width={toX - fromX + 20}
                  height={24}
                  rx={12}
                  fill={fingerColors[barre.finger]}
                  opacity={0.9}
                  className="clickable-string"
                />
                <text
                  x={(fromX + toX) / 2}
                  y={barreY + 5}
                  className="finger-number"
                >
                  {barre.finger}
                </text>
              </g>
            );
          })}

          {frets.map((fret, stringIndex) => {
            const fretPos = getFingerPosition(stringIndex, fret);
            if (!fretPos) return null;

            const isBarre = barres?.some(
              (b) =>
                fret === b.fret &&
                stringIndex >= b.fromString - 1 &&
                stringIndex <= b.toString - 1
            );
            if (isBarre) return null;

            const fingerNum = fingers[stringIndex];
            const cx = 40 + stringIndex * 26;
            const cy = 46 + (fretPos - 0.5) * 40;

            return (
              <g
                key={`finger-${stringIndex}`}
                className="clickable-finger"
                onClick={() => handleStringClick(stringIndex, fret)}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={14}
                  fill={fingerColors[fingerNum] || '#666'}
                  className="finger-dot clickable-string"
                />
                <text x={cx} y={cy + 5} className="finger-number">
                  {fingerNum}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="click-hint">
        <span>👆 Click on any finger position or open string to hear it</span>
      </div>

      <div className="finger-legend">
        <h4>Fingers:</h4>
        <div className="legend-items">
          {Object.entries(ukuleleFingerNames).map(([num, name]) => (
            <div key={num} className="legend-item">
              <span
                className="legend-dot"
                style={{ backgroundColor: fingerColors[num] }}
              >
                {num}
              </span>
              <span className="legend-name">{name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="ukulele-tips">
        <h4>Tips:</h4>
        <ul>
          {frets.includes(-1) && (
            <li>
              <span className="tip-icon">✕</span> Don't play strings marked with X
            </li>
          )}
          {frets.includes(0) && (
            <li>
              <span className="tip-icon open">○</span> Play open strings marked with
              a circle
            </li>
          )}
          {barres && barres.length > 0 && (
            <li>
              <span className="tip-icon barre">▬</span> Use your index finger to
              barre across strings
            </li>
          )}
          <li>
            <span className="tip-icon tune">🎵</span> Standard tuning: G-C-E-A
          </li>
        </ul>
      </div>
    </div>
  );
}

export default UkuleleDiagram;
