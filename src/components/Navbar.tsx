import { NavLink } from 'react-router-dom';

export function Navbar() {
  return (
    <nav style={{ display: 'flex', gap: '1rem', padding: '1rem', borderBottom: '1px solid #ddd' }}>
      <NavLink to="/">Decks</NavLink>
      <NavLink to="/cards">All Cards</NavLink>
      <NavLink to="/settings">Settings</NavLink>
    </nav>
  );
}