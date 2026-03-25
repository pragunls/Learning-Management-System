import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './CourseView.css'; 

// Utility function to extract the embed source URL from a standard YouTube URL
const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  try {
    const urlObj = new URL(url);
    const videoId = urlObj.searchParams.get('v');
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?rel=0`; 
    }
    if (urlObj.hostname === 'youtu.be') {
        const path = urlObj.pathname.substring(1);
        return `https://www.youtube.com/embed/${path}?rel=0`;
    }
  } catch (e) {
    return url; 
  }
  return url;
};

const CourseView = () => {
  // Get the courseId (as a string) from the URL params
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // FIX 1: State to track which video OBJECT is currently playing (or its URL)
  const [selectedVideoUrl, setSelectedVideoUrl] = useState('');

  // Fetch the specific course data
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        setError(null);

        const sessionString = localStorage.getItem('user_session') || sessionStorage.getItem('user_session');
        if (!sessionString) {
            throw new Error("User session not found.");
        }
        const session = JSON.parse(sessionString);
        const accessToken = session.access_token;

        const response = await fetch(`/api/courses/${courseId}`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`Course fetch failed: Status ${response.status}`);
        }
        
        const data = await response.json();

        if (!data || !data.course_id) {
             throw new Error("Course data is empty or corrupted.");
        }
        
        setCourse(data);
        
        // FIX 2: Set the selected video URL to the 'url' property of the first object
        if (data.youtubeLinks && data.youtubeLinks.length > 0) {
          setSelectedVideoUrl(data.youtubeLinks[0].url);
        }
        
      } catch (err) {
        setError(err.message);
      } finally {
        // Ensure loading state is turned off
        setLoading(false);
      }
    };
    
    fetchCourse();
  }, [courseId]); 

  // --- CONDITIONAL RENDERING ---

  if (loading) {
    return <div className="course-loading"
    style={{
    fontSize: "30px", 
    color: "white", 
    display: "flex", 
    justifyContent: "center", 
    alignItems: "center", 
    height: "100vh",
    paddingBottom: "3rem",
  }}>Loading Course...</div>;
  }

  if (error || !course) {
    return <div className="course-error"
    style={{
    fontSize: "30px", 
    color: "white", 
    display: "flex", 
    justifyContent: "center", 
    alignItems: "center", 
    height: "100vh",
    paddingBottom: "3rem",
  }}><span>Error loading course: </span><span 
  style={{
    fontSize: "30px", 
    color: "red", 
    display: "flex", 
    justifyContent: "center", 
    alignItems: "center", 
    height: "100vh",
    paddingTop: '0.148rem',
    marginLeft: '0.8rem',
  }}>{error.toUpperCase() || 'No data found.'}</span></div>;
  }
  
  // Safely destructure properties
  const { title, description, instructor, youtubeLinks } = course;
  
  // Ensure videoLinks is always an array for safe iteration
  const videoLinks = Array.isArray(youtubeLinks) ? youtubeLinks : []; 
  
  const embedUrl = getYouTubeEmbedUrl(selectedVideoUrl);

  // ----------------------------------------------------
  // USE DERIVED VARIABLES IN JSX (UPDATED)
  // ----------------------------------------------------
  const currentVideoIndex = videoLinks.findIndex(link => link.url === selectedVideoUrl) + 1;
  const currentVideoTitle = videoLinks.find(link => link.url === selectedVideoUrl)?.title || `Video ${currentVideoIndex}`;

  return (
    <div className="course-view-main">
      <header className="course-header">
        <h1 style={{ marginBottom: '1rem' }}>{title}</h1>
        <p style={{ marginBottom: '0.1rem' }}>Instructor: {instructor}</p>
        <p>{description}</p>
      </header>

      <div className="course-content-layout">
        {/* Video List / Sidebar */}
        <aside className="video-list-sidebar">
          <h3>Course Videos ({videoLinks.length})</h3>
          <ul className="video-list">
            {videoLinks.map((video, index) => (
              <li 
                key={index} 
                className={video.url === selectedVideoUrl ? 'video-list-item active' : 'video-list-item'}
                onClick={() => setSelectedVideoUrl(video.url)}
              >
                <span className="video-index">{index + 1}.</span>
                <span className="video-title">{video.title || `Video ${index + 1}`}</span> 
              </li>
            ))}
          </ul>
        </aside>

        {/* Main Video Player Section */}
        <section className="video-player-section">
          <h2>
            {/* <span style={{marginRight: "0.8rem", fontWeight: 'normal'}}>Now Playing:</span> */}
            
            {/* Display Index */}
            <span style={{ fontWeight: 'bold', marginRight: '0.5rem', fontSize: '1.6rem' }}>
              {currentVideoIndex}.
            </span>
            
            {/* Display Title */}
            <span style={{fontWeight: 'bold', fontSize: '1.6rem'}}>
              {currentVideoTitle}
            </span>
          </h2>
          
          <div className="video-embed-container">
            {embedUrl && embedUrl.includes('embed') ? (
                <iframe
                  title="YouTube video player"
                  src={embedUrl}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                ></iframe>
            ) : (
                <div className="embed-error">
                    {videoLinks.length === 0 ? "No videos available for this course." : "Invalid video link format."}
                </div>
            )}
          </div>
        </section>
        
      </div>
    </div>
  );
};

export default CourseView;