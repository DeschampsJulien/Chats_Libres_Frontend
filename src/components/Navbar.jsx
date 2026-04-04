import { NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <header className="site-header">
      <nav className="site-navbar">
        <NavLink to="/" end className={({ isActive }) => `site-navbar__brand${isActive ? " is-active" : ""}`}>
          Chats Libres
        </NavLink>

        <div className="site-navbar__links">
          <NavLink to="/" end className={({ isActive }) => `site-navbar__link${isActive ? " is-active" : ""}`}>
            Home
          </NavLink>
          <NavLink to="/location" className={({ isActive }) => `site-navbar__link${isActive ? " is-active" : ""}`}>
            Location
          </NavLink>
          <NavLink to="/members" className={({ isActive }) => `site-navbar__link${isActive ? " is-active" : ""}`}>
            Members
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
