import React, { useState, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import Select from 'react-select';
import { useAuth } from '../AuthContext';
import './SuperAdminDashboard.css';

const SuperAdminPanel = () => {
  const navigate = useNavigate();
  const { hasAccess } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchBy, setSearchBy] = useState('all');
  const [filterRole, setFilterRole] = useState('all');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [bulkRole, setBulkRole] = useState(null);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    superadmin: 0,
    instructors: 0,
    students: 0
  });

  // Roles list
  const roles = [
    { value: 'superadmin', label: 'Super Admin', color: '#e74c3c' },
    { value: 'teacher', label: 'Teacher', color: '#3498db' },
    { value: 'student', label: 'Student', color: '#27ae60' }
  ];
  // Role-colored background version
  // const colourStyles = {
  //   control: (styles, { data, selectProps }) => {
  //     const roleColor = selectProps.value?.color || '#222';
  //     return {
  //       ...styles,
  //       backgroundColor: roleColor,
  //       borderRadius: '8px',
  //       border: '1px solid #333',
  //       minWidth: '140px',
  //       color: 'white',
  //       fontWeight: 'bold',
  //       boxShadow: 'none',
  //       ':hover': {
  //         backgroundColor: roleColor,
  //         opacity: 0.9,
  //       },
  //     };
  //   },
  //   option: (styles, { data, isFocused, isSelected }) => ({
  //     ...styles,
  //     backgroundColor: isSelected
  //       ? data.color
  //       : isFocused
  //         ? `${data.color}33`
  //         : '#222',
  //     color: isSelected ? 'white' : data.color,
  //     fontWeight: 600,
  //     cursor: 'pointer',
  //   }),
  //   singleValue: (styles) => ({
  //     ...styles,
  //     color: 'white',
  //     fontWeight: 'bold',
  //   }),
  //   menu: (styles) => ({
  //     ...styles,
  //     backgroundColor: '#222',
  //     borderRadius: '8px',
  //     border: '1px solid #333',
  //   }),
  // };

  // Black background version
  const colourStyles = {
    control: (styles) => ({
      ...styles,
      backgroundColor: '#333',
      borderRadius: '8px',
      border: '1px solid #000',
      minWidth: '140px',
      color: '#eaeaea',
      fontWeight: 'bold',
      boxShadow: 'none',
      ':hover': {
        backgroundColor: '#111',
      },
    }),
    option: (styles, { data, isFocused, isSelected }) => ({
      ...styles,
      backgroundColor: isSelected
        ? data.color
        : isFocused
          ? `${data.color}33`
          : '#000',
      color: isSelected ? 'white' : data.color,
      fontWeight: 600,
      cursor: 'pointer',
    }),
    singleValue: (styles, { data }) => ({
      ...styles,
      color: data.color,
      fontWeight: 'bold',
    }),
    menu: (styles) => ({
      ...styles,
      backgroundColor: '#000',
      borderRadius: '8px',
      border: '1px solid #333',
    }),
  };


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
  // Need to fix these
  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [users]);

  const handleLogout = () => {
    localStorage.removeItem('user_session');
    localStorage.removeItem('user_role');
    sessionStorage.removeItem('user_session');
    sessionStorage.removeItem('user_role');
    navigate('/');
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const session = JSON.parse(
        localStorage.getItem('user_session') ||
        sessionStorage.getItem('user_session')
      );

      const response = await fetch('/api/users', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error('Failed to fetch users');

      const data = await response.json();
      setUsers(data?.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const newStats = {
      total: users.length,
      superadmin: users.filter(u => u.role === 'superadmin').length,
      instructors: users.filter(u => u.role === 'teacher').length,
      students: users.filter(u => u.role === 'student').length
    };
    setStats(newStats);
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      const session = JSON.parse(
        localStorage.getItem('user_session') ||
        sessionStorage.getItem('user_session')
      );

      const response = await fetch(`/api/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ role: newRole })
      });

      if (!response.ok) throw new Error('Failed to update user role');

      setUsers(prev =>
        prev.map(user =>
          user.id === userId ? { ...user, role: newRole } : user
        )
      );

      showNotification('User role updated successfully!', 'success');
    } catch (err) {
      showNotification(err.message, 'error');
    }
  };

  const bulkUpdateRoles = async () => {
    if (!bulkRole || selectedUsers.length === 0) return;
    try {
      const session = JSON.parse(
        localStorage.getItem('user_session') ||
        sessionStorage.getItem('user_session')
      );

      const promises = selectedUsers.map(userId =>
        fetch(`/api/users/${userId}/role`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ role: bulkRole.value })
        })
      );

      await Promise.all(promises);

      setUsers(prev =>
        prev.map(user =>
          selectedUsers.includes(user.id)
            ? { ...user, role: bulkRole.value }
            : user
        )
      );

      setSelectedUsers([]);
      setBulkRole(null);
      setShowBulkActions(false);
      showNotification(`Updated ${selectedUsers.length} users successfully!`, 'success');
    } catch {
      showNotification('Failed to bulk update roles', 'error');
    }
  };

  const getFilteredUsers = () => {
    const search = searchTerm.trim().toLowerCase();
    return users.filter(user => {
      const name = (user.full_name || '').toLowerCase();
      const email = (user.email || '').toLowerCase();
      const id = (user.id || '').toLowerCase();

      let matchesSearch = true;
      if (search) {
        switch (searchBy) {
          case 'name':
            matchesSearch = name.includes(search);
            break;
          case 'email':
            matchesSearch = email.includes(search);
            break;
          case 'id':
            matchesSearch = id.includes(search);
            break;
          default:
            matchesSearch = name.includes(search) || email.includes(search) || id.includes(search);
        }
      }

      const matchesRole = filterRole === 'all' || user.role === filterRole;
      return matchesSearch && matchesRole;
    });
  };

  const toggleUserSelection = (userId) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const selectAllUsers = () => {
    const filteredUserIds = getFilteredUsers().map(u => u.id);
    setSelectedUsers(prev =>
      prev.length === filteredUserIds.length ? [] : filteredUserIds
    );
  };

  const showNotification = (message, type) => {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => document.body.removeChild(notification), 3000);
  };

  // Need to fix this
  const getRoleColor = (role) => roles.find(r => r.value === role)?.color || '#95a5a6';

  if (loading) return <div className="admin-panel-loading"><div className="loading-spinner"></div><p>Loading users...</p></div>;
  if (error) return <div className="admin-panel-error"><h2>Error</h2><p>{error}</p><button onClick={fetchUsers} className="retry-button">Retry</button></div>;

  const filteredUsers = getFilteredUsers();

  return (
    <div className="super-admin-panel">
      <div className="admin-header">
        <div className="header-content">
          <h1>🛡️ Super Admin Panel</h1>
          <p>Manage user roles and permissions</p>
        </div>
        <button className="refresh-button" onClick={fetchUsers}>🔄 REFRESH</button>
        <button className="logout-btn1" onClick={handleLogout}>LOG OUT</button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card total"><div className="stat-icon">👥</div><div className="stat-content"><h3>{stats.total}</h3><p>Total Users</p></div></div>
        <div className="stat-card admins"><div className="stat-icon">👑</div><div className="stat-content"><h3>{stats.superadmin}</h3><p>Admins</p></div></div>
        <div className="stat-card instructors"><div className="stat-icon">🎓</div><div className="stat-content"><h3>{stats.instructors}</h3><p>Teachers</p></div></div>
        <div className="stat-card students"><div className="stat-icon">📚</div><div className="stat-content"><h3>{stats.students}</h3><p>Students</p></div></div>
      </div>

      {/* Controls */}
      <div className="controls-section">
        <div className="search-filter-group">
          <div className="search-box">
            <input
              type="text"
              placeholder={`🔍 Search by ${searchBy === 'all' ? 'name, email, or ID' : searchBy}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          {/* NEW: Search type dropdown */}
          <div className="search-by-box">
            <select value={searchBy} onChange={(e) => setSearchBy(e.target.value)} className="filter-select">
              <option value="all">All</option>
              <option value="name">Name</option>
              <option value="email">Email</option>
              <option value="id">User ID</option>
            </select>
          </div>

          {/* Role filter */}
          <div className="filter-box">
            <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="filter-select">
              <option value="all">All Roles</option>
              {roles.map(role => (
                <option key={role.value} value={role.value}>{role.label}</option>
              ))}
            </select>
          </div>
        </div>

        {selectedUsers.length > 0 && (
          <div className="bulk-actions">
            <button onClick={() => setShowBulkActions(!showBulkActions)} className="bulk-toggle-button">
              Bulk Actions ({selectedUsers.length})
            </button>
            {showBulkActions && (
              <div className="bulk-actions-panel">
                {/* Colorful bulk dropdown */}
                <Select
                  value={bulkRole}
                  onChange={setBulkRole}
                  options={roles}
                  styles={colourStyles}
                  placeholder="Select Role"
                />
                <button onClick={bulkUpdateRoles} className="apply-bulk-button">
                  Apply to {selectedUsers.length} users
                </button>
                <button onClick={() => { setSelectedUsers([]); setShowBulkActions(false); }} className="cancel-bulk-button">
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
              <th><input type="checkbox" onChange={selectAllUsers} checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0} /></th>
              <th>User</th>
              <th>Email</th>
              <th>Last Sign In</th>
              <th>Created</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id} className={selectedUsers.includes(user.id) ? 'selected' : ''}>
                <td><input type="checkbox" checked={selectedUsers.includes(user.id)} onChange={() => toggleUserSelection(user.id)} /></td>
                <td>
                  <div className="user-info">
                    <div className="user-avatar">
                      {(user.full_name || user.email || '?').charAt(0).toUpperCase()}
                    </div>
                    <div className="user-details">
                      <div className="user-name">{user.full_name || 'No Name'}</div>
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
                <td>{user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString() : 'Never'}</td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                <td>
                  {/* Colorful role dropdown */}
                  <Select
                    value={roles.find(r => r.value === user.role)}
                    onChange={(selected) => updateUserRole(user.id, selected.value)}
                    options={roles}
                    styles={colourStyles}
                  />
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
