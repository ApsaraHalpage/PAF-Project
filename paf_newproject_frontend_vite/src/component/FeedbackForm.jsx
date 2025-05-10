import { useState, useEffect } from 'react';
import axios from 'axios';
import '../style/FeedbackForm.css';

/**
 * Component for submitting or editing feedback for a course.
 * @param {Object} props - Component props.
 * @param {string} props.courseId - ID of the course.
 * @param {Object} props.feedback - Feedback object for editing (optional).
 * @param {Function} props.onFeedbackSubmitted - Callback to refresh feedback list.
 */
function FeedbackForm({ courseId, feedback, onFeedbackSubmitted }) {
  const [rating, setRating] = useState(feedback ? feedback.rating : 0);
  const [comment, setComment] = useState(feedback ? feedback.comment || '' : '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const user = JSON.parse(localStorage.getItem('user')); // Get logged-in user

  useEffect(() => {
    if (feedback) {
      setRating(feedback.rating);
      setComment(feedback.comment || '');
    } else {
      setRating(0);
      setComment('');
    }
  }, [feedback]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || user.role !== 'student') {
      setError('Only students can submit feedback');
      return;
    }
    if (rating < 1 || rating > 5) {
      setError('Please select a rating between 1 and 5');
      return;
    }

    try {
      if (feedback) {
        // Edit existing feedback
        await axios.put(`http://localhost:8090/api/feedback/${feedback.id}`, {
          rating,
          comment,
        }, {
          headers: {
            'Content-Type': 'application/json',
            role: user.role,
            userId: user.email,
          },
          timeout: 5000,
        });
        setSuccess('Feedback updated successfully');
      } else {
        // Submit new feedback
        await axios.post('http://localhost:8090/api/feedback', {
          courseId,
          userId: user.email,
          rating,
          comment,
        }, {
          headers: {
            'Content-Type': 'application/json',
            role: user.role,
          },
          timeout: 5000,
        });
        setSuccess('Feedback submitted successfully');
      }
      setError('');
      setRating(0);
      setComment('');
      onFeedbackSubmitted();
    } catch (err) {
      console.error('Error submitting feedback:', err.message);
      setError(err.response?.data?.error || 'Failed to submit feedback');
      setSuccess('');
    }
  };

  return (
    <div className="feedback-form-container">
      <h3>{feedback ? 'Edit Feedback' : 'Submit Feedback'}</h3>
      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}
      <form onSubmit={handleSubmit} className="feedback-form">
        <div className="form-group">
          <label>Rating (1-5)</label>
          <div className="rating-stars">
            {[1, 2, 3, 4, 5].map(star => (
              <span
                key={star}
                className={`star ${rating >= star ? 'filled' : ''}`}
                onClick={() => setRating(star)}
              >
                ★
              </span>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="comment">Comment (optional)</label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows="4"
          />
        </div>
        <button type="submit">{feedback ? 'Update Feedback' : 'Submit Feedback'}</button>
      </form>
    </div>
  );
}

export default FeedbackForm;