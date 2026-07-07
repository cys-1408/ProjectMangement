import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api';
import {
  Box, Card, Typography, TextField, Button, Alert, CircularProgress, Link, useTheme
} from '@mui/material';

export default function LoginPage() {
  const { login, registerFirstAdmin, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [tab, setTab] = useState(0);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [adminExists, setAdminExists] = useState(null);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [showAdminSignup, setShowAdminSignup] = useState(false);
  const [signupName, setSignupName] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupError, setSignupError] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);

  useEffect(() => {
    if (tab === 0) {
      setCheckingAdmin(true);
      authApi.checkAdminExists()
        .then(d => { setAdminExists(d.adminExists); setCheckingAdmin(false); })
        .catch(() => { setAdminExists(true); setCheckingAdmin(false); });
    }
  }, [tab]);

  useEffect(() => {
    if (isAuthenticated) navigate(isAdmin ? '/admin' : '/dashboard', { replace: true });
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password.trim()) { setError('Please enter both username and password.'); return; }
    setLoading(true);
    try {
      const data = await login(username.trim(), password);
      const expectedRole = tab === 0 ? 'admin' : 'project_manager';
      if (data.user?.role !== expectedRole) {
        logout();
        setError(tab === 0 ? 'This account does not have admin access.' : 'This account does not have project manager access.');
      }
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const handleAdminSignup = async (e) => {
    e.preventDefault();
    setSignupError('');
    if (!signupName.trim() || !signupUsername.trim() || !signupPassword.trim()) { setSignupError('All fields are required.'); return; }
    if (signupPassword.length < 6) { setSignupError('Password must be at least 6 characters.'); return; }
    setSignupLoading(true);
    try { await registerFirstAdmin(signupUsername.trim(), signupPassword, signupName.trim()); }
    catch (err) { setSignupError(err.message); }
    finally { setSignupLoading(false); }
  };

  const switchTab = (t) => { setTab(t); setShowAdminSignup(false); setError(''); setSignupError(''); };

  const isSignup = tab === 0 && (showAdminSignup || adminExists === false);
  const accentGrad = 'linear-gradient(135deg, #7c73ff 0%, #a060ff 100%)';
  const tabBg = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
  const activeTabBg = isDark ? 'rgba(255,255,255,0.08)' : '#ffffff';

  return (
    <Box sx={{
      minHeight: 'calc(100vh - 60px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      p: 2, position: 'relative', overflow: 'hidden',
      bgcolor: 'background.default',
    }}>
      {/* Background glow */}
      <Box sx={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', background: isDark ? 'radial-gradient(circle, rgba(124,115,255,0.10), transparent 70%)' : 'radial-gradient(circle, rgba(91,90,255,0.07), transparent 70%)', top: '-10%', left: '-5%', pointerEvents: 'none' }} />
      <Box sx={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: isDark ? 'radial-gradient(circle, rgba(160,96,255,0.08), transparent 70%)' : 'radial-gradient(circle, rgba(160,96,255,0.05), transparent 70%)', bottom: '-5%', right: '-5%', pointerEvents: 'none' }} />

      <Card elevation={0} sx={{
        width: '100%', maxWidth: 420, p: 4,
        border: `1px solid ${theme.palette.divider}`,
        bgcolor: 'background.paper',
        borderRadius: 3,
        boxShadow: isDark ? '0 16px 48px rgba(0,0,0,0.5)' : '0 8px 32px rgba(0,0,0,0.08)',
      }}>
        {/* Brand */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box sx={{ width: 44, height: 44, borderRadius: 1.5, background: accentGrad, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, color: '#fff', mx: 'auto', mb: 2 }}>PP</Box>
          <Typography variant="h5" fontWeight={800} sx={{ color: 'text.primary', letterSpacing: '-0.02em' }}>
            {isSignup ? 'Create Admin Account' : 'Welcome Back'}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {isSignup ? 'Set up your first admin account' : tab === 0 ? 'Sign in to your admin account' : 'Sign in to your project manager account'}
          </Typography>
        </Box>

        {/* Tab switcher */}
        <Box sx={{ display: 'flex', gap: 0.5, p: 0.5, bgcolor: tabBg, borderRadius: 1.5, mb: 3 }}>
          {['Admin', 'Project Manager'].map((label, i) => (
            <Box
              key={i}
              onClick={() => switchTab(i)}
              sx={{
                flex: 1, py: 1, textAlign: 'center', borderRadius: 1, cursor: 'pointer',
                bgcolor: tab === i ? activeTabBg : 'transparent',
                boxShadow: tab === i ? (isDark ? '0 1px 4px rgba(0,0,0,0.4)' : '0 1px 4px rgba(0,0,0,0.08)') : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <Typography variant="body2" fontWeight={tab === i ? 700 : 500} sx={{ color: tab === i ? 'text.primary' : 'text.secondary', fontSize: 13 }}>{label}</Typography>
            </Box>
          ))}
        </Box>

        {tab === 0 && checkingAdmin ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, py: 4 }}>
            <CircularProgress size={18} />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>Checking...</Typography>
          </Box>
        ) : tab === 0 && showAdminSignup && adminExists === true ? (
          <Box sx={{ py: 1 }}>
            <Alert severity="info" sx={{ mb: 2.5, fontSize: 13 }}>Admin accounts already exist. New admins can be created from the Admin Dashboard after signing in.</Alert>
            <Button fullWidth variant="outlined" onClick={() => setShowAdminSignup(false)} sx={{ textTransform: 'none' }}>&larr; Back to Sign In</Button>
          </Box>
        ) : isSignup ? (
          <Box component="form" onSubmit={handleAdminSignup} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {signupError && <Alert severity="error" sx={{ fontSize: 13 }}>{signupError}</Alert>}
            <TextField size="small" label="Admin Name" placeholder="e.g. System Administrator" value={signupName} onChange={e => setSignupName(e.target.value)} disabled={signupLoading} autoFocus />
            <TextField size="small" label="Username" placeholder="e.g. admin" value={signupUsername} onChange={e => setSignupUsername(e.target.value)} disabled={signupLoading} autoComplete="off" />
            <TextField size="small" label="Password" type="password" placeholder="Min. 6 characters" value={signupPassword} onChange={e => setSignupPassword(e.target.value)} disabled={signupLoading} autoComplete="new-password" />
            <Button type="submit" variant="contained" fullWidth disabled={signupLoading} sx={{ py: 1.25, mt: 0.5, background: accentGrad, boxShadow: 'none', '&:hover': { opacity: 0.9, boxShadow: 'none' } }}>
              {signupLoading ? <><CircularProgress size={16} sx={{ mr: 1, color: '#fff' }} /> Creating...</> : 'Create Admin Account'}
            </Button>
            <Button fullWidth variant="text" size="small" onClick={() => { setShowAdminSignup(false); setSignupError(''); }} sx={{ textTransform: 'none', color: 'text.secondary' }}>&larr; Back</Button>
          </Box>
        ) : (
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {error && <Alert severity="error" sx={{ fontSize: 13 }}>{error}</Alert>}
            <TextField size="small" label="Username" placeholder="Enter your username" value={username} onChange={e => setUsername(e.target.value)} disabled={loading} autoFocus autoComplete="username" />
            <TextField size="small" label="Password" type="password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} disabled={loading} autoComplete="current-password" />
            <Button type="submit" variant="contained" fullWidth disabled={loading} size="large" sx={{ py: 1.25, mt: 0.5, background: accentGrad, boxShadow: 'none', '&:hover': { opacity: 0.9, boxShadow: 'none' } }}>
              {loading ? <><CircularProgress size={18} sx={{ mr: 1, color: '#fff' }} /> Signing in...</> : 'Sign In'}
            </Button>
          </Box>
        )}

        <Box sx={{ textAlign: 'center', mt: 2.5 }}>
          {tab === 0 && adminExists === true && !showAdminSignup && (
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
              Need a new admin account?{' '}
              <Link component="button" variant="caption" onClick={() => { setShowAdminSignup(true); setError(''); }} underline="hover" sx={{ color: 'primary.main', fontWeight: 600 }}>Learn more</Link>
            </Typography>
          )}
          <Link href="/" variant="caption" underline="hover" sx={{ color: 'text.secondary' }}>&larr; Back to Home</Link>
        </Box>
      </Card>
    </Box>
  );
}
