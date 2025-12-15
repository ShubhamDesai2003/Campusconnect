import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer style={{background: 'var(--dark-gray)', color: 'var(--white)'}}>
      <div className="container" style={{paddingTop: 'var(--space-2xl)', paddingBottom: 'var(--space-lg)'}}>
        <div className="grid grid-cols-4 mb-xl">
          {/* Company Info */}
          <div style={{gridColumn: 'span 2'}}>
            <Link to="/dashboard" className="navbar-brand mb-md">
              <div className="navbar-logo">
                <span>C</span>
              </div>
              <span className="navbar-title" style={{color: 'var(--white)'}}>CampusConnect</span>
            </Link>
            <p className="text-body" style={{color: 'var(--secondary-gray-light)', marginBottom: 'var(--space-md)'}}>
              Connecting students worldwide through internships, networking, and career growth opportunities.
            </p>
            {/* Social Media */}
            <div className="flex gap-sm">
              <a href="#" style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '2.5rem',
                height: '2.5rem',
                backgroundColor: 'var(--secondary-gray-dark)',
                borderRadius: '50%',
                color: 'var(--secondary-gray-light)',
                transition: 'all var(--transition-fast)'
              }}
              onMouseOver={(e) => {
                e.target.style.backgroundColor = 'var(--primary-blue)';
                e.target.style.color = 'var(--white)';
              }}
              onMouseOut={(e) => {
                e.target.style.backgroundColor = 'var(--secondary-gray-dark)';
                e.target.style.color = 'var(--secondary-gray-light)';
              }}>
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                </svg>
              </a>
              <a href="#" style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '2.5rem',
                height: '2.5rem',
                backgroundColor: 'var(--secondary-gray-dark)',
                borderRadius: '50%',
                color: 'var(--secondary-gray-light)',
                transition: 'all var(--transition-fast)'
              }}
              onMouseOver={(e) => {
                e.target.style.backgroundColor = 'var(--primary-blue)';
                e.target.style.color = 'var(--white)';
              }}
              onMouseOut={(e) => {
                e.target.style.backgroundColor = 'var(--secondary-gray-dark)';
                e.target.style.color = 'var(--secondary-gray-light)';
              }}>
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </a>
              <a href="#" style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '2.5rem',
                height: '2.5rem',
                backgroundColor: 'var(--secondary-gray-dark)',
                borderRadius: '50%',
                color: 'var(--secondary-gray-light)',
                transition: 'all var(--transition-fast)'
              }}
              onMouseOver={(e) => {
                e.target.style.backgroundColor = 'var(--primary-blue)';
                e.target.style.color = 'var(--white)';
              }}
              onMouseOut={(e) => {
                e.target.style.backgroundColor = 'var(--secondary-gray-dark)';
                e.target.style.color = 'var(--secondary-gray-light)';
              }}>
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-h4 mb-md" style={{color: 'var(--white)', fontSize: '1.125rem'}}>Quick Links</h4>
            <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
              <li className="mb-sm">
                <Link to="/dashboard" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                   onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                   onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                  {t('nav.dashboard')}
                </Link>
              </li>
              <li className="mb-sm">
                <Link to="/posts" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                   onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                   onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                  {t('nav.posts')}
                </Link>
              </li>
              <li className="mb-sm">
                <Link to="/friends" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                   onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                   onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                  {t('nav.friends')}
                </Link>
              </li>
              <li className="mb-sm">
                <Link to="/resume" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                   onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                   onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                  {t('nav.resume')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-h4 mb-md" style={{color: 'var(--white)', fontSize: '1.125rem'}}>Support</h4>
            <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
              <li className="mb-sm">
                <a href="#" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                   onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                   onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                  Help Center
                </a>
              </li>
              <li className="mb-sm">
                <a href="#" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                   onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                   onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                  Privacy Policy
                </a>
              </li>
              <li className="mb-sm">
                <a href="#" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                   onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                   onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                  Terms of Service
                </a>
              </li>
              <li className="mb-sm">
                <a href="mailto:support@campusconnect.com" className="text-body" style={{color: 'var(--secondary-gray-light)', textDecoration: 'none'}}
                   onMouseOver={(e) => e.target.style.color = 'var(--white)'}
                   onMouseOut={(e) => e.target.style.color = 'var(--secondary-gray-light)'}>
                  Contact Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Footer */}
        <div style={{
          borderTop: '1px solid var(--secondary-gray-dark)', 
          marginTop: 'var(--space-xl)', 
          paddingTop: 'var(--space-lg)', 
          textAlign: 'center'
        }}>
          <p className="text-body" style={{color: 'var(--secondary-gray-light)', margin: 0}}>
            &copy; 2024 CampusConnect. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;