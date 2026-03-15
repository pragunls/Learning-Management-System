import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import Courses from './components/Courses';
import CourseView from './components/CourseView.jsx';
import { AuthProvider } from './AuthContext';
import PrivateRoute from './components/PrivateRoute';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="bg-under-header">
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            {/* Protected Routes */}
            <Route element={<PrivateRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/courses" element={<Courses />} /> 
              <Route path="/courses/:courseId" element={<CourseView />} /> 
            </Route>

            <Route path="*" element={<Navigate to="/login" />} />
            
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}