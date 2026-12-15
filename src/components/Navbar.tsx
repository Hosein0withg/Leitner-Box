import { NavLink } from 'react-router-dom';

export function Navbar() {
    return (
        <nav className="navbar">
            <NavLink to="/" end className="nav-link">
                Decks
            </NavLink>
            <NavLink to="/cards" className="nav-link">
                All Cards
            </NavLink>
            <NavLink to="/settings" className="nav-link">
                Settings
            </NavLink>
        </nav>
    );
}