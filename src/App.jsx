// App.jsx

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import Courses from './components/Courses';
// FIX: Change 'CourseView' to the actual file name 'Coursepage'
import Coursepage from './components/CoursePage.jsx'; 

export default function App() {
  return (
    <Router>
      <div className="bg-under-header">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/courses" element={<Courses />} /> 
          
          {/* FIX: Use the imported Coursepage component */}
          <Route path="/courses/:courseId" element={<Coursepage />} /> 
          
        </Routes>
      </div>
    </Router>
  );
}