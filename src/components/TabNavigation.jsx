import { NavLink } from 'react-router-dom';
import './TabNavigation.css';

function TabNavigation() {
  return (
    <nav className="tab-navigation">
      <NavLink
        to="/"
        className={({ isActive }) => `tab-link ${isActive ? 'active' : ''}`}
      >
        <span className="tab-icon">🎵</span>
        <span className="tab-label">Chords</span>
      </NavLink>
      <NavLink
        to="/sequencer"
        className={({ isActive }) => `tab-link ${isActive ? 'active' : ''}`}
      >
        <span className="tab-icon">🎼</span>
        <span className="tab-label">Sequencer</span>
      </NavLink>
      <NavLink
        to="/tuner"
        className={({ isActive }) => `tab-link ${isActive ? 'active' : ''}`}
      >
        <span className="tab-icon">🎯</span>
        <span className="tab-label">Tuner</span>
      </NavLink>
    </nav>
  );
}

export default TabNavigation;
