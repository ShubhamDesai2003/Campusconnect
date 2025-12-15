import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import LoadingSpinner from '../components/common/LoadingSpinner';

const SettingsSection = ({ title, icon, children, isExpanded, onToggle }) => {
  return (
    <div className="card" style={{marginBottom: 'var(--space-lg)'}}>
      <div
        onClick={onToggle}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          padding: isExpanded ? '0 0 var(--space-lg) 0' : '0',
          borderBottom: isExpanded ? '1px solid var(--medium-gray)' : 'none',
          marginBottom: isExpanded ? 'var(--space-lg)' : '0'
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-md)'}}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: 'var(--light-gray)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.25rem'
          }}>
            {icon}
          </div>
          <h3 className="text-h3" style={{color: 'var(--dark-gray)'}}>
            {title}
          </h3>
        </div>
        <div style={{
          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform var(--transition-fast)',
          color: 'var(--secondary-gray)',
          fontSize: '1.5rem'
        }}>
          ▼
        </div>
      </div>
      
      {isExpanded && (
        <div style={{paddingTop: isExpanded ? 'var(--space-lg)' : '0'}}>
          {children}
        </div>
      )}
    </div>
  );
};

const ToggleSwitch = ({ enabled, onChange, label, description }) => {
  return (
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-lg)'}}>
      <div style={{flex: 1, marginRight: 'var(--space-md)'}}>
        <div className="text-body" style={{fontWeight: '500', color: 'var(--dark-gray)', marginBottom: 'var(--space-xs)'}}>
          {label}
        </div>
        <div className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
          {description}
        </div>
      </div>
      <button
        onClick={() => onChange(!enabled)}
        style={{
          width: '48px',
          height: '24px',
          borderRadius: '12px',
          border: 'none',
          backgroundColor: enabled ? 'var(--primary-blue)' : 'var(--medium-gray)',
          position: 'relative',
          cursor: 'pointer',
          transition: 'all var(--transition-fast)'
        }}
      >
        <div style={{
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          backgroundColor: 'var(--white)',
          position: 'absolute',
          top: '2px',
          left: enabled ? '26px' : '2px',
          transition: 'left var(--transition-fast)',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }} />
      </button>
    </div>
  );
};

const SelectField = ({ label, value, onChange, options, description }) => {
  return (
    <div style={{marginBottom: 'var(--space-lg)'}}>
      <div className="form-group">
        <label className="form-label">{label}</label>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="form-input"
        >
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {description && (
          <div className="text-caption" style={{color: 'var(--secondary-gray)', marginTop: 'var(--space-xs)'}}>
            {description}
          </div>
        )}
      </div>
    </div>
  );
};

const Settings = () => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
  
  const [expandedSections, setExpandedSections] = useState({
    account: true,
    privacy: false,
    notifications: false,
    appearance: false,
    language: false
  });

  const [settings, setSettings] = useState({
    // Account Settings
    twoFactorAuth: false,
    sessionTimeout: '30',
    
    // Privacy Settings
    profileVisibility: 'public',
    showEmail: false,
    showPhone: false,
    allowSearchByEmail: true,
    allowFriendRequests: true,
    
    // Notification Settings
    emailNotifications: true,
    postLikes: true,
    newMessages: true,
    friendRequests: true,
    systemUpdates: false,
    marketingEmails: false,
    
    // Appearance Settings
    theme: 'light',
    compactMode: false,
    fontSize: 'medium',
    
    // Language Settings
    language: 'en',
    timezone: 'Asia/Kolkata'
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const updateSetting = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const saveSettings = async () => {
    try {
      // Dispatch save settings action
      // await dispatch(updateSettings(settings));
      alert('Settings saved successfully!');
    } catch (error) {
      alert('Error saving settings. Please try again.');
    }
  };

  const resetToDefaults = () => {
    if (window.confirm('Are you sure you want to reset all settings to default values?')) {
      setSettings({
        twoFactorAuth: false,
        sessionTimeout: '30',
        profileVisibility: 'public',
        showEmail: false,
        showPhone: false,
        allowSearchByEmail: true,
        allowFriendRequests: true,
        emailNotifications: true,
        postLikes: true,
        newMessages: true,
        friendRequests: true,
        systemUpdates: false,
        marketingEmails: false,
        theme: 'light',
        compactMode: false,
        fontSize: 'medium',
        language: 'en',
        timezone: 'Asia/Kolkata'
      });
    }
  };

  return (
    <div style={{minHeight: '100vh', background: 'var(--light-gray)'}}>
      <div className="container" style={{paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-xl)'}}>
        {/* Header */}
        <div style={{marginBottom: 'var(--space-xl)'}}>
          <h1 className="text-h1 mb-sm" style={{color: 'var(--dark-gray)'}}>
            Settings & Preferences
          </h1>
          <p className="text-body" style={{color: 'var(--secondary-gray)'}}>
            Customize your CampusConnect experience and manage your account preferences
          </p>
        </div>

        {/* Quick Actions */}
        <div className="card mb-xl">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div>
              <h2 className="text-h3 mb-sm" style={{color: 'var(--dark-gray)'}}>
                Quick Actions
              </h2>
              <p className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
                Save changes or reset to default settings
              </p>
            </div>
            <div style={{display: 'flex', gap: 'var(--space-md)'}}>
              <button
                onClick={resetToDefaults}
                className="btn btn-outline"
              >
                🔄 Reset to Defaults
              </button>
              <button
                onClick={saveSettings}
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? <LoadingSpinner size="small" /> : '💾 Save All Changes'}
              </button>
            </div>
          </div>
        </div>

        {/* Settings Sections */}
        <div style={{maxWidth: '800px'}}>
          {/* Account Security */}
          <SettingsSection
            title="Account Security"
            icon="🔐"
            isExpanded={expandedSections.account}
            onToggle={() => toggleSection('account')}
          >
            <ToggleSwitch
              enabled={settings.twoFactorAuth}
              onChange={(value) => updateSetting('twoFactorAuth', value)}
              label="Two-Factor Authentication"
              description="Add an extra layer of security to your account with 2FA"
            />
            
            <SelectField
              label="Session Timeout"
              value={settings.sessionTimeout}
              onChange={(value) => updateSetting('sessionTimeout', value)}
              options={[
                { value: '15', label: '15 minutes' },
                { value: '30', label: '30 minutes' },
                { value: '60', label: '1 hour' },
                { value: '240', label: '4 hours' },
                { value: 'never', label: 'Never' }
              ]}
              description="Automatically log out after this period of inactivity"
            />

            <div style={{
              padding: 'var(--space-md)',
              backgroundColor: '#FEF2F2',
              border: '1px solid #FECACA',
              borderRadius: 'var(--radius-sm)',
              marginTop: 'var(--space-lg)'
            }}>
              <h4 className="text-body" style={{fontWeight: '600', color: '#DC2626', marginBottom: 'var(--space-sm)'}}>
                Danger Zone
              </h4>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <div>
                  <div className="text-body-small" style={{color: '#DC2626', marginBottom: 'var(--space-xs)'}}>
                    Delete Account
                  </div>
                  <div className="text-caption" style={{color: '#7F1D1D'}}>
                    Permanently delete your account and all data
                  </div>
                </div>
                <button
                  className="btn"
                  style={{
                    backgroundColor: '#DC2626',
                    color: 'var(--white)',
                    border: 'none',
                    fontSize: '0.875rem'
                  }}
                  onClick={() => alert('Account deletion feature coming soon')}
                >
                  Delete Account
                </button>
              </div>
            </div>
          </SettingsSection>

          {/* Privacy Settings */}
          <SettingsSection
            title="Privacy & Visibility"
            icon="🔒"
            isExpanded={expandedSections.privacy}
            onToggle={() => toggleSection('privacy')}
          >
            <SelectField
              label="Profile Visibility"
              value={settings.profileVisibility}
              onChange={(value) => updateSetting('profileVisibility', value)}
              options={[
                { value: 'public', label: 'Public - Anyone can view' },
                { value: 'friends', label: 'Friends Only' },
                { value: 'private', label: 'Private - Only me' }
              ]}
              description="Control who can view your profile information"
            />

            <ToggleSwitch
              enabled={settings.showEmail}
              onChange={(value) => updateSetting('showEmail', value)}
              label="Show Email on Profile"
              description="Display your email address on your public profile"
            />

            <ToggleSwitch
              enabled={settings.showPhone}
              onChange={(value) => updateSetting('showPhone', value)}
              label="Show Phone Number"
              description="Display your phone number to friends"
            />

            <ToggleSwitch
              enabled={settings.allowSearchByEmail}
              onChange={(value) => updateSetting('allowSearchByEmail', value)}
              label="Allow Search by Email"
              description="Let others find you using your email address"
            />

            <ToggleSwitch
              enabled={settings.allowFriendRequests}
              onChange={(value) => updateSetting('allowFriendRequests', value)}
              label="Allow Friend Requests"
              description="Allow other users to send you friend requests"
            />
          </SettingsSection>

          {/* Notification Settings */}
          <SettingsSection
            title="Notifications"
            icon="🔔"
            isExpanded={expandedSections.notifications}
            onToggle={() => toggleSection('notifications')}
          >
            <ToggleSwitch
              enabled={settings.emailNotifications}
              onChange={(value) => updateSetting('emailNotifications', value)}
              label="Email Notifications"
              description="Receive email notifications for important activities"
            />

            <div style={{
              marginLeft: 'var(--space-lg)',
              marginBottom: 'var(--space-lg)',
              opacity: settings.emailNotifications ? 1 : 0.5,
              pointerEvents: settings.emailNotifications ? 'auto' : 'none'
            }}>
              <ToggleSwitch
                enabled={settings.postLikes}
                onChange={(value) => updateSetting('postLikes', value)}
                label="Post Likes & Comments"
                description="Get notified when someone likes or comments on your posts"
              />

              <ToggleSwitch
                enabled={settings.newMessages}
                onChange={(value) => updateSetting('newMessages', value)}
                label="New Messages"
                description="Get notified about new direct messages"
              />

              <ToggleSwitch
                enabled={settings.friendRequests}
                onChange={(value) => updateSetting('friendRequests', value)}
                label="Friend Requests"
                description="Get notified about new friend requests"
              />

              <ToggleSwitch
                enabled={settings.systemUpdates}
                onChange={(value) => updateSetting('systemUpdates', value)}
                label="System Updates"
                description="Get notified about platform updates and maintenance"
              />
            </div>

            <ToggleSwitch
              enabled={settings.marketingEmails}
              onChange={(value) => updateSetting('marketingEmails', value)}
              label="Marketing Emails"
              description="Receive promotional content and feature announcements"
            />
          </SettingsSection>

          {/* Appearance Settings */}
          <SettingsSection
            title="Appearance"
            icon="🎨"
            isExpanded={expandedSections.appearance}
            onToggle={() => toggleSection('appearance')}
          >
            <SelectField
              label="Theme"
              value={settings.theme}
              onChange={(value) => updateSetting('theme', value)}
              options={[
                { value: 'light', label: '☀️ Light Theme' },
                { value: 'dark', label: '🌙 Dark Theme' },
                { value: 'auto', label: '🔄 Auto (System)' }
              ]}
              description="Choose your preferred color scheme"
            />

            <SelectField
              label="Font Size"
              value={settings.fontSize}
              onChange={(value) => updateSetting('fontSize', value)}
              options={[
                { value: 'small', label: 'Small' },
                { value: 'medium', label: 'Medium (Default)' },
                { value: 'large', label: 'Large' }
              ]}
              description="Adjust text size for better readability"
            />

            <ToggleSwitch
              enabled={settings.compactMode}
              onChange={(value) => updateSetting('compactMode', value)}
              label="Compact Mode"
              description="Reduce spacing and padding for a denser layout"
            />
          </SettingsSection>

          {/* Language & Region */}
          <SettingsSection
            title="Language & Region"
            icon="🌍"
            isExpanded={expandedSections.language}
            onToggle={() => toggleSection('language')}
          >
            <SelectField
              label="Language"
              value={settings.language}
              onChange={(value) => updateSetting('language', value)}
              options={[
                { value: 'en', label: 'English' },
                { value: 'hi', label: 'हिन्दी (Hindi)' },
                { value: 'es', label: 'Español' },
                { value: 'fr', label: 'Français' },
                { value: 'de', label: 'Deutsch' }
              ]}
              description="Choose your preferred language for the interface"
            />

            <SelectField
              label="Timezone"
              value={settings.timezone}
              onChange={(value) => updateSetting('timezone', value)}
              options={[
                { value: 'Asia/Kolkata', label: 'India Standard Time (IST)' },
                { value: 'America/New_York', label: 'Eastern Time (ET)' },
                { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
                { value: 'Europe/London', label: 'Greenwich Mean Time (GMT)' },
                { value: 'Asia/Tokyo', label: 'Japan Standard Time (JST)' }
              ]}
              description="Set your timezone for accurate time display"
            />
          </SettingsSection>
        </div>

        {/* Bottom Action Bar */}
        <div style={{
          position: 'sticky',
          bottom: 'var(--space-lg)',
          marginTop: 'var(--space-xl)',
          display: 'flex',
          justifyContent: 'center'
        }}>
          <div className="card" style={{
            display: 'flex',
            gap: 'var(--space-md)',
            padding: 'var(--space-md) var(--space-xl)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
          }}>
            <button
              onClick={resetToDefaults}
              className="btn btn-outline"
            >
              🔄 Reset All
            </button>
            <button
              onClick={saveSettings}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? <LoadingSpinner size="small" /> : '💾 Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;