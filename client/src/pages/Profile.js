import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile } from '../store/slices/authSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ProfileHeader = ({ user, isEditing, onEdit, onSave, onCancel, loading }) => {
  return (
    <div className="card" style={{
      background: 'linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)',
      color: 'var(--white)',
      marginBottom: 'var(--space-xl)'
    }}>
      <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-xl)'}}>
        {/* Profile Picture */}
        <div style={{position: 'relative'}}>
          <img
            src={user?.avatar || '/default-avatar.png'}
            alt={user?.firstName || 'Profile'}
            style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '4px solid rgba(255,255,255,0.2)'
            }}
          />
          <button
            onClick={() => document.getElementById('avatar-upload').click()}
            style={{
              position: 'absolute',
              bottom: '8px',
              right: '8px',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'var(--white)',
              color: 'var(--primary-blue)',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.875rem'
            }}
          >
            📷
          </button>
          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file && onEdit) {
                const formData = new FormData();
                formData.append('avatar', file);
                onEdit(formData);
              }
            }}
            style={{ display: 'none' }}
          />
        </div>

        {/* User Info */}
        <div style={{flex: 1}}>
          <h1 className="text-h1" style={{color: 'var(--white)', marginBottom: 'var(--space-sm)'}}>
            {user?.firstName} {user?.lastName}
          </h1>
          <p className="text-body" style={{color: 'rgba(255,255,255,0.9)', marginBottom: 'var(--space-md)'}}>
            {user?.email}
          </p>
          
          <div style={{display: 'flex', gap: 'var(--space-lg)', marginBottom: 'var(--space-lg)'}}>
            <div style={{textAlign: 'center'}}>
              <div className="text-h3" style={{color: 'var(--white)', fontWeight: '700'}}>
                {user?.stats?.posts || 0}
              </div>
              <div style={{color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem'}}>
                Posts
              </div>
            </div>
            <div style={{textAlign: 'center'}}>
              <div className="text-h3" style={{color: 'var(--white)', fontWeight: '700'}}>
                {user?.stats?.friends || 0}
              </div>
              <div style={{color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem'}}>
                Friends
              </div>
            </div>
            <div style={{textAlign: 'center'}}>
              <div className="text-h3" style={{color: 'var(--white)', fontWeight: '700'}}>
                {user?.stats?.views || 0}
              </div>
              <div style={{color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem'}}>
                Profile Views
              </div>
            </div>
          </div>

          <div style={{display: 'flex', gap: 'var(--space-md)'}}>
            {isEditing ? (
              <>
                <button
                  onClick={onSave}
                  disabled={loading}
                  className="btn"
                  style={{
                    backgroundColor: 'var(--accent-green)',
                    color: 'var(--white)',
                    border: 'none'
                  }}
                >
                  {loading ? <LoadingSpinner size="small" /> : '✓ Save Changes'}
                </button>
                <button
                  onClick={onCancel}
                  className="btn"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    color: 'var(--white)',
                    border: '1px solid rgba(255,255,255,0.3)'
                  }}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={onEdit}
                className="btn"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  color: 'var(--white)',
                  border: '1px solid rgba(255,255,255,0.3)'
                }}
              >
                ✏️ Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoCard = ({ title, icon, children, isEditing = false }) => {
  return (
    <div className="card">
      <div className="flex items-center gap-md mb-lg">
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
        <h2 className="text-h3" style={{color: 'var(--dark-gray)'}}>
          {title}
        </h2>
        {isEditing && (
          <span style={{
            marginLeft: 'auto',
            fontSize: '0.75rem',
            color: 'var(--accent-green)',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Editing
          </span>
        )}
      </div>
      {children}
    </div>
  );
};

const Profile = () => {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    course: user?.course || '',
    year: user?.year || '',
    university: user?.university || '',
    location: user?.location || '',
    linkedin: user?.linkedin || '',
    github: user?.github || '',
    website: user?.website || ''
  });

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handlePhotoUpload = async (formData) => {
    try {
      await dispatch(updateProfile(formData));
      alert('Profile picture updated successfully!');
    } catch (error) {
      alert('Error updating profile picture. Please try again.');
    }
  };

  const handleSave = async () => {
    try {
      await dispatch(updateProfile(editData));
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (error) {
      alert('Error updating profile. Please try again.');
    }
  };

  const handleCancel = () => {
    setEditData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
      course: user?.course || '',
      year: user?.year || '',
      university: user?.university || '',
      location: user?.location || '',
      linkedin: user?.linkedin || '',
      github: user?.github || '',
      website: user?.website || ''
    });
    setIsEditing(false);
  };

  const handleInputChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div style={{minHeight: '100vh', background: 'var(--light-gray)'}}>
      <div className="container" style={{paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-xl)'}}>
        {/* Profile Header */}
        <ProfileHeader 
          user={user} 
          isEditing={isEditing} 
          onEdit={handlePhotoUpload}
          onSave={handleSave} 
          onCancel={handleCancel} 
          loading={loading} 
        />        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space-xl)',
          alignItems: 'start'
        }}>
          {/* Personal Information */}
          <InfoCard title="Personal Information" icon="👤" isEditing={isEditing}>
            <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-md)'}}>
              {isEditing ? (
                <>
                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)'}}>
                    <div className="form-group">
                      <label className="form-label">First Name</label>
                      <input
                        type="text"
                        value={editData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name</label>
                      <input
                        type="text"
                        value={editData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className="form-input"
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      value={editData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      value={editData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="form-input"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bio</label>
                    <textarea
                      value={editData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      className="form-input"
                      rows="3"
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                </>
              ) : (
                <>
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>Full Name</span>
                    <span className="text-body" style={{fontWeight: '500', color: 'var(--dark-gray)'}}>
                      {user?.firstName} {user?.lastName}
                    </span>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>Email</span>
                    <span className="text-body" style={{fontWeight: '500', color: 'var(--dark-gray)'}}>
                      {user?.email}
                    </span>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>Phone</span>
                    <span className="text-body" style={{fontWeight: '500', color: 'var(--dark-gray)'}}>
                      {user?.phone || 'Not provided'}
                    </span>
                  </div>
                  <div>
                    <span className="text-body-small" style={{color: 'var(--secondary-gray)', display: 'block', marginBottom: 'var(--space-xs)'}}>Bio</span>
                    <p className="text-body" style={{color: 'var(--dark-gray)', lineHeight: '1.6'}}>
                      {user?.bio || 'No bio added yet. Tell others about yourself!'}
                    </p>
                  </div>
                </>
              )}
            </div>
          </InfoCard>

          {/* Academic Information */}
          <InfoCard title="Academic Information" icon="🎓" isEditing={isEditing}>
            <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-md)'}}>
              {isEditing ? (
                <>
                  <div className="form-group">
                    <label className="form-label">University/College</label>
                    <input
                      type="text"
                      value={editData.university}
                      onChange={(e) => handleInputChange('university', e.target.value)}
                      className="form-input"
                      placeholder="Your university name"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Course/Program</label>
                    <input
                      type="text"
                      value={editData.course}
                      onChange={(e) => handleInputChange('course', e.target.value)}
                      className="form-input"
                      placeholder="Computer Science, Business, etc."
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Year of Study</label>
                    <select
                      value={editData.year}
                      onChange={(e) => handleInputChange('year', e.target.value)}
                      className="form-input"
                    >
                      <option value="">Select Year</option>
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year">4th Year</option>
                      <option value="Graduate">Graduate</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <input
                      type="text"
                      value={editData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className="form-input"
                      placeholder="City, State, Country"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>University</span>
                    <span className="text-body" style={{fontWeight: '500', color: 'var(--dark-gray)'}}>
                      {user?.university || 'Not specified'}
                    </span>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>Course</span>
                    <span className="text-body" style={{fontWeight: '500', color: 'var(--dark-gray)'}}>
                      {user?.course || 'Not specified'}
                    </span>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>Year</span>
                    <span className="text-body" style={{fontWeight: '500', color: 'var(--dark-gray)'}}>
                      {user?.year || 'Not specified'}
                    </span>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>Location</span>
                    <span className="text-body" style={{fontWeight: '500', color: 'var(--dark-gray)'}}>
                      {user?.location || 'Not specified'}
                    </span>
                  </div>
                </>
              )}
            </div>
          </InfoCard>

          {/* Social Links */}
          <InfoCard title="Social & Professional Links" icon="🔗" isEditing={isEditing}>
            <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-md)'}}>
              {isEditing ? (
                <>
                  <div className="form-group">
                    <label className="form-label">LinkedIn Profile</label>
                    <input
                      type="url"
                      value={editData.linkedin}
                      onChange={(e) => handleInputChange('linkedin', e.target.value)}
                      className="form-input"
                      placeholder="https://linkedin.com/in/yourprofile"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">GitHub Profile</label>
                    <input
                      type="url"
                      value={editData.github}
                      onChange={(e) => handleInputChange('github', e.target.value)}
                      className="form-input"
                      placeholder="https://github.com/yourusername"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Portfolio Website</label>
                    <input
                      type="url"
                      value={editData.website}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                      className="form-input"
                      placeholder="https://yourportfolio.com"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-sm)'}}>
                      <span style={{fontSize: '1.25rem'}}>💼</span>
                      <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>LinkedIn</span>
                    </div>
                    {user?.linkedin ? (
                      <a
                        href={user.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-body"
                        style={{color: 'var(--primary-blue)', textDecoration: 'none'}}
                      >
                        View Profile →
                      </a>
                    ) : (
                      <span className="text-body" style={{color: 'var(--secondary-gray)'}}>Not added</span>
                    )}
                  </div>
                  
                  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-sm)'}}>
                      <span style={{fontSize: '1.25rem'}}>🖥️</span>
                      <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>GitHub</span>
                    </div>
                    {user?.github ? (
                      <a
                        href={user.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-body"
                        style={{color: 'var(--primary-blue)', textDecoration: 'none'}}
                      >
                        View Profile →
                      </a>
                    ) : (
                      <span className="text-body" style={{color: 'var(--secondary-gray)'}}>Not added</span>
                    )}
                  </div>

                  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-sm)'}}>
                      <span style={{fontSize: '1.25rem'}}>🌐</span>
                      <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>Portfolio</span>
                    </div>
                    {user?.website ? (
                      <a
                        href={user.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-body"
                        style={{color: 'var(--primary-blue)', textDecoration: 'none'}}
                      >
                        Visit Website →
                      </a>
                    ) : (
                      <span className="text-body" style={{color: 'var(--secondary-gray)'}}>Not added</span>
                    )}
                  </div>
                </>
              )}
            </div>
          </InfoCard>

          {/* Recent Activity */}
          <InfoCard title="Recent Activity" icon="📈">
            <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-md)'}}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-md)',
                padding: 'var(--space-md)',
                backgroundColor: 'var(--light-gray)',
                borderRadius: 'var(--radius-sm)'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-blue)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--white)',
                  fontSize: '0.875rem'
                }}>
                  ✍️
                </div>
                <div style={{flex: 1}}>
                  <div className="text-body-small" style={{fontWeight: '500', color: 'var(--dark-gray)'}}>
                    Created a new post
                  </div>
                  <div className="text-caption" style={{color: 'var(--secondary-gray)'}}>
                    2 hours ago
                  </div>
                </div>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-md)',
                padding: 'var(--space-md)',
                backgroundColor: 'var(--light-gray)',
                borderRadius: 'var(--radius-sm)'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-green)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--white)',
                  fontSize: '0.875rem'
                }}>
                  👥
                </div>
                <div style={{flex: 1}}>
                  <div className="text-body-small" style={{fontWeight: '500', color: 'var(--dark-gray)'}}>
                    Connected with 3 new friends
                  </div>
                  <div className="text-caption" style={{color: 'var(--secondary-gray)'}}>
                    1 day ago
                  </div>
                </div>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-md)',
                padding: 'var(--space-md)',
                backgroundColor: 'var(--light-gray)',
                borderRadius: 'var(--radius-sm)'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#8B5CF6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--white)',
                  fontSize: '0.875rem'
                }}>
                  📄
                </div>
                <div style={{flex: 1}}>
                  <div className="text-body-small" style={{fontWeight: '500', color: 'var(--dark-gray)'}}>
                    Updated resume
                  </div>
                  <div className="text-caption" style={{color: 'var(--secondary-gray)'}}>
                    3 days ago
                  </div>
                </div>
              </div>
            </div>
          </InfoCard>
        </div>
      </div>
    </div>
  );
};

export default Profile;