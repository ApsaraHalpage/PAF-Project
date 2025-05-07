import { useState, useEffect } from 'react';
import axios from 'axios';
import '../style/ProgressTracking.css';

/**
 * Component for students to track their progress in courses.
 */
function ProgressTracking() {
  const [progressList, setProgressList] = useState([]);
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [completionPercentage, setCompletionPercentage] = useState('');
  const [notes, setNotes] = useState('');
  const [editProgress, setEditProgress] = useState(null);
  const [error, setError] = useState('');

  const user = JSON.parse(localStorage.getItem('user')); // Get logged-in user

  useEffect(() => {
    const fetchCoursesAndProgress = async () => {
      if (!user || user.role !== 'student') {
        setError('Only students can manage progress');
        return;
      }

      try {
        // Fetch all courses
        const courseResponse = await axios.get('http://localhost:8090/api/courses', {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        setCourses(courseResponse.data);

        // Fetch student's progress
        const progressResponse = await axios.get('http://localhost:8090/api/progress', {
          headers: {
            'Content-Type': 'application/json',
            userId: user.email,
            role: user.role,
          },
        });
        setProgressList(progressResponse.data);
      } catch (err) {
        console.error('Error fetching data:', err.response || err.message);
        setError('Failed to fetch data: ' + (err.response?.data?.message || err.message));
      }
    };
    fetchCoursesAndProgress();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || user.role !== 'student') {
      setError('Only students can manage progress');
      return;
    }

    const progressData = {
      courseId,
      completionPercentage: parseInt(completionPercentage),
      notes,
    };

    try {
      if (editProgress) {
        // Update progress
        const response = await axios.put(`http://localhost:8090/api/progress/${editProgress.id}`, progressData, {
          headers: {
            'Content-Type': 'application/json',
            userId: user.email,
            role: user.role,
          },
        });
        setProgressList(progressList.map(progress => (progress.id === editProgress.id ? response.data : progress)));
        setEditProgress(null);
      } else {
        // Create new progress
        const response = await axios.post('http://localhost:8090/api/progress', progressData, {
          headers: {
            'Content-Type': 'application/json',
            userId: user.email,
            role: user.role,
          },
        });
        setProgressList([...progressList, response.data]);
      }
      setCourseId('');
      setCompletionPercentage('');
      setNotes('');
    } catch (err) {
      console.error('Error saving progress:', err.response || err.message);
      setError(err.response?.data?.message || 'Failed to save progress');
    }
  };

  const handleEdit = (progress) => {
    setEditProgress(progress);
    setCourseId(progress.courseId);
    setCompletionPercentage(progress.completionPercentage);
    setNotes(progress.notes);
  };

  const handleDelete = async (id) => {
    if (!user || user.role !== 'student') {
      setError('Only students can delete progress');
      return;
    }

    try {
      await axios.delete(`http://localhost:8090/api/progress/${id}`, {
        headers: {
          userId: user.email,
          role: user.role,
        },
      });
      setProgressList(progressList.filter(progress => progress.id !== id));
    } catch (err) {
      console.error('Error deleting progress:', err.response || err.message);
      setError(err.response?.data?.message || 'Failed to delete progress');
    }
  };

  const getCourseTitle = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    return course ? course.title : 'Unknown Course';
  };

  return (
    <div className="progress-tracking-container">
      <h2>{editProgress ? 'Edit Progress' : 'Track Your Progress'}</h2>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={handleSubmit} className="progress-form">
        <div className="form-group">
          <label htmlFor="courseId">Course</label>
          <select
            id="courseId"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            required
            className="form-group-text"
          >
            <option value="">Select a course</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.title}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="completionPercentage">Completion Percentage (0-100)</label>
          <input
            type="number"
            className="form-group-text"
            id="completionPercentage"
            value={completionPercentage}
            onChange={(e) => setCompletionPercentage(e.target.value)}
            min="0"
            max="100"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            className="form-group-text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        <div className="form-actions">
          <button type="submit" className="submit-button">{editProgress ? 'Update Progress' : 'Add Progress'}</button>
          {editProgress && (
            <button type="button" onClick={() => setEditProgress(null)} className="cancel-button">Cancel</button>
          )}
        </div>
      </form>

      <h2>Your Progress</h2>
      <div className="progress-list">
        {progressList.map(progress => (
          <div key={progress.id} className="progress-item">
            <h3>{getCourseTitle(progress.courseId)}</h3>
            <p className="progress-completion">Completion: {progress.completionPercentage}%</p>
            <p className="progress-notes">Notes: {progress.notes || 'None'}</p>
            <p className="progress-meta">Last Updated: {progress.updatedAt}</p>
            <div className="progress-actions">
              <button onClick={() => handleEdit(progress)} className="edit-button">Edit</button>
              <button onClick={() => handleDelete(progress.id)} className="delete-button">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProgressTracking;