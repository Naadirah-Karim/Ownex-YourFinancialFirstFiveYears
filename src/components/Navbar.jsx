import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { IconSettings, IconRefresh, IconLogout } from "./Icons";
import "../styles/Navbar.css";

const NAV_LINKS = [
  { to: "/dashboard", label: "Moneyshot" },
  { to: "/tracks", label: "StrategyTracks" },
  { to: "/lab", label: "SimulationLab" },
  { to: "/learn", label: "LearnHub" },
]

function Navbar() {
  const { authStatus, user, logout } = useAuth()
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  function handleLogout() {
    setDropdownOpen(false)
    logout()
    navigate("/")
  }

  return (
    <nav className="navbar">
      <Link to={authStatus === "authed" ? "/dashboard" : "/"} className="logo">
        <img src={`${import.meta.env.BASE_URL}Icons/logo.png`} alt="Ownex Logo" className="logo-img" />
        <span className="logo-text">OWNEX</span>
      </Link>

      {authStatus === "authed" && (
        <div className="nav-links">
          {NAV_LINKS.map(link => (
            <NavLink key={link.to} to={link.to} className={({ isActive }) => 
              "nav-link" + (isActive ? " active" : "")
            }>
              {link.label}
            </NavLink>
          ))}
        </div>
      )}

      <div className="nav-spacer" />

      {authStatus === "authed" ? (
        <div className="profile-menu" ref={dropdownRef}>
          <button className="avatar" onClick={() => setDropdownOpen(v => !v)}>
            {user?.initials ?? "ME"}
          </button>
          {dropdownOpen && (
            <div className="dropdown">
              <div className="dropdown-header">
                <div className="dropdown-name">{user?.displayName}</div>
                <div className="dropdown-role">{user?.role}</div>
                <div className="dropdown-track">{user?.track}</div>
              </div>
              <hr className="divider" />
              <button className="dropdown-item"
                onClick={() => { setDropdownOpen(false); navigate("/profile") }}>
                <IconSettings size={14} /> Profile &amp; Settings
              </button>
              <button className="dropdown-item"
                onClick={() => { setDropdownOpen(false); navigate("/tracks") }}>
                <IconRefresh size={14} /> Switch Track
              </button>
              <hr className="divider" />
              <button className="dropdown-item danger" onClick={handleLogout}>
                <IconLogout size={14} /> Log Out
              </button>
            </div>
          )}
        </div>
        ) : (
          authStatus === "guest" && (
            <Link to="/login" className="login-btn">Log In</Link>
          )
        )}
      </nav>
  );
}

export default Navbar;