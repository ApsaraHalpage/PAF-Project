import { useState, useEffect } from 'react';
import axios from 'axios';
import '../style/CourseManagement.css';

/**
 * Component for admins to manage courses.
 */
function CourseManagement() {
  const [courses, setCourses] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pdf, setPdf] = useState(null);
  const [video, setVideo] = useState(null);
  const [editCourse, setEditCourse] = useState(null);
  const [error, setError] = useState('');

  const user = JSON.parse(localStorage.getItem('user')); // Get logged-in user

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get('http://localhost:8090/api/courses', {
          headers: {
            'Content-Type': 'application/json',
            role: user?.role || '',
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || user.role !== 'admin') {
      setError('Only admins can manage courses');
      return;
    }

    if ((pdf && pdf.type !== 'application/pdf') || (video && !video.type.startsWith('video/'))) {
      setError('Invalid file type: PDF must be .pdf, video must be a video format (e.g., .mp4)');
      return;
    }

    if ((pdf && pdf.size > 100 * 1024 * 1024) || (video && video.size > 100 * 1024 * 1024)) {
      setError('File too large: Maximum size is 100MB');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    if (pdf) formData.append('pdf', pdf);
    if (video) formData.append('video', video);

    try {
      if (editCourse) {
        // Update course
        const response = await axios.put(`http://localhost:8090/api/courses/${editCourse.id}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            role: user.role,
          },
        });
        setCourses(courses.map(course => (course.id === editCourse.id ? response.data : course)));
        setEditCourse(null);
      } else {
        // Create new course
        const response = await axios.post('http://localhost:8090/api/courses', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            role: user.role,
          },
        });
        setCourses([...courses, response.data]);
      }
      setTitle('');
      setDescription('');
      setPdf(null);
      setVideo(null);
      setError('');
    } catch (err) {
      console.error('Error saving course:', err.response?.data || err.message);
      setError(err.response?.data?.error || 'Failed to save course: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!user || user.role !== 'admin') {
      setError('Only admins can delete courses');
      return;
    }

    try {
      await axios.delete(`http://localhost:8090/api/courses/${id}`, {
        headers: { role: user.role },
      });
      setCourses(courses.filter(course => course.id !== id));
    } catch (err) {
      console.error('Error deleting course:', err.response?.data || err.message);
      setError(err.response?.data?.error || 'Failed to delete course: ' + err.message);
    }
  };

  const handleEdit = (course) => {
    setEditCourse(course);
    setTitle(course.title);
    setDescription(course.description);
    setPdf(null);
    setVideo(null);
  };

  return (
    <div className="course-management-container">
      <h2>{editCourse ? 'Edit Course' : 'Add New Course'}</h2>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={handleSubmit} className="course-form">
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            className="form-group-dis"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="pdf">Upload PDF</label>
          <input
            type="file"
            id="pdf"
            accept="application/pdf"
            onChange={(e) => setPdf(e.target.files[0])}
          />
        </div>
        <div className="form-group">
          <label htmlFor="video">Upload Video</label>
          <input
            type="file"
            id="video"
            accept="video/*"
            onChange={(e) => setVideo(e.target.files[0])}
          />
        </div>
        <div className="form-actions">
          <button type="submit" className="submit-button">{editCourse ? 'Update Course' : 'Add Course'}</button>
          {editCourse && (
            <button type="button" onClick={() => setEditCourse(null)} className="cancel-button">Cancel</button>
          )}
        </div>
      </form>

      <h2>All Courses</h2>
      <div className="course-list">
        {courses.map(course => (
          <div key={course.id} className="course-item">
            <h3>{course.title}</h3>
            <p className="course-description">{course.description}</p>
            {course.pdfUrl && (
              <a href={`http://localhost:8090${course.pdfUrl}`} target="_blank" rel="noopener noreferrer">
                View PDF
              </a>
            )}
            {course.videoUrl && (
              <video controls src={`http://localhost:8090${course.videoUrl}`} className="course-video" />
            )}
            <p className="course-meta">Created At: {course.createdAt}</p>
            <div className="course-actions">
              <button onClick={() => handleEdit(course)} className="edit-button">Edit</button>
              <button onClick={() => handleDelete(course.id)} className="delete-button">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CourseManagement;