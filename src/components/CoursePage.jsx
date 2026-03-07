import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './CoursePage.css'; 

// Utility function to extract the embed source URL from a standard YouTube URL
const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  try {
    const urlObj = new URL(url);
    const videoId = urlObj.searchParams.get('v');
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?rel=0`; // Added rel=0 for cleaner embeds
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
  
  // State to track which video URL is currently playing
  const [selectedVideoUrl, setSelectedVideoUrl] = useState('');

  // Fetch the specific course data
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/courses/${courseId}`); 
        
        if (!response.ok) {
            throw new Error(`Course fetch failed: Status ${response.status}`);
        }
        
        const data = await response.json();

        if (!data || !data.course_id) {
             throw new Error("Course data is empty or corrupted.");
        }
        
        setCourse(data);
        
        // Set the first video as selected when data is loaded
        if (data.youtubeLinks && data.youtubeLinks.length > 0) {
          setSelectedVideoUrl(data.youtubeLinks[0]);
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

  // --- CONDITIONAL RENDERING FOR DEBUGGING ---

  if (loading) {
    // This should show up immediately if the component renders
    return <div className="course-loading">Loading Course Details...</div>;
  }

  if (error || !course) {
    // If the fetch failed or the course is null after loading, show this
    return <div className="course-error">Error loading course. Details: {error || 'No data found.'}</div>;
  }
  
  // Safely destructure properties
  const { title, description, instructor, youtubeLinks } = course;
  
  // Ensure youtubeLinks is an array for safety, even if Supabase returns null
  const videoLinks = Array.isArray(youtubeLinks) ? youtubeLinks : []; 
  
  const embedUrl = getYouTubeEmbedUrl(selectedVideoUrl);

  return (
    <div className="course-view-main">
      <header className="course-header">
        <h1>{title}</h1>
        <p>Instructor: {instructor}</p>
        <p>{description}</p>
      </header>

      <div className="course-content-layout">
        {/* Video List / Sidebar */}
        <aside className="video-list-sidebar">
          <h3>Course Videos ({videoLinks.length})</h3>
          <ul className="video-list">
            {videoLinks.map((link, index) => (
              <li 
                key={index} 
                className={link === selectedVideoUrl ? 'video-list-item active' : 'video-list-item'}
                onClick={() => setSelectedVideoUrl(link)}
              >
                <span className="video-index">{index + 1}.</span>
                <span className="video-title">Video {index + 1}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Main Video Player Section */}
        <section className="video-player-section">
          <h2>Now Playing: {videoLinks.findIndex(link => link === selectedVideoUrl) + 1}</h2>
          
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