import React from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import './Dashboard.css';

const TeacherDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('user_session');
    localStorage.removeItem('user_role');
    sessionStorage.removeItem('user_session');
    sessionStorage.removeItem('user_role');
    navigate('/'); 
  };

  return (
    <div className="dashboard-main">
      <header className="dashboard-header">
        <div>
          <img src="/images/seer_logo.png" alt="Seer Logo" className="logo-image" />
        </div>
        <nav className="dashboard-nav">
          <NavLink to="/dashboard" className={({isActive}) => isActive ? "active" : ""}>DASHBOARD</NavLink>
          <NavLink to="/settings" style={{textDecoration:'none'}}>SETTINGS</NavLink>
          <NavLink to="/profile" style={{textDecoration:'none'}}>PROFILE</NavLink>
          <button className="logout-btn" onClick={handleLogout}>
            LOG OUT
          </button>
        </nav>
      </header>
      <div className="dashboard-content">
        <aside className="sidebar">
          <ul>
            <li className="sidebar-li">
                <NavLink to="/dashboard" className={({isActive}) => isActive ? "sidebar-active" : ""}>Dashboard</NavLink>
            </li>
            <li className="sidebar-li">
                <NavLink to="/courses" style={{textDecoration:'none'}}>My Courses</NavLink>
            </li>
            <li className="sidebar-li">
                <NavLink to="/analytics" style={{textDecoration:'none'}}>Analytics</NavLink>
            </li>
            <li className="sidebar-li">
                <NavLink to="/add-course" style={{textDecoration:'none'}}>Add Course</NavLink>
            </li>
          </ul>
        </aside>
        <section className="main-section">
          <h2>Welcome, Teacher!</h2>
          <p>Here you can manage your courses and view student analytics.</p>
        </section>
      </div>
      <footer className="dashboard-footer"></footer>
    </div>
  );
};

export default TeacherDashboard;