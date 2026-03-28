import React from 'react';
import { useAuth } from '../AuthContext';
import StudentDashboard from './StudentDashboard';
import TeacherDashboard from './TeacherDashboard';
import SuperAdminDashboard from './SuperAdminDashboard';

const Dashboard = () => {
  const { userRole, loading } = useAuth();

  if (loading) {
    return <div
      style={{
        fontSize: "30px",
        color: "white",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        paddingBottom: "3rem",
      }}>Loading...</div>;
  }

  switch (userRole) {
    case 'student':
      return <StudentDashboard />;
    case 'teacher':
      return <TeacherDashboard />;
    case 'superadmin':
      return <SuperAdminDashboard />;
  }
};

export default Dashboard;
