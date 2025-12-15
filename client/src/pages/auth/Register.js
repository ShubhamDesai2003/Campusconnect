import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { register, clearError } from '../../store/slices/authSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import LanguageSwitcher from '../../components/common/LanguageSwitcher';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });
  
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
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
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // First Name validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = t('auth.fieldRequired', 'This field is required');
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = t('auth.firstNameTooShort', 'First name must be at least 2 characters');
    }
    
    // Last Name validation
    if (!formData.lastName.trim()) {
      newErrors.lastName = t('auth.fieldRequired', 'This field is required');
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = t('auth.lastNameTooShort', 'Last name must be at least 2 characters');
    }
    
    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = t('auth.fieldRequired', 'This field is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t('auth.invalidEmail', 'Please enter a valid email address');
    }
    
    // Phone validation
    if (!formData.phone.trim()) {
      newErrors.phone = t('auth.fieldRequired', 'This field is required');
    } else if (!/^\+?[\d\s\-\(\)]{10,}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = t('auth.invalidPhone', 'Please enter a valid phone number');
    }
    
    // Password validation
    if (!formData.password) {
      newErrors.password = t('auth.fieldRequired', 'This field is required');
    } else if (formData.password.length < 8) {
      newErrors.password = t('auth.weakPassword', 'Password must be at least 8 characters long');
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = t('auth.passwordRequirements', 'Password must contain uppercase, lowercase, and number');
    }
    
    // Confirm Password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = t('auth.fieldRequired', 'This field is required');
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t('auth.passwordMismatch', 'Passwords do not match');
    }
    
    // Terms acceptance validation
    if (!formData.acceptTerms) {
      newErrors.acceptTerms = t('auth.mustAcceptTerms', 'You must accept the terms and conditions');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    dispatch(clearError());
    
    try {
      // Clean phone number - keep only digits
      const cleanedPhone = formData.phone.replace(/\D/g, '');
      
      const result = await dispatch(register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: cleanedPhone,
        password: formData.password,
        confirmPassword: formData.confirmPassword
      }));
      
      if (register.fulfilled.match(result)) {
        // Show success message and redirect
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      }
    } catch (err) {
      console.error('Registration error:', err);
    }
  };

  React.useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  return (
    <div className="min-h-screen flex items-center justify-center" style={{background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)'}}>
      <div className="max-w-lg w-full" style={{margin: '0 var(--space-md)', padding: 'var(--space-lg) 0'}}>
        {/* Header */}
        <div className="text-center mb-xl">
          <Link to="/" className="navbar-brand justify-center mb-md">
            <div className="navbar-logo">
              <span>C</span>
            </div>
            <span className="navbar-title">CampusConnect</span>
          </Link>
          <h1 className="text-h2 mb-sm" style={{color: 'var(--dark-gray)'}}>
            {t('auth.registerTitle', 'Create Your Account')}
          </h1>
          <p className="text-body" style={{color: 'var(--secondary-gray)'}}>
            {t('auth.registerSubtitle', 'Join the student community and start building your network')}
          </p>
        </div>

        {/* Register Form */}
        <div className="card">
          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{
                padding: 'var(--space-md)',
                marginBottom: 'var(--space-lg)',
                backgroundColor: '#FEF2F2',
                border: '1px solid #FECACA',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--error)'
              }}>
                <p className="text-body-small">{error}</p>
              </div>
            )}

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-md mb-lg">
              <div className="form-group">
                <label htmlFor="firstName" className="form-label">
                  {t('auth.firstName', 'First Name')} <span style={{color: 'var(--error)'}}>*</span>
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className={`form-input ${errors.firstName ? 'error' : ''}`}
                  placeholder="Enter your first name"
                />
                {errors.firstName && (
                  <p className="form-error mt-xs">{errors.firstName}</p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="lastName" className="form-label">
                  {t('auth.lastName', 'Last Name')} <span style={{color: 'var(--error)'}}>*</span>
                </label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className={`form-input ${errors.lastName ? 'error' : ''}`}
                  placeholder="Enter your last name"
                />
                {errors.lastName && (
                  <p className="form-error mt-xs">{errors.lastName}</p>
                )}
              </div>
            </div>

            {/* Email Field */}
            <div className="form-group mb-lg">
              <label htmlFor="email" className="form-label">
                {t('auth.email', 'Email Address')} <span style={{color: 'var(--error)'}}>*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="Enter your email address"
              />
              {errors.email && (
                <p className="form-error mt-xs">{errors.email}</p>
              )}
            </div>

            {/* Phone Field */}
            <div className="form-group mb-lg">
              <label htmlFor="phone" className="form-label">
                {t('auth.phone', 'Phone Number')} <span style={{color: 'var(--error)'}}>*</span>
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={`form-input ${errors.phone ? 'error' : ''}`}
                placeholder="Enter your phone number"
              />
              {errors.phone && (
                <p className="form-error mt-xs">{errors.phone}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="form-group mb-lg">
              <label htmlFor="password" className="form-label">
                {t('auth.password', 'Password')} <span style={{color: 'var(--error)'}}>*</span>
              </label>
              <div style={{position: 'relative'}}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  placeholder="Create a strong password"
                  style={{paddingRight: '3rem'}}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: 'var(--space-sm)',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--secondary-gray)',
                    cursor: 'pointer'
                  }}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {errors.password && (
                <p className="form-error mt-xs">{errors.password}</p>
              )}
              <p className="text-caption mt-xs" style={{color: 'var(--secondary-gray)'}}>
                Must be 8+ characters with uppercase, lowercase, and number
              </p>
            </div>

            {/* Confirm Password Field */}
            <div className="form-group mb-lg">
              <label htmlFor="confirmPassword" className="form-label">
                {t('auth.confirmPassword', 'Confirm Password')} <span style={{color: 'var(--error)'}}>*</span>
              </label>
              <div style={{position: 'relative'}}>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                  placeholder="Confirm your password"
                  style={{paddingRight: '3rem'}}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: 'absolute',
                    right: 'var(--space-sm)',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--secondary-gray)',
                    cursor: 'pointer'
                  }}
                >
                  {showConfirmPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="form-error mt-xs">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Terms and Conditions */}
            <div className="form-group mb-lg">
              <label className="flex items-start gap-sm">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={formData.acceptTerms}
                  onChange={handleChange}
                  style={{
                    marginTop: '0.125rem',
                    accentColor: 'var(--primary-blue)'
                  }}
                />
                <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
                  I agree to the{' '}
                  <Link 
                    to="/terms" 
                    style={{color: 'var(--primary-blue)', textDecoration: 'none'}}
                    target="_blank"
                  >
                    Terms of Service
                  </Link>
                  {' '}and{' '}
                  <Link 
                    to="/privacy" 
                    style={{color: 'var(--primary-blue)', textDecoration: 'none'}}
                    target="_blank"
                  >
                    Privacy Policy
                  </Link>
                </span>
              </label>
              {errors.acceptTerms && (
                <p className="form-error mt-xs">{errors.acceptTerms}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full"
              style={{width: '100%', justifyContent: 'center', marginBottom: 'var(--space-lg)'}}
            >
              {loading ? (
                <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-xs)'}}>
                  <LoadingSpinner size="small" />
                  <span>{t('auth.creatingAccount', 'Creating Account...')}</span>
                </div>
              ) : (
                t('auth.createAccount', 'Create Account')
              )}
            </button>

            {/* Login Link */}
            <div style={{textAlign: 'center', paddingTop: 'var(--space-lg)', borderTop: '1px solid var(--medium-gray)'}}>
              <p className="text-body" style={{color: 'var(--secondary-gray)'}}>
                {t('auth.alreadyHaveAccount', 'Already have an account?')}{' '}
                <Link 
                  to="/login" 
                  style={{
                    color: 'var(--primary-blue)',
                    textDecoration: 'none',
                    fontWeight: '500'
                  }}
                >
                  {t('auth.signIn', 'Sign In')}
                </Link>
              </p>
            </div>
          </form>
        </div>

        {/* Language Switcher */}
        <div className="flex justify-center mt-lg">
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
};

export default Register;