import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('pms-theme') || 'dark'; } catch { return 'dark'; }
  });

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('pms-theme', next); } catch {}
    document.documentElement.setAttribute('data-theme', next);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="pms-navbar">
      <div className="pms-nav-inner">
        <Link to="/" className="pms-nav-brand">
          <span className="pms-nav-logo">PP</span>
          <span className="pms-nav-name">ProjectPro</span>
        </Link>

        <div className="pms-nav-links">
          {!isAuthenticated ? (
            <>
              <a href="#features" className="pms-nav-link">Features</a>
              <a href="#benefits" className="pms-nav-link">Benefits</a>
              <a href="#contact" className="pms-nav-link">Contact</a>
            </>
          ) : (
            <>
              {isAdmin ? (
                <Link to="/admin" className="pms-nav-link">Dashboard</Link>
              ) : (
                <Link to="/dashboard" className="pms-nav-link">My Project</Link>
              )}
            </>
          )}
        </div>

        <div className="pms-nav-actions">
          <button className="pms-theme-btn" onClick={toggleTheme} title="Toggle theme">
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>

          {isAuthenticated ? (
            <div className="pms-user-menu">
              <button
                className="pms-user-btn"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <span className="pms-user-avatar">
                  {user.displayName?.charAt(0)?.toUpperCase() || 'U'}
                </span>
                <span className="pms-user-name">{user.displayName}</span>
                <span className={`pms-role-badge ${isAdmin ? 'pms-role-admin' : 'pms-role-pm'}`}>
                  {isAdmin ? 'Admin' : 'PM'}
                </span>
              </button>
              {menuOpen && (
                <div className="pms-user-dropdown">
                  <div className="pms-user-dropdown-header">
                    <p className="pms-user-dropdown-name">{user.displayName}</p>
                    <p className="pms-user-dropdown-role">@{user.username}</p>
                  </div>
                  <div className="pms-user-dropdown-divider" />
                  <button onClick={handleLogout} className="pms-user-dropdown-btn pms-user-dropdown-logout">
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="pms-nav-auth-btns">
              <Link to="/login" className="pms-btn pms-btn-outline">Sign In</Link>
            </div>
          )}
        </div>
      </div>

      {menuOpen && <div className="pms-overlay" onClick={() => setMenuOpen(false)} />}
    </nav>
  );
}
