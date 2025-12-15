import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet';

// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import LoadingSpinner from './components/common/LoadingSpinner';

// Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Posts from './pages/Posts';
import Friends from './pages/Friends';
import Subscriptions from './pages/Subscriptions';
import Resume from './pages/Resume';
import Settings from './pages/Settings';
import LoginHistory from './pages/LoginHistory';

// Redux
import { loadUser } from './store/slices/authSlice';

import './App.css';

function App() {
  const dispatch = useDispatch();
  const { user, loading, isAuthenticated } = useSelector((state) => state.auth);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    dispatch(loadUser());
  }, [dispatch]);

  useEffect(() => {
    if (user?.preferredLanguage && user.preferredLanguage !== i18n.language) {
      i18n.changeLanguage(user.preferredLanguage);
    }
  }, [user?.preferredLanguage, i18n]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="App min-h-screen">
      <Helmet>
        <title>{t('appTitle', 'CampusConnect - Connect, Learn, Grow')}</title>
        <meta name="description" content={t('appDescription', 'Student internship and social platform')} />
      </Helmet>

      {isAuthenticated ? (
        // Authenticated Layout with Sidebar
        <div style={{display: 'flex', minHeight: '100vh'}}>
          <Navbar />
          <main style={{flex: 1, marginLeft: '280px', minHeight: '100vh'}}>
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/profile/:userId" element={<Profile />} />
              <Route path="/posts" element={<Posts />} />
              <Route path="/friends" element={<Friends />} />
              <Route path="/subscriptions" element={<Subscriptions />} />
              <Route path="/resume" element={<Resume />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/login-history" element={<LoginHistory />} />
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
          </main>
        </div>
      ) : (
        // Public Layout (no sidebar)
        <div className="flex flex-col min-h-screen">
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      )}
    </div>
  );
}

export default App;