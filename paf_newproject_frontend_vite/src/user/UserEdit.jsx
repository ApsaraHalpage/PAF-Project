import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import '../style/UserEdit.css';

function UserEdit() {
  const { id } = useParams();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('student'); // Default to "student"
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`http://localhost:8090/api/users`);
        const user = response.data.find((u) => u.id === id);
        if (user) {
          setUsername(user.username);
          setEmail(user.email);
          setRole(user.role || 'student'); // Set role from fetched data
        } else {
          setError('User not found');
        }
      } catch (err) {
        setError('Failed to fetch user');
      }
    };
    fetchUser();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:8090/api/users/${id}`, {
        username,
        email,
        role, // Include role in the update (requires backend adjustment)
      });
      navigate('/users');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user');
    }
  };

  return (
    <div className="user-edit-container">
      <h2>Edit User</h2>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={handleSubmit} className="user-edit-form">
        <div className="form-group">
          <label htmlFor="username">Username</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="role">Role</label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          >
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button type="submit" className="submit-button">Update</button>
        <button
          type="button"
          className="cancel-button"
          onClick={() => navigate('/users')}
        >
          Cancel
        </button>
      </form>
    </div>
  );
}

export default UserEdit;