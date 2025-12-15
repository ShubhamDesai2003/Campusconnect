import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { logout } from '../../store/slices/authSlice';
import LanguageSwitcher from '../common/LanguageSwitcher';

const Navbar = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const isActiveRoute = (path) => location.pathname === path;

  return (
    <nav style={{
      position: 'fixed',
      left: 0,
      top: 0,
      width: '280px',
      height: '100vh',
      backgroundColor: 'var(--white)',
      borderRight: '1px solid var(--medium-gray)',
      boxShadow: 'var(--shadow-md)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 1000,
      overflowY: 'auto'
    }}>
      {/* Logo Section */}
      <div style={{
        padding: 'var(--space-lg)',
        borderBottom: '1px solid var(--medium-gray)',
        marginBottom: 'var(--space-md)'
      }}>
        <Link to="/dashboard" className="navbar-brand" style={{textDecoration: 'none'}}>
          <div className="navbar-logo">
            <span>C</span>
          </div>
          <span className="navbar-title">CampusConnect</span>
        </Link>
      </div>

      {/* User Info Section */}
      <div style={{
        padding: '0 var(--space-lg) var(--space-md)',
        borderBottom: '1px solid var(--medium-gray)',
        marginBottom: 'var(--space-md)'
      }}>
        <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-sm)'}}>
          <img
            src={user?.avatar || '/default-avatar.png'}
            alt={user?.firstName}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              objectFit: 'cover'
            }}
          />
          <div>
            <div className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)'}}>
              {user?.firstName} {user?.lastName}
            </div>
            <div className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
              {user?.email}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <div style={{flex: 1, padding: '0 var(--space-md)'}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)'}}>
          <Link
            to="/dashboard"
            className={`sidebar-nav-link ${isActiveRoute('/dashboard') ? 'active' : ''}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-md)',
              padding: 'var(--space-md)',
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
              color: isActiveRoute('/dashboard') ? 'var(--primary-blue)' : 'var(--dark-gray)',
              backgroundColor: isActiveRoute('/dashboard') ? '#f8faff' : 'transparent',
              fontWeight: isActiveRoute('/dashboard') ? '600' : '500',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span style={{fontSize: '1.25rem'}}>📊</span>
            <span>{t('nav.dashboard')}</span>
            {isActiveRoute('/dashboard') && (
              <span style={{marginLeft: 'auto', color: 'var(--primary-blue)'}}>•</span>
            )}
          </Link>
          
          <Link
            to="/posts"
            className={`sidebar-nav-link ${isActiveRoute('/posts') ? 'active' : ''}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-md)',
              padding: 'var(--space-md)',
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
              color: isActiveRoute('/posts') ? 'var(--primary-blue)' : 'var(--dark-gray)',
              backgroundColor: isActiveRoute('/posts') ? '#f8faff' : 'transparent',
              fontWeight: isActiveRoute('/posts') ? '600' : '500',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span style={{fontSize: '1.25rem'}}>📝</span>
            <span>{t('nav.posts')}</span>
            {isActiveRoute('/posts') && (
              <span style={{marginLeft: 'auto', color: 'var(--primary-blue)'}}>•</span>
            )}
          </Link>
          
          <Link
            to="/friends"
            className={`sidebar-nav-link ${isActiveRoute('/friends') ? 'active' : ''}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-md)',
              padding: 'var(--space-md)',
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
              color: isActiveRoute('/friends') ? 'var(--primary-blue)' : 'var(--dark-gray)',
              backgroundColor: isActiveRoute('/friends') ? '#f8faff' : 'transparent',
              fontWeight: isActiveRoute('/friends') ? '600' : '500',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span style={{fontSize: '1.25rem'}}>👥</span>
            <span>{t('nav.friends')}</span>
            {isActiveRoute('/friends') && (
              <span style={{marginLeft: 'auto', color: 'var(--primary-blue)'}}>•</span>
            )}
          </Link>
          
          <Link
            to="/subscriptions"
            className={`sidebar-nav-link ${isActiveRoute('/subscriptions') ? 'active' : ''}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-md)',
              padding: 'var(--space-md)',
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
              color: isActiveRoute('/subscriptions') ? 'var(--primary-blue)' : 'var(--dark-gray)',
              backgroundColor: isActiveRoute('/subscriptions') ? '#f8faff' : 'transparent',
              fontWeight: isActiveRoute('/subscriptions') ? '600' : '500',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span style={{fontSize: '1.25rem'}}>💎</span>
            <span>{t('nav.subscriptions')}</span>
            {isActiveRoute('/subscriptions') && (
              <span style={{marginLeft: 'auto', color: 'var(--primary-blue)'}}>•</span>
            )}
          </Link>
          
          <Link
            to="/resume"
            className={`sidebar-nav-link ${isActiveRoute('/resume') ? 'active' : ''}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-md)',
              padding: 'var(--space-md)',
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
              color: isActiveRoute('/resume') ? 'var(--primary-blue)' : 'var(--dark-gray)',
              backgroundColor: isActiveRoute('/resume') ? '#f8faff' : 'transparent',
              fontWeight: isActiveRoute('/resume') ? '600' : '500',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span style={{fontSize: '1.25rem'}}>📄</span>
            <span>{t('nav.resume')}</span>
            {isActiveRoute('/resume') && (
              <span style={{marginLeft: 'auto', color: 'var(--primary-blue)'}}>•</span>
            )}
          </Link>
        </div>
      </div>

      {/* Bottom Menu */}
      <div style={{
        borderTop: '1px solid var(--medium-gray)',
        padding: 'var(--space-md)',
        marginTop: 'var(--space-md)'
      }}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)'}}>
          <Link
            to="/profile"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-md)',
              padding: 'var(--space-sm) var(--space-md)',
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
              color: 'var(--dark-gray)',
              fontWeight: '500',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span style={{fontSize: '1.25rem'}}>👤</span>
            <span>{t('nav.profile')}</span>
          </Link>
          
          <Link
            to="/settings"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-md)',
              padding: 'var(--space-sm) var(--space-md)',
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
              color: 'var(--dark-gray)',
              fontWeight: '500',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span style={{fontSize: '1.25rem'}}>⚙️</span>
            <span>{t('nav.settings')}</span>
          </Link>
          
          <div style={{margin: 'var(--space-sm) 0'}}>
            <LanguageSwitcher />
          </div>
          
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-md)',
              padding: 'var(--space-sm) var(--space-md)',
              borderRadius: 'var(--radius-sm)',
              background: 'none',
              border: 'none',
              color: 'var(--error)',
              fontWeight: '500',
              fontSize: '1rem',
              cursor: 'pointer',
              width: '100%',
              textAlign: 'left',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span style={{fontSize: '1.25rem'}}>🚪</span>
            <span>{t('nav.logout')}</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;