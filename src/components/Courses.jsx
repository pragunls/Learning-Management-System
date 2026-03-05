import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import './Courses.css';

const Courses = () => {
  const [courses, setCourses] = useState([
    {
      id: 1,
      title: "Introduction to Computer Science",
      description: "Learn the fundamentals of computer science, including algorithms, data structures, and programming concepts.",
      instructor: "Jane Doe"
    },
    {
      id: 2,
      title: "Web Development Basics",
      description: "A beginner-friendly course covering HTML, CSS, and JavaScript for building interactive websites.",
      instructor: "John Smith"
    }
  ]);

  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    instructor: '',
    youtubeLinks: ['']
  });
  const [editingCourse, setEditingCourse] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/courses')
      .then((response) => {
        if (!response.ok) throw new Error('Failed to load courses');
        return response.json();
      })
      .then((data) => setCourses(data))
      .catch((err) => setError(err.message));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const currentCourse = editingCourse || newCourse;
    const setter = editingCourse ? setEditingCourse : setNewCourse;

    setter({ ...currentCourse, [name]: value });
  };

  const handleLinkChange = (index, e) => {
    const currentCourse = editingCourse || newCourse;
    const setter = editingCourse ? setEditingCourse : setNewCourse;

    const updatedLinks = [...currentCourse.youtubeLinks];
    updatedLinks[index] = e.target.value;
    setter({ ...currentCourse, youtubeLinks: updatedLinks });
  };

  const handleAddLink = () => {
    const currentCourse = editingCourse || newCourse;
    const setter = editingCourse ? setEditingCourse : setNewCourse;
    setter({ ...currentCourse, youtubeLinks: [...currentCourse.youtubeLinks, ''] });
  };

  const handleRemoveLink = (index) => {
    const currentCourse = editingCourse || newCourse;
    const setter = editingCourse ? setEditingCourse : setNewCourse;

    const updatedLinks = currentCourse.youtubeLinks.filter((_, i) => i !== index);
    setter({ ...currentCourse, youtubeLinks: updatedLinks });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const courseToSave = editingCourse ? editingCourse : newCourse;

    if (!courseToSave.title || !courseToSave.description || !courseToSave.instructor) {
      setError('All fields are required');
      return;
    }

    try {
      let response;
      if (editingCourse) {
        response = await fetch(`/api/courses/${editingCourse.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(courseToSave),
        });

        if (!response.ok) throw new Error('Failed to update course');

        const updatedCourse = await response.json();
        setCourses(courses.map(course =>
          course.id === updatedCourse.id ? updatedCourse : course
        ));
      } else {
        response = await fetch('/api/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(courseToSave),
        });

        if (!response.ok) throw new Error('Failed to add course');
        const newCourseData = await response.json();
        setCourses([...courses, newCourseData]);
      }
      setNewCourse({ title: '', description: '', instructor: '', youtubeLinks: [''] });
      setEditingCourse(null);
      setError('');
    } catch (err) {
      setError(`Failed to save course: ${err.message}`);
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`/api/courses/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete course');

      setCourses(courses.filter(course => course.id !== id));
      setError('');
    } catch (err) {
      setError('Failed to delete course');
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setNewCourse({ ...course, youtubeLinks: course.youtubeLinks || [''] });
    setError('');
  };

  const cancelEdit = () => {
    setEditingCourse(null);
    setNewCourse({ title: '', description: '', instructor: '', youtubeLinks: [''] });
    setError('');
  };

  const currentCourseState = editingCourse || newCourse;

  return (
    <div className="courses-main">
      <header className="dashboard-header">
        <div>
          <img src="/images/seer_logo.png" alt="Seer Logo" className="logo-image" />
        </div>
        <nav className="dashboard-nav">
          <a href="/dashboard" style={{textDecoration:'none'}} className="active">DASHBOARD</a>
          <a href="/settings" style={{textDecoration:'none'}}>SETTINGS</a>
          <a href="/profile" style={{textDecoration:'none'}}>PROFILE</a>
          <button className="logout-btn">LOG OUT</button>
        </nav>
      </header>
      <div className="courses-content">
        <aside className="sidebar">
          <ul>
            <li className="sidebar-li"><NavLink to="/dashboard" className={({isActive}) => isActive ? "sidebar-active" : ""}>Dashboard</NavLink></li>
            <li className="sidebar-li"><NavLink to="/courses" className={({isActive}) => isActive ? "sidebar-active" : ""}>My Courses</NavLink></li>
            <li className="sidebar-li"><NavLink to="/grades" className={({isActive}) => isActive ? "sidebar-active" : ""}>Grades</NavLink></li>
            <li className="sidebar-li"><NavLink to="/assignments" className={({isActive}) => isActive ? "sidebar-active" : ""}>Assignments</NavLink></li>
            <li className="sidebar-li"><NavLink to="/notifications" className={({isActive}) => isActive ? "sidebar-active" : ""}>Notifications</NavLink></li>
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
              value={currentCourseState.title}
              onChange={handleInputChange}
            />
            <input
              type="text"
              name="description"
              placeholder="Course Description"
              value={currentCourseState.description}
              onChange={handleInputChange}
            />
            <input
              type="text"
              name="instructor"
              placeholder="Instructor"
              value={currentCourseState.instructor}
              onChange={handleInputChange}
            />
            <div className="youtube-links-section">
              <br></br>
              <label style={{ color: 'white', fontWeight: 'bold', fontSize: '1.5rem', paddingBottom: '1rem' }}>YouTube Links:</label>
              {currentCourseState.youtubeLinks.map((link, index) => (
                <div key={index} className="link-input-container">
                  <div class="index-container"><label class="link-index">{index + 1}.</label></div>
                  <input
                    type="url"
                    className="youtube-link-input"
                    placeholder={`Video Link ${index + 1}`}
                    value={link}
                    onChange={(e) => handleLinkChange(index, e)}
                  />
                  {/* The condition has been changed here */}
                  {currentCourseState.youtubeLinks.length > 1 && (
                    <button type="button" className="remove-link-btn" onClick={() => handleRemoveLink(index)}>
                      &minus;
                    </button>
                  )}
                </div>
              ))}
              <button type="button" className="add-link-btn" onClick={handleAddLink}>
                &#43;
              </button>
            </div>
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