import { useState, useEffect } from 'react';
import axios from 'axios';
import '../style/CoursesWall.css';

/**
 * Component to display all courses for students and admins.
 */
function CoursesWall() {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('user')); // Get logged-in user

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get('http://localhost:8090/api/courses', {
          headers: {
            'Content-Type': 'application/json',
            role: user?.role || '', // Ensure role header is sent
          },
        });
        setCourses(response.data);
      } catch (err) {
        console.error('Error fetching courses:', err.response?.data || err.message);
        setError('Failed to fetch courses: ' + (err.response?.data?.error || err.message));
      }
    };
    fetchCourses();
  }, [user]);

  return (
    <div className="courses-wall-container">
      <h2>Courses Wall</h2>
      {error && <p className="error-message">{error}</p>}
      <div className="course-list">
        {courses.map(course => (
          <div key={course.id} className="course-item">
            <h3>{course.title}</h3>
            <p className="course-description">{course.description}</p>
            {course.pdfUrl && (
              <a href={`http://localhost:8090${course.pdfUrl}`} target="_blank" rel="noopener noreferrer" className="pdf-link">
                View PDF
              </a>
            )}
            {course.videoUrl && (
              <video controls src={`http://localhost:8090${course.videoUrl}`} className="course-video" />
            )}
            <p className="course-meta">Created At: {course.createdAt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CoursesWall;