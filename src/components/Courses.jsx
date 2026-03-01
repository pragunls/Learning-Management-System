import React, { useState, useEffect } from 'react';
import './Courses.css';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [newCourse, setNewCourse] = useState({ title: '', description: '', instructor: '' });
  const [editingCourse, setEditingCourse] = useState(null);
  const [error, setError] = useState('');

  // Fetch courses from backend API
  useEffect(() => {
    fetch('/api/courses')
      .then((response) => response.json())
      .then((data) => setCourses(data))
      .catch((err) => setError('Failed to load courses'));
  }, []);

  // Handle input change for adding/editing course
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (editingCourse) {
      setEditingCourse({ ...editingCourse, [name]: value });
    } else {
      setNewCourse({ ...newCourse, [name]: value });
    }
  };

  // Add or update course
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newCourse.title || !newCourse.description || !newCourse.instructor) {
      setError('All fields are required');
      return;
    }

    try {
      let response;
      if (editingCourse) {
        // Update existing course
        response = await fetch(`/api/courses/${editingCourse.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingCourse),
        });
      } else {
        // Add new course
        response = await fetch('/api/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newCourse),
        });
      }

      if (!response.ok) throw new Error('Failed to save course');
      const updatedCourses = await response.json();
      setCourses(updatedCourses);
      setNewCourse({ title: '', description: '', instructor: '' });
      setEditingCourse(null);
      setError('');
    } catch (err) {
      setError('Failed to save course');
    }
  };

  // Delete course
  const handleDelete = async (id) => {
    try {
      const response = await fetch(`/api/courses/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete course');
      const updatedCourses = await response.json();
      setCourses(updatedCourses);
      setError('');
    } catch (err) {
      setError('Failed to delete course');
    }
  };

  // Start editing a course
  const handleEdit = (course) => {
    setEditingCourse(course);
    setNewCourse({ title: course.title, description: course.description, instructor: course.instructor });
    setError('');
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingCourse(null);
    setNewCourse({ title: '', description: '', instructor: '' });
    setError('');
  };

  return (
    <div className="courses-main">
      <header className="dashboard-header">
        <div className="logo">LMS</div>
        <nav className="dashboard-nav">
          <a href="/dashboard" style={{ textDecoration: 'none' }}>DASHBOARD</a>
          <a href="/courses" className="active">COURSES</a>
          <button className="settings-btn">&#9881;</button>
          <a href="/profile" style={{ textDecoration: 'none' }}>PROFILE</a>
          <button className="logout-btn">LOG OUT</button>
        </nav>
      </header>
      <div className="courses-content">
        <aside className="sidebar">
          <ul>
            <li>Dashboard</li>
            <li className="sidebar-active">My Courses</li>
            <li>Grades</li>
            <li>Assignments</li>
            <li>Notifications</li>
          </ul>
        </aside>
        <section className="main-section">
          <h2>{editingCourse ? 'Edit Course' : 'Add New Course'}</h2>
          {error && <p className="error-message">{error}</p>}
          <div className="course-form">
            <input
              type="text"
              name="title"
              placeholder="Course Title"
              value={editingCourse ? editingCourse.title : newCourse.title}
              onChange={handleInputChange}
            />
            <input
              type="text"
              name="description"
              placeholder="Course Description"
              value={editingCourse ? editingCourse.description : newCourse.description}
              onChange={handleInputChange}
            />
            <input
              type="text"
              name="instructor"
              placeholder="Instructor"
              value={editingCourse ? editingCourse.instructor : newCourse.instructor}
              onChange={handleInputChange}
            />
            <div className="form-buttons">
              <button onClick={handleSubmit}>{editingCourse ? 'Update Course' : 'Add Course'}</button>
              {editingCourse && <button onClick={cancelEdit}>Cancel</button>}
            </div>
          </div>
          <h2>Course List</h2>
          <div className="courses-list">
            {courses.length === 0 ? (
              <p>No courses available</p>
            ) : (
              courses.map((course) => (
                <div key={course.id} className="course-card">
                  <h3>{course.title}</h3>
                  <p>{course.description}</p>
                  <p>Instructor: {course.instructor}</p>
                  <div className="course-actions">
                    <button onClick={() => handleEdit(course)}>Edit</button>
                    <button onClick={() => handleDelete(course.id)}>Delete</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
      <footer className="dashboard-footer"></footer>
    </div>
  );
};

export default Courses;