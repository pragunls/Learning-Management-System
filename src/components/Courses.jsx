import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, Link } from 'react-router-dom';
import './Courses.css';


// NOTE: Placeholder for the actual useAuth hook. 
// When integrating, ensure you replace this with the actual import:
// import { useAuth } from '../context/AuthContext';
const useAuth = () => ({
  // You can manually set the role here for frontend development testing:
  // e.g., userRole: 'student', userRole: 'teacher', or userRole: 'superadmin'
  userRole: 'teacher', 
  isAuthenticated: true, 
  hasAccess: (roles) => roles.includes('teacher') || roles.includes('superadmin')
});


const Courses = () => {
  // Use the useAuth hook to get user role and access checker
  const { hasAccess } = useAuth();
  
  // Define which roles can manage courses (Teacher or Superadmin)
  const canManageCourses = hasAccess(['teacher', 'superadmin']);
  
  const [courses, setCourses] = useState([]); 

  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    instructor: '',
    youtubeLinks: [{ title: '', url: '' }] 
  });
  const [editingCourse, setEditingCourse] = useState(null);
  const [error, setError] = useState('');

  const fetchCourses = useCallback(async () => {
    try {
        const sessionString = localStorage.getItem('user_session') || sessionStorage.getItem('user_session');
        if (!sessionString) {
            throw new Error("User session not found.");
        }
        const session = JSON.parse(sessionString);
        const accessToken = session.access_token;

        const response = await fetch('/api/courses', {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });
      if (!response.ok) throw new Error('Failed to load courses');
      const data = await response.json();
      setCourses(data);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, []); 

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]); 

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const currentCourse = editingCourse || newCourse;
    const setter = editingCourse ? setEditingCourse : setNewCourse;
    setter({ ...currentCourse, [name]: value });
  };

  const handleLinkFieldChange = (index, fieldName, value) => {
    const currentCourse = editingCourse || newCourse;
    const setter = editingCourse ? setEditingCourse : setNewCourse;
    const updatedLinks = [...currentCourse.youtubeLinks];
    updatedLinks[index] = { ...updatedLinks[index], [fieldName]: value }; 
    setter({ ...currentCourse, youtubeLinks: updatedLinks });
  };

  const handleAddLink = () => {
    const currentCourse = editingCourse || newCourse;
    const setter = editingCourse ? setEditingCourse : setNewCourse;
    setter({ ...currentCourse, youtubeLinks: [...currentCourse.youtubeLinks, { title: '', url: '' }] });
  };

  const handleRemoveLink = (index) => {
    const currentCourse = editingCourse || newCourse;
    const setter = editingCourse ? setEditingCourse : setNewCourse;
    const updatedLinks = currentCourse.youtubeLinks.filter((_, i) => i !== index);
    setter({ ...currentCourse, youtubeLinks: updatedLinks });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Authorization Check: Prevent submission if role is not authorized
    if (!canManageCourses) {
        setError('You do not have permission to manage courses.');
        return;
    }
    
    const sessionString = localStorage.getItem('user_session') || sessionStorage.getItem('user_session');
    if (!sessionString) {
        setError("User session not found.");
        return;
    }
    const session = JSON.parse(sessionString);
    const accessToken = session.access_token;

    const courseToSave = editingCourse || newCourse;
    courseToSave.youtubeLinks = courseToSave.youtubeLinks.filter(link => link.url && link.url.trim() !== '');

    if (!courseToSave.title || !courseToSave.description || !courseToSave.instructor) {
      setError('Course Title, Description, and Instructor are required.');
      return;
    }
    
    try {
      let response;
      if (editingCourse) {
        response = await fetch(`/api/courses/${editingCourse.course_id}`, { 
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
          body: JSON.stringify(courseToSave),
        });

        if (!response.ok) throw new Error('Failed to update course');
        await fetchCourses(); 
      } else {
        response = await fetch('/api/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
          body: JSON.stringify(courseToSave),
        });

        if (!response.ok) throw new Error('Failed to add course');
        await fetchCourses();
      }
      
      setNewCourse({ title: '', description: '', instructor: '', youtubeLinks: [{ title: '', url: '' }] }); 
      setEditingCourse(null);
      setError('');
    } catch (err) {
      setError(`Failed to save course: ${err.message}`);
    }
  };

  const handleDelete = async (courseId) => { 
    // Authorization Check
    if (!canManageCourses) {
        setError('You do not have permission to delete courses.');
        return;
    }
    
    const sessionString = localStorage.getItem('user_session') || sessionStorage.getItem('user_session');
    if (!sessionString) {
        setError("User session not found.");
        return;
    }
    const session = JSON.parse(sessionString);
    const accessToken = session.access_token;

    try {
      const response = await fetch(`/api/courses/${courseId}`, { 
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${accessToken}`
        }
      });
      if (!response.ok) throw new Error('Failed to delete course');
      
      await fetchCourses(); 
      
      setError('');
    } catch (err) {
      setError('Failed to delete course');
    }
  };

  const handleEdit = (course) => {
    // Authorization Check
    if (!canManageCourses) {
        setError('You do not have permission to edit courses.');
        return;
    }
    
    setEditingCourse(course);
    const initialLinks = Array.isArray(course.youtubeLinks) && course.youtubeLinks.length > 0
      ? course.youtubeLinks
      : [{ title: '', url: '' }];

    setNewCourse({ ...course, youtubeLinks: initialLinks });
    setError('');
  };

  const cancelEdit = () => {
    setEditingCourse(null);
    setNewCourse({ title: '', description: 't', instructor: '', youtubeLinks: [{ title: '', url: '' }] });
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
          
          {/* RBAC: Conditionally render the management form */}
          {canManageCourses && (
            <>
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
                      <label style={{ color: 'white', fontWeight: 'bold', fontSize: '1.5rem', paddingBottom: '1rem' }}>Video Contents:</label>
                      
                      {currentCourseState.youtubeLinks.map((video, index) => (
                        <div key={index} className="link-input-container">
                          <div className="index-container"><label className="link-index">{index + 1}.</label></div>
                          
                          <div className="video-inputs-group">
                            {/* Title Input Field */}
                            <input
                              type="text"
                              className="youtube-link-title-input" 
                              placeholder={`Video Title`}
                              value={video.title || ''} 
                              onChange={(e) => handleLinkFieldChange(index, 'title', e.target.value)}
                            />
                            
                            {/* URL Input Field */}
                            <input
                              type="url"
                              className="youtube-link-input"
                              placeholder={`YouTube URL`}
                              value={video.url || ''} 
                              onChange={(e) => handleLinkFieldChange(index, 'url', e.target.value)}
                            />
                          </div>
                          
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
            </>
          )}
          
          {/* Fallback error if the form submission failed (visible to all, even if form is hidden) */}
          {!canManageCourses && error && <p className="error-message">{error}</p>}
          
          <h2>Course List</h2>
          <div className="courses-list">
            {courses.length === 0 ? (
              <p>No courses available</p>
            ) : (
              courses.map((course) => (
                <Link 
                  to={`/courses/${course.course_id}`} // Sets the destination URL
                  key={course.course_id} 
                  className="course-card-link" 
                >
                  <div className="course-card"> 
                    <h3>{course.title}</h3>
                    <p style={{ marginBottom: '1rem' }}>{course.description}</p>
                    <p>Instructor: {course.instructor}</p>
                    <div className="course-actions">
                      {/* RBAC: Conditionally render buttons */}
                      {canManageCourses && (
                        <>
                          <button 
                            onClick={(e) => {
                              e.preventDefault(); 
                              e.stopPropagation(); 
                              handleEdit(course);
                            }}
                          >
                            Edit
                          </button>
                          <button 
                            onClick={(e) => {
                              e.preventDefault(); 
                              e.stopPropagation(); 
                              handleDelete(course.course_id); 
                            }}
                          >
                            Delete
                          </button>
                        </>
                      )}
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