import { useState, useEffect } from 'react';
import axios from 'axios';
import '../style/ProgressTracking.css';

/**
 * Component for students to view, edit, and delete their auto-tracked progress in courses.
 */
function ProgressTracking() {
  const [progressList, setProgressList] = useState([]);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');
  const [editingProgressId, setEditingProgressId] = useState(null);
  const [editPercentage, setEditPercentage] = useState('');

  const user = JSON.parse(localStorage.getItem('user')); // Get logged-in user

  useEffect(() => {
    const fetchCoursesAndProgress = async () => {
      if (!user || user.role !== 'student') {
        setError('Only students can view progress');
        return;
      }

      try {
        // Fetch all courses
        const courseResponse = await axios.get('http://localhost:8090/api/courses', {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 30000, // Match CoursesWall.jsx
        });
        setCourses(courseResponse.data);

        // Fetch student's progress
        const progressResponse = await axios.get('http://localhost:8090/api/progress', {
          headers: {
            'Content-Type': 'application/json',
            userId: user.email,
            role: user.role,
          },
          timeout: 15000,
        });
        setProgressList(progressResponse.data);
      } catch (err) {
        console.error('Error fetching data:', err.response || err.message);
        setError('Failed to fetch data: ' + (err.response?.data?.error || err.message));
      }
    };
    fetchCoursesAndProgress();
  }, [user]);

  const getCourseTitle = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    return course ? course.title : 'Unknown Course';
  };

  const handleEditProgress = (progress) => {
    setEditingProgressId(progress.id);
    setEditPercentage(progress.completionPercentage);
  };

  const handleUpdateProgress = async (progressId) => {
    if (editPercentage < 0 || editPercentage > 100 || isNaN(editPercentage)) {
      setError('Completion percentage must be between 0 and 100');
      return;
    }

    try {
      const response = await axios.put(`http://localhost:8090/api/progress/${progressId}`, {
        completionPercentage: parseInt(editPercentage),
      }, {
        headers: {
          'Content-Type': 'application/json',
          userId: user.email,
          role: user.role,
        },
        timeout: 15000,
      });
      setProgressList(prev => prev.map(p => p.id === progressId ? response.data : p));
      setEditingProgressId(null);
      setEditPercentage('');
      setError('');
    } catch (err) {
      console.error('Error updating progress:', err.message);
      setError('Failed to update progress: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDeleteProgress = async (progressId) => {
    try {
      await axios.delete(`http://localhost:8090/api/progress/${progressId}`, {
        headers: {
          'Content-Type': 'application/json',
          userId: user.email,
          role: user.role,
        },
        timeout: 15000,
      });
      setProgressList(prev => prev.filter(p => p.id !== progressId));
      setError('');
    } catch (err) {
      console.error('Error deleting progress:', err.message);
      setError('Failed to delete progress: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="progress-tracking-container">
      <h2>Your Progress</h2>
      {error && <p className="error-message">{error}</p>}
      {progressList.length > 0 ? (
        <div className="progress-list">
          {progressList.map(progress => (
            <div key={progress.id} className="progress-item">
              <h3>{getCourseTitle(progress.courseId)}</h3>
              {editingProgressId === progress.id ? (
                <div className="edit-progress-form">
                  <input
                    type="number"
                    value={editPercentage}
                    onChange={(e) => setEditPercentage(e.target.value)}
                    min="0"
                    max="100"
                    placeholder="Enter percentage (0-100)"
                  />
                  <div className="edit-actions">
                    <button onClick={() => handleUpdateProgress(progress.id)}>Save</button>
                    <button onClick={() => setEditingProgressId(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="progress-bar-container">
                    <div
                      className="progress-bar"
                      style={{ width: `${progress.completionPercentage}%` }}
                    >
                      {progress.completionPercentage}%
                    </div>
                  </div>
                  <p className="progress-meta">Last Updated: {progress.updatedAt}</p>
                  <div className="progress-actions">
                    <button onClick={() => handleEditProgress(progress)}>Edit</button>
                    <button onClick={() => handleDeleteProgress(progress.id)}>Delete</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p>No progress recorded yet. Start engaging with courses!</p>
      )}
    </div>
  );
}

export default ProgressTracking;