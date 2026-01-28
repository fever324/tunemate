import { useState } from 'react';
import './BottomDrawer.css';

function BottomDrawer({ children, title = 'Panel' }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleDrawer = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className={`bottom-drawer ${isExpanded ? 'expanded' : 'collapsed'}`}>
      <button
        className="drawer-toggle"
        onClick={toggleDrawer}
        aria-label={isExpanded ? 'Collapse panel' : 'Expand panel'}
      >
        <div className="drawer-toggle-content">
          <span className="drawer-icon">{isExpanded ? '▼' : '▲'}</span>
          <span className="drawer-title">{title}</span>
          <span className="drawer-icon">{isExpanded ? '▼' : '▲'}</span>
        </div>
        {!isExpanded && (
          <span className="drawer-hint">Click to expand sequencer</span>
        )}
      </button>

      <div className="drawer-content">
        {children}
      </div>
    </div>
  );
}

export default BottomDrawer;
