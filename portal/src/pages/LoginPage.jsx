import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api';
import './LoginPage.css';

export default function LoginPage() {
  const { login, registerFirstAdmin, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('admin'); // 'admin' | 'pm'

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Admin signup state
  const [adminExists, setAdminExists] = useState(null); // null = checking, true/false
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [showAdminSignup, setShowAdminSignup] = useState(false);
  const [signupName, setSignupName] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupError, setSignupError] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);

  // Check if admin exists when on admin tab
  useEffect(() => {
    if (tab === 'admin') {
      setCheckingAdmin(true);
      authApi.checkAdminExists()
        .then((data) => {
          setAdminExists(data.adminExists);
          setCheckingAdmin(false);
        })
        .catch(() => {
          // Backend might not be running, assume admin exists
          setAdminExists(true);
          setCheckingAdmin(false);
        });
    }
  }, [tab]);

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate(isAdmin ? '/admin' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    setLoading(true);
    try {
      const data = await login(username.trim(), password);

      // Validate the user's role matches the selected login tab
      if (tab === 'admin' && data.user?.role !== 'admin') {
        logout();
        setError('This account does not have admin access. Please use the PM Login tab instead.');
        return;
      }

      if (tab === 'pm' && data.user?.role !== 'project_manager') {
        logout();
        setError('This account does not have project manager access. Please use the Admin Login tab instead.');
        return;
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSignup = async (e) => {
    e.preventDefault();
    setSignupError('');

    if (!signupName.trim() || !signupUsername.trim() || !signupPassword.trim()) {
      setSignupError('All fields are required.');
      return;
    }

    if (signupPassword.length < 6) {
      setSignupError('Password must be at least 6 characters.');
      return;
    }

    setSignupLoading(true);
    try {
      await registerFirstAdmin(signupUsername.trim(), signupPassword, signupName.trim());
    } catch (err) {
      setSignupError(err.message);
    } finally {
      setSignupLoading(false);
    }
  };

  const switchTab = (newTab) => {
    setTab(newTab);
    setShowAdminSignup(false);
    setError('');
    setSignupError('');
  };

  return (
    <div className="pms-login-page">
      <div className="pms-login-bg">
        <div className="pms-login-glow-1" />
        <div className="pms-login-glow-2" />
      </div>

      <div className="pms-login-card">
        <div className="pms-login-header">
          <div className="pms-login-logo">
            <span>PP</span>
          </div>
          <h1 className="pms-login-title">
            {tab === 'admin' && (showAdminSignup || adminExists === false)
              ? 'Create Admin Account'
              : 'Welcome Back'
            }
          </h1>
          <p className="pms-login-subtitle">
            {tab === 'admin' && (showAdminSignup || adminExists === false)
              ? 'Set up your admin account'
              : tab === 'admin'
                ? 'Sign in to your admin account'
                : 'Sign in to your project manager account'
            }
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="pms-login-tabs">
          <button
            className={`pms-login-tab ${tab === 'admin' ? 'pms-login-tab-active' : ''}`}
            onClick={() => switchTab('admin')}
          >
            Admin Login
          </button>
          <button
            className={`pms-login-tab ${tab === 'pm' ? 'pms-login-tab-active' : ''}`}
            onClick={() => switchTab('pm')}
          >
            PM Login
          </button>
        </div>

        {tab === 'admin' && checkingAdmin ? (
          <div className="pms-login-checking">
            <span className="pms-login-spinner" />
            <span>Checking...</span>
          </div>
        ) : tab === 'admin' && showAdminSignup && adminExists === true ? (
          /* Admin already exists -- show info message instead of broken signup */
          <div className="pms-login-admin-exists">
            <h3 className="pms-login-admin-exists-title">Admin accounts exist already</h3>
            <p className="pms-login-admin-exists-desc">
              New admin accounts can be created by an existing admin from the
              <strong> Admin Dashboard</strong> after signing in.
            </p>
            <button
              type="button"
              className="pms-login-btn"
              onClick={() => { setShowAdminSignup(false); setError(''); }}
            >
              &larr; Back to Sign In
            </button>
          </div>
        ) : tab === 'admin' && (showAdminSignup || adminExists === false) ? (
          /* Admin Signup Form (first admin only) */
          <form className="pms-login-form" onSubmit={handleAdminSignup}>
            {signupError && (
              <div className="pms-login-error">
                <span>{signupError}</span>
              </div>
            )}

            <div className="pms-login-field">
              <label htmlFor="signup-name">Admin Name</label>
              <input
                id="signup-name"
                type="text"
                placeholder="e.g. System Administrator"
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
                disabled={signupLoading}
                autoFocus
              />
            </div>

            <div className="pms-login-field">
              <label htmlFor="signup-username">Username</label>
              <input
                id="signup-username"
                type="text"
                placeholder="e.g. admin"
                value={signupUsername}
                onChange={(e) => setSignupUsername(e.target.value)}
                disabled={signupLoading}
                autoComplete="off"
              />
            </div>

            <div className="pms-login-field">
              <label htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                placeholder="Min. 6 characters"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
                disabled={signupLoading}
                autoComplete="new-password"
              />
            </div>

            <button
              type="submit"
              className="pms-login-btn"
              disabled={signupLoading}
            >
              {signupLoading ? (
                <>
                  <span className="pms-login-spinner" />
                  Creating admin account...
                </>
              ) : (
                'Create Admin Account'
              )}
            </button>

            <div className="pms-login-footer">
              <p className="pms-login-back">
                <button
                  type="button"
                  className="pms-login-link-btn"
                  onClick={() => { setShowAdminSignup(false); setSignupError(''); }}
                >
                  &larr; Back to Sign In
                </button>
              </p>
            </div>
          </form>
        ) : (
          /* Login Form */
          <form className="pms-login-form" onSubmit={handleSubmit}>
            {error && (
              <div className="pms-login-error">
                <span>{error}</span>
              </div>
            )}

            <div className="pms-login-field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                autoFocus
                autoComplete="username"
              />
            </div>

            <div className="pms-login-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="pms-login-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="pms-login-spinner" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        )}

        <div className="pms-login-footer">
          {tab === 'admin' && adminExists === true && !showAdminSignup && (
            <p className="pms-login-hint">
              Need a new admin account?{' '}
              <button
                type="button"
                className="pms-login-link-btn"
                onClick={() => { setShowAdminSignup(true); setError(''); }}
              >
                Learn more
              </button>
            </p>
          )}
          <p className="pms-login-back">
            <a href="/">&larr; Back to Home</a>
          </p>
        </div>
      </div>
    </div>
  );
}
