import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    emailOrUsername: '',
    password: '',
    rememberMe: false
  });
  const [isExpanded, setIsExpanded] = useState(true);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Login form submitted:', formData);
    // Add your authentication logic here
    // On successful login, navigate to dashboard
    navigate('/dashboard');
  };

  const handleGoogleLogin = () => {
    console.log('Google login clicked');
    // Add Google OAuth logic here
  };

  return (
    <div className="login-page">
      {/* Header */}
      <header className="header">
        <div className="logo">
          <h1>LMS</h1>
        </div>
        <nav className="nav">
          <a href="/courses" className="nav-link">COURSES</a>
          <button className="settings-btn">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 12.5C11.3807 12.5 12.5 11.3807 12.5 10C12.5 8.61929 11.3807 7.5 10 7.5C8.61929 7.5 7.5 8.61929 7.5 10C7.5 11.3807 8.61929 12.5 10 12.5Z" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M16.6667 10C16.6667 10.4583 16.625 10.9083 16.5417 11.3417L18.2917 12.6583C18.4583 12.7917 18.5 13.0333 18.3833 13.225L16.7167 16.1083C16.6 16.3 16.3583 16.3667 16.1667 16.2917L14.0833 15.4C13.5833 15.8 13.025 16.125 12.4167 16.3583L12.0833 18.5833C12.05 18.8 11.8583 18.9583 11.6333 18.9583H8.3C8.075 18.9583 7.88333 18.8 7.85 18.5833L7.51667 16.3583C6.90833 16.125 6.35 15.8 5.85 15.4L3.76667 16.2917C3.575 16.3667 3.33333 16.3 3.21667 16.1083L1.55 13.225C1.43333 13.0333 1.475 12.7917 1.64167 12.6583L3.39167 11.3417C3.30833 10.9083 3.26667 10.4583 3.26667 10C3.26667 9.54167 3.30833 9.09167 3.39167 8.65833L1.64167 7.34167C1.475 7.20833 1.43333 6.96667 1.55 6.775L3.21667 3.89167C3.33333 3.7 3.575 3.63333 3.76667 3.70833L5.85 4.6C6.35 4.2 6.90833 3.875 7.51667 3.64167L7.85 1.41667C7.88333 1.2 8.075 1.04167 8.3 1.04167H11.6333C11.8583 1.04167 12.05 1.2 12.0833 1.41667L12.4167 3.64167C13.025 3.875 13.5833 4.2 14.0833 4.6L16.1667 3.70833C16.3583 3.63333 16.6 3.7 16.7167 3.89167L18.3833 6.775C18.5 6.96667 18.4583 7.20833 18.2917 7.34167L16.5417 8.65833C16.625 9.09167 16.6667 9.54167 16.6667 10Z" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          </button>
          <button className="nav-btn register-btn">REGISTER</button>
          <button className="nav-btn signin-btn">SIGN IN</button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="login-container">
          <h2 className="welcome-title">Welcome</h2>
          <p className="login-subtitle">Log into your account </p>

          <div className="login-form-container">
            {/* Expandable Login Section */}
            <div 
              className={`login-section-header ${isExpanded ? 'expanded' : ''}`}
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <div className="section-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 0L9.06 1.94L11 1L10.06 2.94L12 4L10.06 5.06L11 7L9.06 6.06L8 8L6.94 6.06L5 7L5.94 5.06L4 4L5.94 2.94L5 1L6.94 1.94L8 0Z" fill="currentColor"/>
                </svg>
              </div>
              <span className="section-title">Log in LMS Account</span>
              <div className={`expand-arrow ${isExpanded ? 'rotated' : ''}`}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            {/* Login Form */}
            {isExpanded && (
              <form className="login-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="emailOrUsername">Email or Username</label>
                  <input
                    type="text"
                    id="emailOrUsername"
                    name="emailOrUsername"
                    value={formData.emailOrUsername}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-options">
                  <label className="remember-checkbox">
                    <input
                      type="checkbox"
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleInputChange}
                    />
                    <span className="checkmark"></span>
                    Remember me
                  </label>
                  <a href="/forgot-password" className="forgot-password">
                    Forgotten password
                  </a>
                </div>

                <button type="submit" className="login-btn">
                  LOGIN
                </button>
              </form>
            )}

            {/* Google Login */}
            <button className="google-login-btn" onClick={handleGoogleLogin}>
              <svg className="google-icon" width="18" height="18" viewBox="0 0 18 18">
                <path fill="#4285F4" d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
                <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
                <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
                <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.582C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
              </svg>
              Continue with Google Account
              <svg className="arrow-icon" width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M4.5 3L7.5 6L4.5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;