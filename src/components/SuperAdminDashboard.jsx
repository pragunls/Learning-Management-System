import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import './SuperAdminDashboard.css';

const SuperAdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    // Recalculate total when users change
    setStats({ total: users.length });
  }, [users]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const session = JSON.parse(localStorage.getItem('user_session') || sessionStorage.getItem('user_session'));
      
      const response = await fetch('/api/users', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      // if (!response.ok) {
      //   throw new Error('Failed to fetch users');
      // }

      const data = await response.json();
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserSelection = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const selectAllUsers = () => {
    const filteredUserIds = getFilteredUsers().map(user => user.id);
    setSelectedUsers(prev => 
      prev.length === filteredUserIds.length ? [] : filteredUserIds
    );
  };

  const getFilteredUsers = () => {
    return users.filter(user => {
      return user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
             user.name?.toLowerCase().includes(searchTerm.toLowerCase());
    });
  };

  const showNotification = (message, type) => {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 3000);
  };

  if (loading) {
    return (
      <div className="admin-panel-loading">
        <div className="loading-spinner"></div>
        <p>Loading users...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-panel-error">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={fetchUsers} className="retry-button">Retry</button>
      </div>
    );
  }

  const filteredUsers = getFilteredUsers();

  return (
    <div className="super-admin-panel">
      <div className="admin-header">
        <div className="header-content">
          <h1>🛡️ User Management</h1>
          <p>View all registered users</p>
        </div>
        <button onClick={fetchUsers} className="refresh-button">
          🔄 Refresh
        </button>
      </div>

      {/* Stats Dashboard */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>{stats.total}</h3>
            <p>Total Users</p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="controls-section">
        <div className="search-filter-group">
          <div className="search-box">
            <input
              type="text"
              placeholder="🔍 Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  onChange={selectAllUsers}
                  checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                />
              </th>
              <th>User</th>
              <th>Email</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id} className={selectedUsers.includes(user.id) ? 'selected' : ''}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user.id)}
                    onChange={() => toggleUserSelection(user.id)}
                  />
                </td>
                <td>
                  <div className="user-info">
                    <div className="user-avatar">
                      {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                    </div>
                    <div className="user-details">
                      <div className="user-name">{user.name || 'No Name'}</div>
                      <div className="user-id">ID: {user.id.substring(0, 8)}...</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="user-email">{user.email}</div>
                  {user.email_confirmed_at ? (
                    <div className="email-status verified">✅ Verified</div>
                  ) : (
                    <div className="email-status unverified">⏳ Pending</div>
                  )}
                </td>
                <td>
                  <div className="created-date">
                    {new Date(user.created_at).toLocaleDateString()}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredUsers.length === 0 && (
          <div className="no-users">
            <div className="no-users-icon">👥</div>
            <h3>No users found</h3>
            <p>Try adjusting your search criteria.</p>
          </div>
        )}
      </div>

      <div className="table-footer">
        <p>Showing {filteredUsers.length} of {users.length} users</p>
      </div>
    </div>
  );
};

export default SuperAdminPanel;
