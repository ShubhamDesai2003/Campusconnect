import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { forgotPassword, verifyOTP, resetPassword, clearError, clearResetState } from '../../store/slices/authSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import LanguageSwitcher from '../../components/common/LanguageSwitcher';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: email, 2: otp, 3: new password
  const [formData, setFormData] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { loading, error, resetEmail, otpSent, emailVerified } = useSelector((state) => state.auth);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    
    if (!formData.email.trim()) {
      setErrors({ email: t('auth.fieldRequired') });
      return;
    }
    
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setErrors({ email: t('auth.invalidEmail') });
      return;
    }
    
    dispatch(clearError());
    
    const result = await dispatch(forgotPassword(formData.email));
    
    if (forgotPassword.fulfilled.match(result)) {
      setStep(2);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    if (!formData.otp.trim()) {
      setErrors({ otp: t('auth.fieldRequired') });
      return;
    }
    
    dispatch(clearError());
    
    const result = await dispatch(verifyOTP({
      email: resetEmail || formData.email,
      otp: formData.otp
    }));
    
    if (verifyOTP.fulfilled.match(result)) {
      setStep(3);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    const newErrors = {};
    
    if (!formData.newPassword) {
      newErrors.newPassword = t('auth.fieldRequired');
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = t('auth.weakPassword');
    }
    
    if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = t('auth.passwordMismatch');
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    dispatch(clearError());
    
    const result = await dispatch(resetPassword({
      email: resetEmail || formData.email,
      otp: formData.otp,
      newPassword: formData.newPassword
    }));
    
    if (resetPassword.fulfilled.match(result)) {
      // Success - redirect to login
      dispatch(clearResetState());
      navigate('/login');
    }
  };

  React.useEffect(() => {
    return () => {
      dispatch(clearError());
      dispatch(clearResetState());
    };
  }, [dispatch]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="max-w-md w-full space-y-8">
        {/* Language Switcher */}
        <div className="flex justify-end">
          <LanguageSwitcher />
        </div>
        
        {/* Header */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 text-gradient">
            {t('auth.forgotPasswordTitle')}
          </h2>
          <p className="mt-2 text-gray-600">
            {step === 1 && t('auth.forgotPasswordSubtitle')}
            {step === 2 && t('auth.enterOTP')}
            {step === 3 && t('auth.resetPassword')}
          </p>
        </div>

        {/* Form */}
        <div className="glass-card p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}
          
          {otpSent && step === 2 && (
            <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
              {t('auth.otpSent')}
            </div>
          )}
          
          {emailVerified && step === 3 && (
            <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
              {t('auth.otpVerified')}
            </div>
          )}

          {/* Step 1: Email */}
          {step === 1 && (
            <form onSubmit={handleSendOTP} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('auth.email')}
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className={`form-input ${errors.email ? 'form-error' : ''}`}
                  placeholder={t('auth.email')}
                />
                {errors.email && (
                  <p className="error-message">{errors.email}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full btn-lg"
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    {t('common.loading')}
                  </>
                ) : (
                  t('auth.sendOTP')
                )}
              </button>
            </form>
          )}

          {/* Step 2: OTP Verification */}
          {step === 2 && (
            <form onSubmit={handleVerifyOTP} className="space-y-6">
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('auth.enterOTP')}
                </label>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  required
                  value={formData.otp}
                  onChange={handleChange}
                  className={`form-input ${errors.otp ? 'form-error' : ''}`}
                  placeholder="Enter 6-digit OTP"
                  maxLength="6"
                />
                {errors.otp && (
                  <p className="error-message">{errors.otp}</p>
                )}
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn btn-secondary flex-1"
                >
                  {t('common.back')}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary flex-1"
                >
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" />
                      {t('common.loading')}
                    </>
                  ) : (
                    t('auth.verifyOTP')
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Step 3: Reset Password */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-6">
              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('auth.password')}
                </label>
                <input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  required
                  value={formData.newPassword}
                  onChange={handleChange}
                  className={`form-input ${errors.newPassword ? 'form-error' : ''}`}
                  placeholder={t('auth.password')}
                />
                {errors.newPassword && (
                  <p className="error-message">{errors.newPassword}</p>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('auth.confirmPassword')}
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`form-input ${errors.confirmPassword ? 'form-error' : ''}`}
                  placeholder={t('auth.confirmPassword')}
                />
                {errors.confirmPassword && (
                  <p className="error-message">{errors.confirmPassword}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full btn-lg"
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    {t('common.loading')}
                  </>
                ) : (
                  t('auth.resetPassword')
                )}
              </button>
            </form>
          )}

          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="text-sm text-blue-600 hover:text-blue-500"
            >
              {t('common.back')} to {t('auth.login')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;