import React from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import './Dashboard.css';

const upcomingEvents = [
  { date: 'Sep 20', title: 'AIML Quiz' },
  { date: 'Sep 22', title: 'Machine Learning Project Due' },
  { date: 'Sep 25', title: 'Data Analysis Report' },
];

const Dashboard = () => {
  const navigate = useNavigate();

  // Function to clear JWT session and redirect
  const handleLogout = () => {
    // Clear session storage keys used for JWT and role
    localStorage.removeItem('user_session');
    localStorage.removeItem('user_role');
    sessionStorage.removeItem('user_session');
    sessionStorage.removeItem('user_role');
    
    // Redirect user back to the login page
    navigate('/'); 
  };

  return (
    <div className="dashboard-main">
      <header className="dashboard-header">
        <div>
          <img src="/images/seer_logo.png" alt="Seer Logo" className="logo-image" />
        </div>
        <nav className="dashboard-nav">
          {/* Use NavLink for routing in the header */}
          <NavLink to="/dashboard" className={({isActive}) => isActive ? "active" : ""}>DASHBOARD</NavLink>
          <NavLink to="/settings" style={{textDecoration:'none'}}>SETTINGS</NavLink>
          <NavLink to="/profile" style={{textDecoration:'none'}}>PROFILE</NavLink>
          
          {/* Attach the logout handler to the button */}
          <button className="logout-btn" onClick={handleLogout}>
            LOG OUT
          </button>
        </nav>
      </header>
      <div className="dashboard-content">
        <aside className="sidebar">
          <ul>
            {/* Use NavLink for routing in the sidebar */}
            <li className="sidebar-li">
                <NavLink to="/dashboard" className={({isActive}) => isActive ? "sidebar-active" : ""}>Dashboard</NavLink>
            </li>
            <li className="sidebar-li">
                <NavLink to="/courses" style={{textDecoration:'none'}}>My Courses</NavLink>
            </li>
            <li className="sidebar-li">
                <NavLink to="/grades" style={{textDecoration:'none'}}>Grades</NavLink>
            </li>
            <li className="sidebar-li">
                <NavLink to="/assignments" style={{textDecoration:'none'}}>Assignments</NavLink>
            </li>
            <li className="sidebar-li">
                <NavLink to="/notifications" style={{textDecoration:'none'}}>Notifications</NavLink>
            </li>
          </ul>
        </aside>
        <section className="main-section">
          <h2>Welcome, User!</h2>
          <p>Here's a quick overview of your progress.</p>
          <div className="stats-row">
            <div className="stats-card">
              <div className="stats-title">Total Courses</div>
              <div className="stats-value">8</div>
              <div className="stats-desc">You are currently enrolled in 8 courses.</div>
            </div>
            <div className="stats-card">
              <div className="stats-title">Assignments Due</div>
              <div className="stats-value">3</div>
              <div className="stats-desc">3 assignments are due this week.</div>
            </div>
            <div className="stats-card">
              <div className="stats-title">Average Grade</div>
              <div className="stats-value">92%</div>
              <div className="stats-desc">Your current average grade across all courses.</div>
            </div>
          </div>
          <div className="events-card">
            <div className="events-title">Upcoming Events</div>
            <ul className="events-list">
              {upcomingEvents.map((event, idx) => (
                <li key={idx}>
                  <span className="event-date">{event.date}</span> - <span className="event-title">{event.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
      <footer className="dashboard-footer"></footer>
    </div>
  );
};

export default Dashboard;