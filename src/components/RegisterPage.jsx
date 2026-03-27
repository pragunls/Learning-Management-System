import './RegisterPage.css';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';


const RegisterPage = () => {

  useEffect(() => {
      sessionStorage.removeItem('dashboard_visited');
    }, []);

  const [formData, setFormData] = useState({
    fullName: '',
    emailOrUsername: '',
    password: '',
    rememberMe: false
  });
  const [isExpanded, setIsExpanded] = useState(true);
  const [loginError, setLoginError] = useState(null); 
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // NEW/UPDATED HELPER: Aggressively clears tokens from storage and calls backend logout
  const clearSessionAndTokens = async () => {
    const sessionString = localStorage.getItem('user_session') || sessionStorage.getItem('user_session');
    
    if (sessionString) {
      try {
        const session = JSON.parse(sessionString);
        const accessToken = session.access_token;

        if (accessToken) {
          await fetch('/api/auth/logout', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${accessToken}` 
            }
          });
        }
      } catch (logoutError) {
        console.warn("Server logout failed, proceeding with local clearance:", logoutError.message);
      }
    }
    
    // 2. Clear storage keys locally (Final guarantee)
    localStorage.removeItem('user_session');
    localStorage.removeItem('user_role');
    sessionStorage.removeItem('user_session');
    sessionStorage.removeItem('user_role');
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLoginError(null);

    await clearSessionAndTokens(); 

    const loginData = {
      fullName: formData.fullName,
      emailOrUsername: formData.emailOrUsername,
      password: formData.password
    };

    try {
      // 1. Call the combined login/register API endpoint (as an unauthenticated user)
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      let data;
      try {
        const textResponse = await response.text();
        data = textResponse ? JSON.parse(textResponse) : {};
      } catch (parseError) {
        console.error('Failed to parse server response:', parseError);
        throw new Error('Invalid response from server. Please try again.');
      }

      if (!response.ok || data.error) {
        throw new Error(data.error || data.message || 'Authentication failed. Please check your details.');
      }

      // 2. Handle success or confirmation requirement
      if (data.requiresConfirmation) {
          setLoginError(data.message);
          return;
      }

      // 3. CACHING JWT and Role
      if (data.session && data.session.access_token) {
        const storage = formData.rememberMe ? localStorage : sessionStorage;
        storage.setItem('user_session', JSON.stringify(data.session));

        const resolvedRole =
          (data.user && (data.user.role || data.user.app_metadata?.role || data.user.user_metadata?.role))
            || 'student';
        storage.setItem('user_role', resolvedRole);
      }

      // 4. Navigate to dashboard
      window.location.href = '/dashboard';

    } catch (err) {
      setLoginError(err.message);
      console.error('Login Error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    console.log('Google login clicked');
  };

  const handleLoginClick = () => {
    navigate('/login'); 
  };

  return (
    <div className="login-page">
      {/* Header */}
      <header className="header">
        <div className="logo">
          <img src="/images/seer_logo.png" alt="Seer Logo" className="logo-image" />
        </div>
        <nav className="nav">
          <button 
            className="nav-btn register-btn" 
            onClick={handleLoginClick}
          >
            LOGIN
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="login-container">
          <h2 className="welcome-title">Welcome!</h2>
          <p className="login-subtitle1">Create your account </p>

          <div className="login-form-container">
            <div 
              // className={`login-section-header ${isExpanded ? 'expanded' : ''}`}
              // onClick={() => setIsExpanded(!isExpanded)}
            >
              {/* <div className="section-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 0L9.06 1.94L11 1L10.06 2.94L12 4L10.06 5.06L11 7L9.06 6.06L8 8L6.94 6.06L5 7L5.94 5.06L4 4L5.94 2.94L5 1L6.94 1.94L8 0Z" fill="currentColor"/>
                </svg>
              </div> */}
              {/* <span className="section-title">Create LMS Account</span> */}
              {/* <div className={`expand-arrow ${isExpanded ? 'rotated' : ''}`}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div> */}
            </div>

            {/* Login Form */}
            {isExpanded && (
              <form className="login-form" onSubmit={handleSubmit}>
                
                {/* Display Error Message */}
                {loginError && <p className="error-message">{loginError}</p>}

                <div className="form-group">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="emailOrUsername">Email</label>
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

                <button type="submit" className="login-btn" disabled={loading}>
                  {loading ? 'LOGGING IN...' : 'REGISTER'}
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

export default RegisterPage;
