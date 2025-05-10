import { useState, useEffect } from 'react';
import axios from 'axios';
import '../style/FeedbackManagement.css';

/**
 * Component for admins to manage feedback across all courses.
 */
function FeedbackManagement() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [error, setError] = useState('');
  const [editingFeedback, setEditingFeedback] = useState(null);
  const [editForm, setEditForm] = useState({ rating: 1, comment: '' });
  const user = JSON.parse(localStorage.getItem('user')); // Get logged-in user

  useEffect(() => {
    const fetchFeedback = async () => {
      if (!user || user.role !== 'admin') {
        setError('Only admins can manage feedback');
        return;
      }
      try {
        const response = await axios.get('http://localhost:8090/api/feedback', {
          headers: {
            'Content-Type': 'application/json',
            role: user.role,
          },
          timeout: 5000,
        });
        setFeedbacks(response.data);
      } catch (err) {
        console.error('Error fetching feedback:', err.message);
        setError('Failed to fetch feedback. Please try again.');
      }
    };
    fetchFeedback();
  }, [user]);

  const handleDelete = async (id) => {
    if (!user || user.role !== 'admin') {
      setError('Only admins can delete feedback');
      return;
    }
    try {
      await axios.delete(`http://localhost:8090/api/feedback/${id}`, {
        headers: {
          'Content-Type': 'application/json',
          role: user.role,
        },
        timeout: 5000,
      });
      setFeedbacks(feedbacks.filter(feedback => feedback.id !== id));
      setError('');
    } catch (err) {
      console.error('Error deleting feedback:', err.message);
      setError('Failed to delete feedback. Please try again.');
    }
  };

  const handleEdit = (feedback) => {
    setEditingFeedback(feedback.id);
    setEditForm({
      rating: feedback.rating,
      comment: feedback.comment || '',
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!user || user.role !== 'admin') {
      setError('Only admins can edit feedback');
      return;
    }
    try {
      const response = await axios.put(`http://localhost:8090/api/feedback/${editingFeedback}`, {
        rating: parseInt(editForm.rating),
        comment: editForm.comment,
      }, {
        headers: {
          'Content-Type': 'application/json',
          role: user.role,
        },
        timeout: 5000,
      });
      setFeedbacks(feedbacks.map(f => f.id === editingFeedback ? response.data : f));
      setEditingFeedback(null);
      setEditForm({ rating: 1, comment: '' });
      setError('');
    } catch (err) {
      console.error('Error updating feedback:', err.message);
      setError('Failed to update feedback. Please try again.');
    }
  };

  const handleCancelEdit = () => {
    setEditingFeedback(null);
    setEditForm({ rating: 1, comment: '' });
    setError('');
  };

  return (
    <div className="feedback-management-container">
      <h2>Manage Feedback</h2>
      {error && <p className="error-message">{error}</p>}
      {feedbacks.length > 0 ? (
        <div className="feedback-list">
          {feedbacks.map(feedback => (
            <div key={feedback.id} className="feedback-item">
              {editingFeedback === feedback.id ? (
                <form onSubmit={handleEditSubmit} className="edit-feedback-form">
                  <div className="form-group">
                    <label htmlFor="rating">Rating (1-5):</label>
                    <input
                      type="number"
                      id="rating"
                      min="1"
                      max="5"
                      value={editForm.rating}
                      onChange={(e) => setEditForm({ ...editForm, rating: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="comment">Comment:</label>
                    <textarea
                      id="comment"
                      value={editForm.comment}
                      onChange={(e) => setEditForm({ ...editForm, comment: e.target.value })}
                    />
                  </div>
                  <div className="form-actions">
                    <button type="submit">Save</button>
                    <button type="button" onClick={handleCancelEdit}>Cancel</button>
                  </div>
                </form>
              ) : (
                <>
                  <p><strong>Course ID:</strong> {feedback.courseId}</p>
                  <p><strong>User:</strong> {feedback.userId}</p>
                  <p><strong>Rating:</strong> {feedback.rating}/5</p>
                  {feedback.comment && <p><strong>Comment:</strong> {feedback.comment}</p>}
                  <p><strong>Submitted:</strong> {feedback.createdAt}</p>
                  {feedback.updatedAt && <p><strong>Updated:</strong> {feedback.updatedAt}</p>}
                  <div className="feedback-actions">
                    <button onClick={() => handleEdit(feedback)}>Edit</button>
                    <button onClick={() => handleDelete(feedback.id)}>Delete</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p>No feedback available.</p>
      )}
    </div>
  );
}

export default FeedbackManagement;