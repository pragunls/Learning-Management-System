import React, { createContext, useContext, useState, useEffect } from 'react';

// 1. Create the Context
const AuthContext = createContext(null);

// Custom Hook to use the Auth context
export const useAuth = () => {
  return useContext(AuthContext);
};

// 2. Provider Component
export const AuthProvider = ({ children }) => {
  const [userRole, setUserRole] = useState('guest'); // Default to guest
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Function to load the session and role from storage
  useEffect(() => {
    const session = localStorage.getItem('user_session') || sessionStorage.getItem('user_session');
    const role = localStorage.getItem('user_role') || sessionStorage.getItem('user_role');

    if (session && role) {
      setIsAuthenticated(true);
      setUserRole(role);
    }
    setLoading(false);
  }, []);

  // Function to log out (needed for context access)
  const logout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setIsAuthenticated(false);
    setUserRole('guest');
    // Note: You would typically also call the backend /api/auth/logout here.
  };

  // Check if the user has required access
  const hasAccess = (requiredRoles) => {
    // If requiredRoles is not an array, convert it to one
    const rolesArray = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
    
    // Check if the user's current role is included in the required list
    return rolesArray.includes(userRole);
  };

  const value = {
    userRole,
    isAuthenticated,
    loading,
    logout,
    hasAccess,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};