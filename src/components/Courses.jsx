import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, Link } from 'react-router-dom';
import './Courses.css';


const Courses = () => {
  const [courses, setCourses] = useState([]); 

  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    instructor: '',
    youtubeLinks: ['']
  });
  const [editingCourse, setEditingCourse] = useState(null);
  const [error, setError] = useState('');

  // ----------------------------------------------------
  // 1. Define the reusable fetchCourses function (FIX)
  // ----------------------------------------------------
  const fetchCourses = useCallback(async () => {
    try {
      const response = await fetch('/api/courses');
      if (!response.ok) throw new Error('Failed to load courses');
      
      const data = await response.json();
      setCourses(data);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, []); // Dependency array is empty since it relies only on setCourses, which is stable

  // 2. Initial fetch when component mounts (FIX)
  // Replaces your original useEffect block
  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]); 

  // ... (handleInputChange, handleLinkChange, etc. remain the same)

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
        // --- PUT Logic ---
        response = await fetch(`/api/courses/${editingCourse.course_id}`, { 
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(courseToSave),
        });

        if (!response.ok) throw new Error('Failed to update course');

        // CALL: Refetch the whole list after update (FIX)
        await fetchCourses(); 

      } else {
        // --- POST (Add Course) Logic ---
        response = await fetch('/api/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(courseToSave),
        });

        if (!response.ok) throw new Error('Failed to add course');
        
        // CALL: Refetch the whole list after adding a new course (FIX)
        await fetchCourses();
      }
      
      setNewCourse({ title: '', description: '', instructor: '', youtubeLinks: [''] });
      setEditingCourse(null);
      setError('');
    } catch (err) {
      setError(`Failed to save course: ${err.message}`);
    }
  };

  const handleDelete = async (courseId) => { 
    try {
      // --- DELETE Logic ---
      const response = await fetch(`/api/courses/${courseId}`, { 
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete course');

      // CALL: Refetch the whole list after deletion (FIX)
      await fetchCourses();
      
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
          <NavLink to="/dashboard" style={{ textDecoration: 'none' }}>DASHBOARD</NavLink>
          <NavLink to="/courses" className={({isActive}) => isActive ? "active" : ""}>COURSES</NavLink>
          <NavLink to="/settings" style={{textDecoration:'none'}}>SETTINGS</NavLink>
          <NavLink to="/profile" style={{ textDecoration: 'none' }}>PROFILE</NavLink>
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
                  <div className="index-container"><label className="link-index">{index + 1}.</label></div>
                  <input
                    type="url"
                    className="youtube-link-input"
                    placeholder={`Video Link`}
                    value={link}
                    onChange={(e) => handleLinkChange(index, e)}
                  />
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
                // 1. Wrap the entire card in a Link
                <Link 
                  to={`/courses/${course.course_id}`} // Sets the destination URL
                  key={course.course_id} 
                  className="course-card-link" // Use this class for styling link behavior if needed
                >
                  <div className="course-card"> 
                    <h3>{course.title}</h3>
                    <p>{course.description}</p>
                    <p>Instructor: {course.instructor}</p>
                    <div className="course-actions">
                      <button 
                        onClick={(e) => {
                          e.preventDefault(); // Prevents default link action
                          e.stopPropagation(); // Stops event from bubbling up to the Link
                          handleEdit(course);
                        }}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={(e) => {
                          e.preventDefault(); // Prevents default link action
                          e.stopPropagation(); // Stops event from bubbling up to the Link
                          handleDelete(course.course_id); 
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </Link>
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