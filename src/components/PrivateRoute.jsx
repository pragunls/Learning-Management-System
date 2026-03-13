
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const PrivateRoute = () => {
  const session = localStorage.getItem('user_session') || sessionStorage.getItem('user_session');

  return session ? <Outlet /> : <Navigate to="/login" />;
};

export default PrivateRoute;
