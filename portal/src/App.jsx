import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import PMDashboard from './pages/PMDashboard';
import './App.css';

function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="pms-app-loading">
        <div className="pms-dash-spinner" />
        <p>Loading…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    // Redirect based on actual role
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
}

export default function App() {
  const { isAuthenticated, isAdmin } = useAuth();

  // Set initial theme
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('pms-theme') || 'dark';
      document.documentElement.setAttribute('data-theme', savedTheme);
    } catch {}
  }, []);

  return (
    <div className="pms-app">
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requiredRole="project_manager">
              <PMDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={
            <div className="pms-not-found">
              <h1>404</h1>
              <p>Page not found</p>
              <a href="/">Go home</a>
            </div>
          }
        />
      </Routes>
    </div>
  );
}
