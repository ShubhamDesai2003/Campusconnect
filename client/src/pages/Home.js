import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../components/common/LanguageSwitcher';

const Home = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="navbar">
        <div className="navbar-container">
          <div className="navbar-brand">
            <div className="navbar-logo">
              <span>C</span>
            </div>
            <span className="navbar-title">CampusConnect</span>
          </div>
          
          <div className="flex items-center gap-md">
            <LanguageSwitcher />
            <Link
              to="/login"
              className="btn btn-outline"
            >
              {t('auth.login')}
            </Link>
            <Link
              to="/register"
              className="btn btn-primary"
            >
              {t('auth.register')}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="section" style={{background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', paddingTop: '5rem', paddingBottom: '5rem'}}>
        <div className="container text-center">
          <h1 className="text-h1 mb-md" style={{color: 'var(--dark-gray)'}}>
            <span className="navbar-title" style={{fontSize: 'inherit'}}>CampusConnect</span>
            <br />
            <span className="text-h2" style={{color: 'var(--secondary-gray)'}}>
              Connect, Learn, Grow
            </span>
          </h1>
          
          <p className="text-body-large mb-xl" style={{color: 'var(--secondary-gray)', maxWidth: '600px', margin: '0 auto var(--space-xl)'}}>
            {t('appDescription')}. Connect with fellow students, find internships, 
            build your network, and grow your career.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-md justify-center">
            <Link
              to="/register"
              className="btn btn-primary"
              style={{padding: '1rem 2rem', fontSize: '1.125rem'}}
            >
              Get Started Today
            </Link>
            <Link
              to="/login"
              className="btn btn-secondary"
              style={{padding: '1rem 2rem', fontSize: '1.125rem'}}
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section">
        <div className="container">
          <h2 className="text-h2 text-center mb-xl" style={{color: 'var(--dark-gray)'}}>
            Why Choose CampusConnect?
          </h2>
          
          <div className="grid grid-cols-3">
            {/* Feature 1 */}
            <div className="card card-feature">
              <div className="icon mb-md" style={{background: 'var(--primary-blue-light)', borderRadius: '50%', padding: '1rem'}}>
                <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{color: 'var(--primary-blue)'}}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-h4 mb-sm" style={{color: 'var(--dark-gray)'}}>Social Networking</h3>
              <p className="text-body" style={{color: 'var(--secondary-gray)'}}>Connect with students, share experiences, and build lasting relationships.</p>
            </div>

            {/* Feature 2 */}
            <div className="card card-feature">
              <div className="icon mb-md" style={{background: '#F0FDF4', borderRadius: '50%', padding: '1rem'}}>
                <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{color: 'var(--accent-green)'}}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-h4 mb-sm" style={{color: 'var(--dark-gray)'}}>Resume Builder</h3>
              <p className="text-body" style={{color: 'var(--secondary-gray)'}}>Create professional resumes with our AI-powered builder and templates.</p>
            </div>

            {/* Feature 3 */}
            <div className="card card-feature">
              <div className="icon mb-md" style={{background: '#FDF4FF', borderRadius: '50%', padding: '1rem'}}>
                <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{color: '#7C3AED'}}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-h4 mb-sm" style={{color: 'var(--dark-gray)'}}>Premium Features</h3>
              <p className="text-body" style={{color: 'var(--secondary-gray)'}}>Access exclusive features with flexible subscription plans and secure payments.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call-to-Action Section */}
      <section className="section-sm" style={{background: 'linear-gradient(135deg, var(--primary-blue), var(--accent-green))'}}>
        <div className="container text-center">
          <h2 className="text-h2 mb-md" style={{color: 'var(--white)'}}>
            Ready to Transform Your Student Experience?
          </h2>
          <p className="text-body-large mb-lg" style={{color: 'var(--white)', opacity: 0.9}}>
            Join thousands of students who are already building their futures with CampusConnect.
          </p>
          <Link
            to="/register"
            className="btn"
            style={{
              backgroundColor: 'var(--white)',
              color: 'var(--primary-blue)',
              padding: '1rem 2.5rem',
              fontSize: '1.125rem',
              fontWeight: '600',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
            }}
          >
            Get Started for Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{background: 'var(--charcoal)', color: 'var(--white)'}}>
        <div className="container" style={{paddingTop: 'var(--space-3xl)', paddingBottom: 'var(--space-lg)'}}>
          <div className="grid grid-cols-4">
            <div style={{gridColumn: 'span 2'}}>
              <div className="navbar-brand mb-md">
                <div className="navbar-logo">
                  <span>C</span>
                </div>
                <span className="navbar-title" style={{color: 'var(--white)'}}>CampusConnect</span>
              </div>
              <p className="text-body" style={{color: 'var(--secondary-gray-light)'}}>
                Connecting students worldwide through internships, networking, and career growth opportunities.
              </p>
            </div>
            
            <div>
              <h4 className="text-h4 mb-md" style={{color: 'var(--white)', fontSize: '1.125rem'}}>Platform</h4>
              <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
                <li className="mb-sm">
                  <a href="#" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}} 
                     onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                     onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                    Features
                  </a>
                </li>
                <li className="mb-sm">
                  <a href="#" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                     onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                     onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                    Pricing
                  </a>
                </li>
                <li className="mb-sm">
                  <a href="#" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                     onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                     onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                    Support
                  </a>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-h4 mb-md" style={{color: 'var(--white)', fontSize: '1.125rem'}}>Company</h4>
              <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
                <li className="mb-sm">
                  <a href="#" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                     onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                     onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                    About
                  </a>
                </li>
                <li className="mb-sm">
                  <a href="#" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                     onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                     onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                    Privacy
                  </a>
                </li>
                <li className="mb-sm">
                  <a href="#" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                     onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                     onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                    Terms
                  </a>
                </li>
              </ul>
            </div>
          </div>
          
          <div style={{borderTop: '1px solid var(--secondary-gray-dark)', marginTop: 'var(--space-xl)', paddingTop: 'var(--space-lg)', textAlign: 'center'}}>
            <p className="text-body" style={{color: 'var(--secondary-gray-light)', margin: 0}}>
              &copy; 2024 CampusConnect. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;