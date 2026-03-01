import React from 'react';
import { useAuth } from '../AuthContext';
import StudentDashboard from './StudentDashboard';
import TeacherDashboard from './TeacherDashboard';
import SuperAdminDashboard from './SuperAdminDashboard';

const Dashboard = () => {
  const { userRole, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  switch (userRole) {
    case 'student':
      return <StudentDashboard />;
    case 'teacher':
      return <TeacherDashboard />;
    case 'superadmin':
      return <SuperAdminDashboard />;
    default:
      // Or redirect to a login page
      return <div>Please log in to see your dashboard.</div>;
  }
};

export default Dashboard;
