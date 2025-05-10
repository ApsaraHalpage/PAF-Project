import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import FeedbackForm from './FeedbackForm';
import '../style/CoursesWall.css';

/**
 * Component to display all courses for students and admins.
 */
function CoursesWall() {
  const [courses, setCourses] = useState([]);
  const [feedbacks, setFeedbacks] = useState({});
  const [error, setError] = useState('');
  const [showFeedbackForm, setShowFeedbackForm] = useState({});
  const [editingFeedback, setEditingFeedback] = useState(null);
  const user = JSON.parse(localStorage.getItem('user')); // Get logged-in user
  const videoRefs = useRef({}); // Store video refs for tracking
  const feedbackCache = useRef({}); // Cache feedback to avoid redundant requests

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get('http://localhost:8090/api/courses', {
          headers: {
            'Content-Type': 'application/json',
            role: user?.role || '',
          },
          timeout: 30000, // Increased to 30s
        });
        setCourses(response.data);

        // Fetch feedback sequentially with throttling
        for (const course of response.data) {
          if (!feedbackCache.current[course.id]) {
            await fetchFeedbackWithRetry(course.id);
            await new Promise(resolve => setTimeout(resolve, 500)); // Throttle 500ms
          } else {
            setFeedbacks(prev => ({ ...prev, [course.id]: feedbackCache.current[course.id] }));
          }
        }
      } catch (err) {
        console.error('Error fetching courses:', err.message);
        setError('Failed to load courses. Please try again later.');
      }
    };

    fetchCourses();
  }, [user]);

  const fetchFeedbackWithRetry = async (courseId, retries = 3, delay = 2000) => {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const response = await axios.get(`http://localhost:8090/api/feedback/course/${courseId}`, {
          headers: {
            'Content-Type': 'application/json',
            role: user?.role || '',
          },
          timeout: 15000, // Increased to 15s
        });
        feedbackCache.current[courseId] = response.data;
        setFeedbacks(prev => ({ ...prev, [courseId]: response.data }));
        return; // Success, exit retry loop
      } catch (err) {
        console.error(`Attempt ${attempt} failed for course ${courseId}:`, err.message);
        if (attempt === retries) {
          feedbackCache.current[courseId] = [];
          setFeedbacks(prev => ({ ...prev, [courseId]: [] }));
          setError(prev => prev || `Failed to load feedback for course ${courseId}.`);
        } else {
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
  };

  const handleFeedbackSubmitted = (courseId) => {
    delete feedbackCache.current[courseId]; // Invalidate cache
    fetchFeedbackWithRetry(courseId); // Refresh feedback list
    setShowFeedbackForm(prev => ({ ...prev, [courseId]: false }));
    setEditingFeedback(null);
  };

  const handleEditFeedback = (feedback) => {
    setEditingFeedback(feedback);
    setShowFeedbackForm(prev => ({ ...prev, [feedback.courseId]: true }));
  };

  const handleDeleteFeedback = async (feedbackId, courseId) => {
    if (!user || user.role !== 'student') {
      setError('Only students can delete their feedback');
      return;
    }
    try {
      await axios.delete(`http://localhost:8090/api/feedback/${feedbackId}`, {
        headers: {
          'Content-Type': 'application/json',
          role: user.role,
          userId: user.email,
        },
        timeout: 15000,
      });
      delete feedbackCache.current[courseId]; // Invalidate cache
      fetchFeedbackWithRetry(courseId); // Refresh feedback list
      setError('');
    } catch (err) {
      console.error('Error deleting feedback:', err.message);
      setError('Failed to delete feedback. Please try again.');
    }
  };

  const trackPdfView = async (courseId) => {
    if (!user || user.role !== 'student') return;
    try {
      await axios.post('http://localhost:8090/api/progress/action', {
        courseId,
        actionType: 'pdf_view',
      }, {
        headers: {
          'Content-Type': 'application/json',
          userId: user.email,
          role: user.role,
        },
        timeout: 15000,
      });
    } catch (err) {
      console.error('Error tracking PDF view:', err.message);
    }
  };

  const trackVideoView = (courseId, videoElement) => {
    if (!user || user.role !== 'student') return;
    const handleTimeUpdate = async () => {
      if (!videoElement.duration) return; // Avoid division by zero
      const watchedPercentage = (videoElement.currentTime / videoElement.duration) * 100;
      if (watchedPercentage >= 80) {
        try {
          await axios.post('http://localhost:8090/api/progress/action', {
            courseId,
            actionType: 'video_view',
          }, {
            headers: {
              'Content-Type': 'application/json',
              userId: user.email,
              role: user.role,
            },
            timeout: 15000,
          });
          videoElement.removeEventListener('timeupdate', handleTimeUpdate); // Prevent duplicates
        } catch (err) {
          console.error('Error tracking video view:', err.message);
        }
      }
    };
    videoElement.addEventListener('timeupdate', handleTimeUpdate);
    return () => videoElement.removeEventListener('timeupdate', handleTimeUpdate); // Cleanup
  };

  return (
    <div className="courses-wall-container">
      <h2>Courses Wall</h2>
      {user?.role === 'admin' && (
        <div className="admin-actions">
          <Link to="/feedback-management">Manage Feedback</Link>
        </div>
      )}
      {error && <p className="error-message">{error}</p>}
      <div className="course-list">
        {courses.length > 0 ? (
          courses.map(course => (
            <div key={course.id} className="course-item">
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              {course.pdfUrl && (
                <a
                  href={`http://localhost:8090${course.pdfUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackPdfView(course.id)}
                >
                  View PDF
                </a>
              )}
              {course.videoUrl && (
                <video
                  controls
                  src={`http://localhost:8090${course.videoUrl}`}
                  className="course-video"
                  ref={el => {
                    if (el && !videoRefs.current[course.id]) {
                      videoRefs.current[course.id] = el;
                      trackVideoView(course.id, el);
                    }
                  }}
                />
              )}
              <p>Created At: {course.createdAt}</p>
              <div className="feedback-section">
                <h4>Feedback</h4>
                {feedbacks[course.id]?.length > 0 ? (
                  <ul className="feedback-list">
                    {feedbacks[course.id].map(feedback => (
                      <li key={feedback.id} className="feedback-item">
                        <p><strong>User:</strong> {feedback.userId}</p>
                        <p><strong>Rating:</strong> {feedback.rating}/5</p>
                        {feedback.comment && <p><strong>Comment:</strong> {feedback.comment}</p>}
                        <p><strong>Submitted:</strong> {feedback.createdAt}</p>
                        {feedback.updatedAt && <p><strong>Updated:</strong> {feedback.updatedAt}</p>}
                        {user?.role === 'student' && feedback.userId === user.email && (
                          <div className="feedback-actions">
                            <button onClick={() => handleEditFeedback(feedback)}>Edit</button>
                            <button onClick={() => handleDeleteFeedback(feedback.id, course.id)}>Delete</button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No feedback yet.</p>
                )}
                {user?.role === 'student' && (
                  <>
                    <button
                      onClick={() => {
                        setEditingFeedback(null);
                        setShowFeedbackForm(prev => ({ ...prev, [course.id]: !prev[course.id] }));
                      }}
                    >
                      {showFeedbackForm[course.id] ? 'Hide Feedback Form' : 'Add Feedback'}
                    </button>
                    {showFeedbackForm[course.id] && (
                      <FeedbackForm
                        courseId={course.id}
                        feedback={editingFeedback}
                        onFeedbackSubmitted={() => handleFeedbackSubmitted(course.id)}
                      />
                    )}
                  </>
                )}
              </div>
            </div>
          ))
        ) : (
          <p>No courses available.</p>
        )}
      </div>
    </div>
  );
}

export default CoursesWall;