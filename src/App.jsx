// App.jsx

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import Courses from './components/Courses';
import CourseView from './components/CourseView.jsx'; 

export default function App() {
  return (
    <Router>
      <div className="bg-under-header">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/courses" element={<Courses />} /> 
          <Route path="/courses/:courseId" element={<CourseView />} /> 
          
        </Routes>
      </div>
    </Router>
  );
}