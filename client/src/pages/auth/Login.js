import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { login, clearError } from '../../store/slices/authSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import LanguageSwitcher from '../../components/common/LanguageSwitcher';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { loading, error } = useSelector((state) => state.auth);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    
    try {
      const result = await dispatch(login({
        email: formData.email,
        password: formData.password
      }));
      
      if (login.fulfilled.match(result)) {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  React.useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  return (
    <div className="min-h-screen flex items-center justify-center" style={{background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)'}}>
      <div className="max-w-md w-full" style={{margin: '0 var(--space-md)'}}>
        {/* Header */}
        <div className="text-center mb-xl">
          <Link to="/" className="navbar-brand justify-center mb-md">
            <div className="navbar-logo">
              <span>C</span>
            </div>
            <span className="navbar-title">CampusConnect</span>
          </Link>
          <h1 className="text-h2 mb-sm" style={{color: 'var(--dark-gray)'}}>
            {t('auth.loginTitle', 'Welcome Back')}
          </h1>
          <p className="text-body" style={{color: 'var(--secondary-gray)'}}>
            {t('auth.loginSubtitle', 'Sign in to your account to continue')}
          </p>
        </div>

        {/* Login Form */}
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div style={{
                padding: 'var(--space-md)',
                backgroundColor: '#FEF2F2',
                border: '1px solid #FECACA',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--error)'
              }}>
                <p className="text-body-small">{error}</p>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                {t('auth.email')}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-input"
                required
                placeholder={t('auth.email')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                {t('auth.password')}
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="form-input"
                required
                placeholder={t('auth.password')}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  style={{
                    marginRight: 'var(--space-xs)',
                    accentColor: 'var(--primary-blue)'
                  }}
                />
                <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
                  {t('auth.rememberMe')}
                </span>
              </label>
              <Link 
                to="/forgot-password" 
                className="text-body-small"
                style={{
                  color: 'var(--primary-blue)',
                  textDecoration: 'none'
                }}
              >
                {t('auth.forgotPassword')}
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full"
              style={{width: '100%', justifyContent: 'center'}}
            >
              {loading ? (
                <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-xs)'}}>
                  <LoadingSpinner size="small" />
                  <span>{t('common.loading', 'Loading...')}</span>
                </div>
              ) : (
                t('auth.login', 'Sign In')
              )}
            </button>
          </form>

          <div style={{
            marginTop: 'var(--space-lg)',
            paddingTop: 'var(--space-lg)',
            borderTop: '1px solid var(--medium-gray)',
            textAlign: 'center'
          }}>
            <p className="text-body" style={{color: 'var(--secondary-gray)'}}>
              {t('auth.dontHaveAccount', "Don't have an account?")}{' '}
              <Link 
                to="/register" 
                style={{
                  color: 'var(--primary-blue)',
                  textDecoration: 'none',
                  fontWeight: '500'
                }}
              >
                {t('auth.signUpHere', 'Sign up here')}
              </Link>
            </p>
          </div>
        </div>

        {/* Language Switcher */}
        <div className="flex justify-center mt-lg">
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
};

export default Login;