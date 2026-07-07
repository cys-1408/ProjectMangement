import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Box, Avatar,
  Menu, MenuItem, Divider, Chip, useTheme
} from '@mui/material';
import { LightMode, DarkMode, Logout, KeyboardArrowDown } from '@mui/icons-material';

export default function Navbar({ themeMode, toggleTheme }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleLogout = () => { setAnchorEl(null); logout(); navigate('/'); };

  const isDark = themeMode === 'dark';

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: isDark ? 'rgba(8,8,15,0.88)' : 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${theme.palette.divider}`,
        color: 'text.primary',
      }}
    >
      <Toolbar sx={{ minHeight: 60, px: { xs: 2, md: 4 }, gap: 2 }}>
        {/* Brand */}
        <Box component={Link} to="/" sx={{ display: 'flex', alignItems: 'center', gap: 1.25, textDecoration: 'none', color: 'inherit', flexShrink: 0 }}>
          <Box sx={{ width: 32, height: 32, borderRadius: 1.5, background: 'linear-gradient(135deg, #7c73ff, #a060ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: '#fff', letterSpacing: '0.02em' }}>PP</Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary', display: { xs: 'none', sm: 'block' }, letterSpacing: '-0.01em' }}>ProjectPro</Typography>
        </Box>

        {/* Nav links */}
        <Box sx={{ display: 'flex', gap: 0.5, flex: 1 }}>
          {!isAuthenticated ? (
            <>
              <Button component="a" href="#features" sx={{ textTransform: 'none', color: 'text.secondary', fontWeight: 500, fontSize: 14, '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}>Features</Button>
              <Button component="a" href="#benefits" sx={{ textTransform: 'none', color: 'text.secondary', fontWeight: 500, fontSize: 14, '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}>Benefits</Button>
              <Button component="a" href="#contact" sx={{ textTransform: 'none', color: 'text.secondary', fontWeight: 500, fontSize: 14, '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}>Contact</Button>
            </>
          ) : (
            <Button component={Link} to={isAdmin ? '/admin' : '/dashboard'} sx={{ textTransform: 'none', color: 'text.secondary', fontWeight: 500, fontSize: 14, '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}>
              {isAdmin ? 'Dashboard' : 'My Project'}
            </Button>
          )}
        </Box>

        {/* Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            size="small"
            onClick={toggleTheme}
            sx={{ border: `1px solid ${theme.palette.divider}`, color: 'text.secondary', width: 34, height: 34, '&:hover': { color: 'text.primary', borderColor: 'primary.main' } }}
          >
            {isDark ? <LightMode sx={{ fontSize: 16 }} /> : <DarkMode sx={{ fontSize: 16 }} />}
          </IconButton>

          {isAuthenticated ? (
            <>
              <Button
                size="small"
                onClick={e => setAnchorEl(e.currentTarget)}
                endIcon={<KeyboardArrowDown sx={{ fontSize: 14 }} />}
                sx={{ textTransform: 'none', color: 'text.primary', gap: 0.75, pl: 0.5, pr: 1, py: 0.5, border: `1px solid ${theme.palette.divider}`, borderRadius: 99, '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' } }}
              >
                <Avatar sx={{ width: 26, height: 26, bgcolor: 'primary.main', fontSize: 11, fontWeight: 700 }}>
                  {user?.displayName?.charAt(0)?.toUpperCase() || 'U'}
                </Avatar>
                <Typography variant="body2" fontWeight={600} sx={{ display: { xs: 'none', sm: 'block' }, color: 'text.primary' }}>{user?.displayName}</Typography>
                <Chip label={isAdmin ? 'Admin' : 'PM'} size="small" color={isAdmin ? 'error' : 'primary'} variant="outlined" sx={{ height: 18, fontSize: 10, fontWeight: 700 }} />
              </Button>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                PaperProps={{ sx: { mt: 1, minWidth: 180, border: `1px solid ${theme.palette.divider}`, boxShadow: '0 8px 32px rgba(0,0,0,0.2)' } }}
              >
                <Box sx={{ px: 2, py: 1.5 }}>
                  <Typography variant="body2" fontWeight={700} sx={{ color: 'text.primary' }}>{user?.displayName}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>@{user?.username}</Typography>
                </Box>
                <Divider />
                <MenuItem onClick={handleLogout} sx={{ gap: 1.5, color: 'error.main', fontSize: 14, fontWeight: 500 }}>
                  <Logout fontSize="small" /> Sign Out
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Button component={Link} to="/login" variant="contained" size="small" sx={{ px: 2.5, background: 'linear-gradient(135deg, #7c73ff, #a060ff)', boxShadow: 'none', '&:hover': { opacity: 0.9, boxShadow: 'none' } }}>
              Sign In
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
