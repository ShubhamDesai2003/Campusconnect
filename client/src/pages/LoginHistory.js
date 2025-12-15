import React from 'react';
import { useTranslation } from 'react-i18next';

const LoginHistory = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          {t('nav.loginHistory')}
        </h1>
        
        <div className="text-center py-16">
          <div className="w-24 h-24 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Login History & Security Coming Soon
          </h2>
          <p className="text-gray-600">
            Monitor your login activity, device tracking, and security alerts.
            <br />
            <span className="text-sm text-gray-500 mt-2 block">
              Features: Device detection, IP geolocation, suspicious activity monitoring
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginHistory;