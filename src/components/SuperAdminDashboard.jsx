import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import './SuperAdminDashboard.css';

const SuperAdminPanel = () => {
  const { hasAccess } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [bulkRole, setBulkRole] = useState('');
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    admins: 0,
    instructors: 0,
    students: 0
  });

  // Available roles
  const roles = [
    { value: 'superadmin', label: 'Super Admin', color: '#e74c3c' },
    { value: 'admin', label: 'Admin', color: '#e67e22' },
    { value: 'instructor', label: 'Instructor', color: '#3498db' },
    { value: 'student', label: 'Student', color: '#27ae60' }
  ];

  // Check if user has super admin access
  if (!hasAccess(['superadmin'])) {
    return (
      <div className="access-denied">
        <div className="access-denied-content">
          <h2>🚫 Access Denied</h2>
          <p>You don't have permission to access the Super Admin Panel.</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    calculateStats();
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

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const data = await response.json();
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const newStats = {
      total: users.length,
      admins: users.filter(u => u.role === 'admin' || u.role === 'superadmin').length,
      instructors: users.filter(u => u.role === 'instructor').length,
      students: users.filter(u => u.role === 'student').length
    };
    setStats(newStats);
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      const session = JSON.parse(localStorage.getItem('user_session') || sessionStorage.getItem('user_session'));
      
      const response = await fetch(`/api/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ role: newRole })
      });

      if (!response.ok) {
        throw new Error('Failed to update user role');
      }

      // Update local state
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user.id === userId ? { ...user, role: newRole } : user
        )
      );

      // Show success message
      showNotification('User role updated successfully!', 'success');
    } catch (err) {
      showNotification(err.message, 'error');
    }
  };

  const bulkUpdateRoles = async () => {
    if (!bulkRole || selectedUsers.length === 0) return;

    try {
      const session = JSON.parse(localStorage.getItem('user_session') || sessionStorage.getItem('user_session'));
      
      const promises = selectedUsers.map(userId =>
        fetch(`/api/users/${userId}/role`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ role: bulkRole })
        })
      );

      await Promise.all(promises);

      // Update local state
      setUsers(prevUsers => 
        prevUsers.map(user => 
          selectedUsers.includes(user.id) ? { ...user, role: bulkRole } : user
        )
      );

      setSelectedUsers([]);
      setBulkRole('');
      setShowBulkActions(false);
      showNotification(`Updated ${selectedUsers.length} users successfully!`, 'success');
    } catch (err) {
      showNotification('Failed to bulk update roles', 'error');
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
      const matchesSearch = user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.name?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = filterRole === 'all' || user.role === filterRole;
      return matchesSearch && matchesRole;
    });
  };

  const showNotification = (message, type) => {
    // Create a simple notification (you can enhance this with a proper toast library)
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 3000);
  };

  const getRoleColor = (role) => {
    const roleObj = roles.find(r => r.value === role);
    return roleObj ? roleObj.color : '#95a5a6';
  };

  const getRoleLabel = (role) => {
    const roleObj = roles.find(r => r.value === role);
    return roleObj ? roleObj.label : role;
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
          <h1>🛡️ Super Admin Panel</h1>
          <p>Manage user roles and permissions</p>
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
        <div className="stat-card admins">
          <div className="stat-icon">👑</div>
          <div className="stat-content">
            <h3>{stats.admins}</h3>
            <p>Admins</p>
          </div>
        </div>
        <div className="stat-card instructors">
          <div className="stat-icon">🎓</div>
          <div className="stat-content">
            <h3>{stats.instructors}</h3>
            <p>Instructors</p>
          </div>
        </div>
        <div className="stat-card students">
          <div className="stat-icon">📚</div>
          <div className="stat-content">
            <h3>{stats.students}</h3>
            <p>Students</p>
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
          <div className="filter-box">
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Roles</option>
              {roles.map(role => (
                <option key={role.value} value={role.value}>{role.label}</option>
              ))}
            </select>
          </div>
        </div>

        {selectedUsers.length > 0 && (
          <div className="bulk-actions">
            <button 
              onClick={() => setShowBulkActions(!showBulkActions)}
              className="bulk-toggle-button"
            >
              Bulk Actions ({selectedUsers.length})
            </button>
            {showBulkActions && (
              <div className="bulk-actions-panel">
                <select
                  value={bulkRole}
                  onChange={(e) => setBulkRole(e.target.value)}
                  className="bulk-role-select"
                >
                  <option value="">Select Role</option>
                  {roles.map(role => (
                    <option key={role.value} value={role.value}>{role.label}</option>
                  ))}
                </select>
                <button onClick={bulkUpdateRoles} className="apply-bulk-button">
                  Apply to {selectedUsers.length} users
                </button>
                <button 
                  onClick={() => {setSelectedUsers([]); setShowBulkActions(false);}}
                  className="cancel-bulk-button"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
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
              <th>Current Role</th>
              <th>Created</th>
              <th>Actions</th>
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
                  <div 
                    className="role-badge"
                    style={{ backgroundColor: getRoleColor(user.role) }}
                  >
                    {getRoleLabel(user.role)}
                  </div>
                </td>
                <td>
                  <div className="created-date">
                    {new Date(user.created_at).toLocaleDateString()}
                  </div>
                </td>
                <td>
                  <div className="action-buttons">
                    <select
                      value={user.role}
                      onChange={(e) => updateUserRole(user.id, e.target.value)}
                      className="role-select"
                    >
                      {roles.map(role => (
                        <option key={role.value} value={role.value}>{role.label}</option>
                      ))}
                    </select>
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
            <p>Try adjusting your search or filter criteria.</p>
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