import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import LoadingSpinner from '../components/common/LoadingSpinner';

const StepIndicator = ({ currentStep, totalSteps, onStepClick }) => {
  const steps = [
    { id: 1, title: 'Personal Info', icon: '👤' },
    { id: 2, title: 'Experience', icon: '💼' },
    { id: 3, title: 'Education', icon: '🎓' },
    { id: 4, title: 'Skills', icon: '⚡' },
    { id: 5, title: 'Preview', icon: '👀' }
  ];

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 'var(--space-md)',
      marginBottom: 'var(--space-xl)',
      padding: 'var(--space-lg)',
      backgroundColor: 'var(--white)',
      borderRadius: 'var(--radius-md)',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
    }}>
      {steps.map((step, index) => (
        <React.Fragment key={step.id}>
          <div
            onClick={() => onStepClick(step.id)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)'
            }}
          >
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
              marginBottom: 'var(--space-xs)',
              backgroundColor: currentStep >= step.id ? 'var(--primary-blue)' : 'var(--light-gray)',
              color: currentStep >= step.id ? 'var(--white)' : 'var(--secondary-gray)',
              transition: 'all var(--transition-fast)'
            }}>
              {currentStep > step.id ? '✓' : step.icon}
            </div>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: '600',
              color: currentStep >= step.id ? 'var(--primary-blue)' : 'var(--secondary-gray)'
            }}>
              {step.title}
            </span>
          </div>
          
          {index < steps.length - 1 && (
            <div style={{
              width: '40px',
              height: '2px',
              backgroundColor: currentStep > step.id ? 'var(--primary-blue)' : 'var(--medium-gray)',
              transition: 'all var(--transition-fast)'
            }} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

const PersonalInfoStep = ({ data, onChange }) => {
  return (
    <div className="card">
      <h2 className="text-h2 mb-lg" style={{color: 'var(--dark-gray)'}}>
        Personal Information
      </h2>
      
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)'}}>
        <div className="form-group">
          <label className="form-label">Full Name *</label>
          <input
            type="text"
            value={data.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            className="form-input"
            placeholder="Enter your full name"
            required
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Email Address *</label>
          <input
            type="email"
            value={data.email}
            onChange={(e) => onChange('email', e.target.value)}
            className="form-input"
            placeholder="your.email@university.edu"
            required
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Phone Number</label>
          <input
            type="tel"
            value={data.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            className="form-input"
            placeholder="+91 98765 43210"
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">LinkedIn Profile</label>
          <input
            type="url"
            value={data.linkedin}
            onChange={(e) => onChange('linkedin', e.target.value)}
            className="form-input"
            placeholder="https://linkedin.com/in/yourprofile"
          />
        </div>
      </div>
      
      <div className="form-group">
        <label className="form-label">Address</label>
        <textarea
          value={data.address}
          onChange={(e) => onChange('address', e.target.value)}
          className="form-input"
          rows="3"
          placeholder="Your current address"
        />
      </div>
      
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)'}}>
        <div className="form-group">
          <label className="form-label">GitHub Profile</label>
          <input
            type="url"
            value={data.github}
            onChange={(e) => onChange('github', e.target.value)}
            className="form-input"
            placeholder="https://github.com/yourusername"
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Portfolio Website</label>
          <input
            type="url"
            value={data.website}
            onChange={(e) => onChange('website', e.target.value)}
            className="form-input"
            placeholder="https://yourportfolio.com"
          />
        </div>
      </div>
    </div>
  );
};

const ExperienceStep = ({ data, onAdd, onUpdate, onRemove }) => {
  return (
    <div className="card">
      <div className="flex justify-between items-center mb-lg">
        <h2 className="text-h2" style={{color: 'var(--dark-gray)'}}>
          Work Experience
        </h2>
        <button onClick={onAdd} className="btn btn-primary">
          ➕ Add Experience
        </button>
      </div>
      
      {data.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: 'var(--space-3xl)',
          color: 'var(--secondary-gray)'
        }}>
          <div style={{fontSize: '3rem', marginBottom: 'var(--space-lg)'}}>💼</div>
          <h3 className="text-h3 mb-md">No Experience Added</h3>
          <p className="text-body">Add your internships, jobs, or volunteer work to showcase your experience.</p>
        </div>
      ) : (
        <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)'}}>
          {data.map((exp) => (
            <div key={exp.id} style={{
              border: '1px solid var(--medium-gray)',
              borderRadius: 'var(--radius-sm)',
              padding: 'var(--space-lg)',
              backgroundColor: 'var(--light-gray)'
            }}>
              <div className="flex justify-between items-start mb-md">
                <h4 className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)'}}>
                  Experience #{data.indexOf(exp) + 1}
                </h4>
                <button
                  onClick={() => onRemove(exp.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--error)',
                    cursor: 'pointer',
                    fontSize: '1.25rem'
                  }}
                >
                  🗑️
                </button>
              </div>
              
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)'}}>
                <div className="form-group">
                  <label className="form-label">Company/Organization</label>
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => onUpdate(exp.id, 'company', e.target.value)}
                    className="form-input"
                    placeholder="Company name"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Position/Role</label>
                  <input
                    type="text"
                    value={exp.position}
                    onChange={(e) => onUpdate(exp.id, 'position', e.target.value)}
                    className="form-input"
                    placeholder="Your role"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input
                    type="month"
                    value={exp.startDate}
                    onChange={(e) => onUpdate(exp.id, 'startDate', e.target.value)}
                    className="form-input"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-sm)'}}>
                    <input
                      type="month"
                      value={exp.endDate}
                      onChange={(e) => onUpdate(exp.id, 'endDate', e.target.value)}
                      className="form-input"
                      disabled={exp.current}
                    />
                    <label style={{display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', fontSize: '0.875rem'}}>
                      <input
                        type="checkbox"
                        checked={exp.current}
                        onChange={(e) => onUpdate(exp.id, 'current', e.target.checked)}
                      />
                      Current
                    </label>
                  </div>
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  value={exp.description}
                  onChange={(e) => onUpdate(exp.id, 'description', e.target.value)}
                  className="form-input"
                  rows="4"
                  placeholder="Describe your responsibilities and achievements..."
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const EducationStep = ({ data, onAdd, onUpdate, onRemove }) => {
  return (
    <div className="card">
      <div className="flex justify-between items-center mb-lg">
        <h2 className="text-h2" style={{color: 'var(--dark-gray)'}}>
          Education
        </h2>
        <button onClick={onAdd} className="btn btn-primary">
          ➕ Add Education
        </button>
      </div>
      
      {data.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: 'var(--space-3xl)',
          color: 'var(--secondary-gray)'
        }}>
          <div style={{fontSize: '3rem', marginBottom: 'var(--space-lg)'}}>🎓</div>
          <h3 className="text-h3 mb-md">No Education Added</h3>
          <p className="text-body">Add your academic qualifications and achievements.</p>
        </div>
      ) : (
        <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)'}}>
          {data.map((edu) => (
            <div key={edu.id} style={{
              border: '1px solid var(--medium-gray)',
              borderRadius: 'var(--radius-sm)',
              padding: 'var(--space-lg)',
              backgroundColor: 'var(--light-gray)'
            }}>
              <div className="flex justify-between items-start mb-md">
                <h4 className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)'}}>
                  Education #{data.indexOf(edu) + 1}
                </h4>
                <button
                  onClick={() => onRemove(edu.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--error)',
                    cursor: 'pointer',
                    fontSize: '1.25rem'
                  }}
                >
                  🗑️
                </button>
              </div>
              
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)'}}>
                <div className="form-group">
                  <label className="form-label">Institution</label>
                  <input
                    type="text"
                    value={edu.institution}
                    onChange={(e) => onUpdate(edu.id, 'institution', e.target.value)}
                    className="form-input"
                    placeholder="University/College name"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Degree</label>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => onUpdate(edu.id, 'degree', e.target.value)}
                    className="form-input"
                    placeholder="Bachelor's, Master's, etc."
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Field of Study</label>
                  <input
                    type="text"
                    value={edu.field}
                    onChange={(e) => onUpdate(edu.id, 'field', e.target.value)}
                    className="form-input"
                    placeholder="Computer Science, Business, etc."
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">GPA/Percentage</label>
                  <input
                    type="text"
                    value={edu.gpa}
                    onChange={(e) => onUpdate(edu.id, 'gpa', e.target.value)}
                    className="form-input"
                    placeholder="3.8/4.0 or 85%"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Start Year</label>
                  <input
                    type="number"
                    value={edu.startYear}
                    onChange={(e) => onUpdate(edu.id, 'startYear', e.target.value)}
                    className="form-input"
                    placeholder="2020"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">End Year</label>
                  <input
                    type="number"
                    value={edu.endYear}
                    onChange={(e) => onUpdate(edu.id, 'endYear', e.target.value)}
                    className="form-input"
                    placeholder="2024"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const SkillsStep = ({ data, onAdd, onRemove, summary, onSummaryChange }) => {
  const [newSkill, setNewSkill] = useState('');

  const handleAddSkill = () => {
    if (newSkill.trim() && !data.includes(newSkill.trim())) {
      onAdd(newSkill.trim());
      setNewSkill('');
    }
  };

  const skillCategories = {
    'Programming Languages': ['JavaScript', 'Python', 'Java', 'C++', 'TypeScript', 'Go', 'Rust'],
    'Frameworks & Libraries': ['React', 'Node.js', 'Angular', 'Vue.js', 'Express', 'Django', 'Spring'],
    'Tools & Technologies': ['Git', 'Docker', 'AWS', 'MongoDB', 'PostgreSQL', 'Redis', 'Kubernetes'],
    'Soft Skills': ['Leadership', 'Communication', 'Problem Solving', 'Team Work', 'Project Management']
  };

  return (
    <div>
      {/* Professional Summary */}
      <div className="card mb-lg">
        <h2 className="text-h2 mb-lg" style={{color: 'var(--dark-gray)'}}>
          Professional Summary
        </h2>
        <div className="form-group">
          <label className="form-label">About You</label>
          <textarea
            value={summary}
            onChange={(e) => onSummaryChange(e.target.value)}
            className="form-input"
            rows="5"
            placeholder="Write a compelling summary that highlights your key strengths, experience, and career objectives..."
          />
          <div className="text-caption mt-xs" style={{color: 'var(--secondary-gray)'}}>
            {summary.length}/500 characters
          </div>
        </div>
      </div>

      {/* Skills Section */}
      <div className="card">
        <h2 className="text-h2 mb-lg" style={{color: 'var(--dark-gray)'}}>
          Skills & Expertise
        </h2>
        
        {/* Add Skill */}
        <div className="flex gap-md mb-lg">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            className="form-input"
            placeholder="Type a skill and press Enter"
            onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
            style={{flex: 1}}
          />
          <button
            onClick={handleAddSkill}
            disabled={!newSkill.trim()}
            className="btn btn-primary"
          >
            Add Skill
          </button>
        </div>

        {/* Current Skills */}
        {data.length > 0 && (
          <div style={{marginBottom: 'var(--space-lg)'}}>
            <h3 className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)', marginBottom: 'var(--space-md)'}}>
              Your Skills ({data.length})
            </h3>
            <div style={{display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)'}}>
              {data.map((skill, index) => (
                <span
                  key={index}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 'var(--space-xs)',
                    padding: 'var(--space-xs) var(--space-sm)',
                    backgroundColor: 'var(--primary-blue)',
                    color: 'var(--white)',
                    borderRadius: '20px',
                    fontSize: '0.875rem',
                    fontWeight: '500'
                  }}
                >
                  {skill}
                  <button
                    onClick={() => onRemove(skill)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--white)',
                      cursor: 'pointer',
                      marginLeft: 'var(--space-xs)'
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Suggested Skills */}
        <div>
          <h3 className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)', marginBottom: 'var(--space-md)'}}>
            Popular Skills by Category
          </h3>
          {Object.entries(skillCategories).map(([category, skills]) => (
            <div key={category} style={{marginBottom: 'var(--space-lg)'}}>
              <h4 className="text-body-small" style={{
                fontWeight: '600',
                color: 'var(--secondary-gray)',
                marginBottom: 'var(--space-sm)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                {category}
              </h4>
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 'var(--space-xs)'}}>
                {skills.map((skill) => (
                  <button
                    key={skill}
                    onClick={() => !data.includes(skill) && onAdd(skill)}
                    disabled={data.includes(skill)}
                    style={{
                      padding: 'var(--space-xs) var(--space-sm)',
                      border: '1px solid var(--medium-gray)',
                      borderRadius: '16px',
                      backgroundColor: data.includes(skill) ? 'var(--light-gray)' : 'var(--white)',
                      color: data.includes(skill) ? 'var(--secondary-gray)' : 'var(--dark-gray)',
                      cursor: data.includes(skill) ? 'default' : 'pointer',
                      fontSize: '0.75rem',
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    {data.includes(skill) ? '✓ ' : '+ '}{skill}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const PreviewStep = ({ data, onDownload, onEdit }) => {
  return (
    <div>
      <div className="card mb-lg">
        <div className="flex justify-between items-center mb-lg">
          <h2 className="text-h2" style={{color: 'var(--dark-gray)'}}>
            Resume Preview
          </h2>
          <div className="flex gap-md">
            <button onClick={onEdit} className="btn btn-outline">
              ✏️ Edit Resume
            </button>
            <button onClick={onDownload} className="btn btn-primary">
              📄 Download PDF
            </button>
          </div>
        </div>

        {/* Resume Preview */}
        <div style={{
          backgroundColor: 'var(--white)',
          border: '1px solid var(--medium-gray)',
          borderRadius: 'var(--radius-sm)',
          padding: 'var(--space-3xl)',
          maxHeight: '800px',
          overflow: 'auto',
          fontFamily: 'serif'
        }}>
          {/* Header */}
          <div style={{textAlign: 'center', marginBottom: 'var(--space-xl)', borderBottom: '2px solid var(--dark-gray)', paddingBottom: 'var(--space-lg)'}}>
            <h1 style={{fontSize: '2rem', fontWeight: 'bold', color: 'var(--dark-gray)', margin: 0}}>
              {data.personalInfo.fullName || 'Your Name'}
            </h1>
            <div style={{marginTop: 'var(--space-sm)', color: 'var(--secondary-gray)'}}>
              {data.personalInfo.email} {data.personalInfo.phone && ` • ${data.personalInfo.phone}`}
            </div>
            {data.personalInfo.linkedin && (
              <div style={{marginTop: 'var(--space-xs)', color: 'var(--primary-blue)'}}>
                LinkedIn: {data.personalInfo.linkedin}
              </div>
            )}
          </div>

          {/* Summary */}
          {data.summary && (
            <div style={{marginBottom: 'var(--space-xl)'}}>
              <h2 style={{fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--dark-gray)', marginBottom: 'var(--space-md)', borderBottom: '1px solid var(--medium-gray)', paddingBottom: 'var(--space-xs)'}}>
                Professional Summary
              </h2>
              <p style={{lineHeight: 1.6, color: 'var(--dark-gray)'}}>
                {data.summary}
              </p>
            </div>
          )}

          {/* Experience */}
          {data.experience.length > 0 && (
            <div style={{marginBottom: 'var(--space-xl)'}}>
              <h2 style={{fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--dark-gray)', marginBottom: 'var(--space-md)', borderBottom: '1px solid var(--medium-gray)', paddingBottom: 'var(--space-xs)'}}>
                Work Experience
              </h2>
              {data.experience.map((exp, index) => (
                <div key={index} style={{marginBottom: 'var(--space-lg)'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-xs)'}}>
                    <h3 style={{fontWeight: '600', color: 'var(--dark-gray)', margin: 0}}>
                      {exp.position} - {exp.company}
                    </h3>
                    <span style={{fontSize: '0.875rem', color: 'var(--secondary-gray)'}}>
                      {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  <p style={{color: 'var(--dark-gray)', lineHeight: 1.5, margin: 0}}>
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          {data.education.length > 0 && (
            <div style={{marginBottom: 'var(--space-xl)'}}>
              <h2 style={{fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--dark-gray)', marginBottom: 'var(--space-md)', borderBottom: '1px solid var(--medium-gray)', paddingBottom: 'var(--space-xs)'}}>
                Education
              </h2>
              {data.education.map((edu, index) => (
                <div key={index} style={{marginBottom: 'var(--space-md)'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                    <div>
                      <h3 style={{fontWeight: '600', color: 'var(--dark-gray)', margin: 0}}>
                        {edu.degree} in {edu.field}
                      </h3>
                      <p style={{color: 'var(--secondary-gray)', margin: 0}}>
                        {edu.institution} {edu.gpa && ` • GPA: ${edu.gpa}`}
                      </p>
                    </div>
                    <span style={{fontSize: '0.875rem', color: 'var(--secondary-gray)'}}>
                      {edu.startYear} - {edu.endYear}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Skills */}
          {data.skills.length > 0 && (
            <div>
              <h2 style={{fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--dark-gray)', marginBottom: 'var(--space-md)', borderBottom: '1px solid var(--medium-gray)', paddingBottom: 'var(--space-xs)'}}>
                Skills
              </h2>
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)'}}>
                {data.skills.map((skill, index) => (
                  <span key={index} style={{
                    padding: 'var(--space-xs) var(--space-sm)',
                    backgroundColor: 'var(--light-gray)',
                    borderRadius: '4px',
                    fontSize: '0.875rem',
                    color: 'var(--dark-gray)'
                  }}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Resume = () => {
  const { t } = useTranslation();
  const { user } = useSelector((state) => state.auth);
  const [activeStep, setActiveStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [resumeData, setResumeData] = useState({
    personalInfo: {
      fullName: user?.firstName + ' ' + user?.lastName || '',
      email: user?.email || '',
      phone: '',
      address: '',
      linkedin: '',
      github: '',
      website: ''
    },
    summary: '',
    experience: [],
    education: [],
    skills: []
  });

  const handlePersonalInfoChange = (field, value) => {
    setResumeData(prev => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value
      }
    }));
  };

  const addExperience = () => {
    setResumeData(prev => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id: Date.now(),
          company: '',
          position: '',
          startDate: '',
          endDate: '',
          current: false,
          description: ''
        }
      ]
    }));
  };

  const updateExperience = (id, field, value) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.map(exp =>
        exp.id === id ? { ...exp, [field]: value } : exp
      )
    }));
  };

  const removeExperience = (id) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.filter(exp => exp.id !== id)
    }));
  };

  const addEducation = () => {
    setResumeData(prev => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: Date.now(),
          institution: '',
          degree: '',
          field: '',
          gpa: '',
          startYear: '',
          endYear: ''
        }
      ]
    }));
  };

  const updateEducation = (id, field, value) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.map(edu =>
        edu.id === id ? { ...edu, [field]: value } : edu
      )
    }));
  };

  const removeEducation = (id) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.filter(edu => edu.id !== id)
    }));
  };

  const addSkill = (skill) => {
    setResumeData(prev => ({
      ...prev,
      skills: [...prev.skills, skill]
    }));
  };

  const removeSkill = (skill) => {
    setResumeData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  const updateSummary = (summary) => {
    setResumeData(prev => ({
      ...prev,
      summary
    }));
  };

  const handleDownload = async () => {
    setLoading(true);
    try {
      // Destructure data for easier access
      const { personalInfo, summary, experience, education, skills } = resumeData;
      
      // Generate HTML content for the resume
      const resumeHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>${personalInfo.fullName} - Resume</title>
          <style>
            body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563EB; padding-bottom: 20px; }
            .name { font-size: 28px; font-weight: bold; color: #2563EB; margin: 0; }
            .contact { font-size: 14px; color: #666; margin: 10px 0; }
            .section { margin-bottom: 25px; }
            .section-title { font-size: 18px; font-weight: bold; color: #2563EB; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 15px; }
            .experience-item { margin-bottom: 15px; }
            .job-title { font-weight: bold; color: #333; }
            .company { color: #666; font-style: italic; }
            .duration { color: #888; font-size: 14px; }
            .skills { display: flex; flex-wrap: wrap; gap: 8px; }
            .skill-tag { background: #f0f9ff; color: #2563EB; padding: 4px 8px; border-radius: 4px; font-size: 12px; }
            .summary { background: #f9fafb; padding: 15px; border-radius: 8px; font-style: italic; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="name">${personalInfo.fullName}</h1>
            <div class="contact">
              📧 ${personalInfo.email} | 📱 ${personalInfo.phone} | 📍 ${personalInfo.address}
            </div>
            ${personalInfo.linkedin ? `<div class="contact">🔗 LinkedIn: ${personalInfo.linkedin}</div>` : ''}
            ${personalInfo.github ? `<div class="contact">💻 GitHub: ${personalInfo.github}</div>` : ''}
          </div>

          ${summary ? `
          <div class="section">
            <h2 class="section-title">Professional Summary</h2>
            <div class="summary">${summary}</div>
          </div>
          ` : ''}

          ${experience.length > 0 ? `
          <div class="section">
            <h2 class="section-title">Work Experience</h2>
            ${experience.map(exp => `
              <div class="experience-item">
                <div class="job-title">${exp.position}</div>
                <div class="company">${exp.company}</div>
                <div class="duration">${exp.startDate} - ${exp.endDate || 'Present'}</div>
                <div style="margin-top: 8px;">${exp.description || ''}</div>
              </div>
            `).join('')}
          </div>
          ` : ''}

          ${education.length > 0 ? `
          <div class="section">
            <h2 class="section-title">Education</h2>
            ${education.map(edu => `
              <div class="experience-item">
                <div class="job-title">${edu.degree}</div>
                <div class="company">${edu.institution}</div>
                <div class="duration">${edu.startYear} - ${edu.endYear || 'Present'}</div>
                ${edu.gpa ? `<div>GPA: ${edu.gpa}</div>` : ''}
              </div>
            `).join('')}
          </div>
          ` : ''}

          ${skills.length > 0 ? `
          <div class="section">
            <h2 class="section-title">Skills</h2>
            <div class="skills">
              ${skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            </div>
          </div>
          ` : ''}
        </body>
        </html>
      `;

      // Create a blob with HTML content
      const blob = new Blob([resumeHTML], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      
      // Create download link
      const link = document.createElement('a');
      link.href = url;
      link.download = `${personalInfo.fullName.replace(/\s+/g, '_')}_Resume.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Error downloading resume:', error);
      alert('Error downloading resume. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (activeStep < 5) setActiveStep(activeStep + 1);
  };

  const prevStep = () => {
    if (activeStep > 1) setActiveStep(activeStep - 1);
  };

  return (
    <div style={{minHeight: '100vh', background: 'var(--light-gray)'}}>
      <div className="container" style={{paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-xl)'}}>
        {/* Header */}
        <div style={{textAlign: 'center', marginBottom: 'var(--space-xl)'}}>
          <h1 className="text-h1 mb-md" style={{color: 'var(--dark-gray)'}}>
            Professional Resume Builder
          </h1>
          <p className="text-body" style={{color: 'var(--secondary-gray)'}}>
            Create a professional resume that stands out to employers
          </p>
        </div>

        {/* Step Indicator */}
        <StepIndicator
          currentStep={activeStep}
          totalSteps={5}
          onStepClick={setActiveStep}
        />

        {/* Step Content */}
        <div>
          {activeStep === 1 && (
            <PersonalInfoStep
              data={resumeData.personalInfo}
              onChange={handlePersonalInfoChange}
            />
          )}
          
          {activeStep === 2 && (
            <ExperienceStep
              data={resumeData.experience}
              onAdd={addExperience}
              onUpdate={updateExperience}
              onRemove={removeExperience}
            />
          )}
          
          {activeStep === 3 && (
            <EducationStep
              data={resumeData.education}
              onAdd={addEducation}
              onUpdate={updateEducation}
              onRemove={removeEducation}
            />
          )}
          
          {activeStep === 4 && (
            <SkillsStep
              data={resumeData.skills}
              onAdd={addSkill}
              onRemove={removeSkill}
              summary={resumeData.summary}
              onSummaryChange={updateSummary}
            />
          )}
          
          {activeStep === 5 && (
            <PreviewStep
              data={resumeData}
              onDownload={handleDownload}
              onEdit={() => setActiveStep(1)}
            />
          )}
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-xl">
          <button
            onClick={prevStep}
            disabled={activeStep === 1}
            className="btn btn-outline"
            style={{visibility: activeStep === 1 ? 'hidden' : 'visible'}}
          >
            ← Previous Step
          </button>
          
          {activeStep < 5 ? (
            <button
              onClick={nextStep}
              className="btn btn-primary"
            >
              Next Step →
            </button>
          ) : (
            <button
              onClick={handleDownload}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? (
                <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-sm)'}}>
                  <LoadingSpinner size="small" />
                  <span>Generating PDF...</span>
                </div>
              ) : (
                '📄 Download Resume'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Resume;