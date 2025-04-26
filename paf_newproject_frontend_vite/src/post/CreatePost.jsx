import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../style/CreatePost.css';

/**
 * Component for creating a skill-sharing post.
 */
function CreatePost() {
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user')); // Get logged-in user

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError('Please log in to create a post');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('description', description);
      for (let i = 0; i < files.length; i++) {
        formData.append('files', files[i]);
      }

      const response = await axios.post('http://localhost:8090/api/posts', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          userId: user.email,
        },
      });
      console.log('Post created:', response.data); // Log response for debugging
      navigate('/posts');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create post');
      console.error('Create post error:', err.response || err.message); // Log error
    }
  };

  const handleMediaChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (files.length + selectedFiles.length > 3) {
      setError('Maximum 3 media files allowed');
      return;
    }
    setFiles([...files, ...selectedFiles]);
  };

  return (
    <div className="create-post-container">
      <h2>Create a Skill-Sharing Post</h2>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={handleSubmit} className="create-post-form">
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            aria-label="Description"
            className='post-creat-descriptionbox'
          />
        </div>
        <div className="form-group">
          <label htmlFor="media">Upload Media (up to 3 files)</label>
          <input
            type="file"
            id="media"
            multiple
            accept="image/*,video/*"
            onChange={handleMediaChange}
            aria-label="Media Upload"
          />
          <div className="media-preview">
            {files.map((file, index) => (
              <img
                key={index}
                src={URL.createObjectURL(file)}
                alt="Preview"
                style={{ width: '100px', margin: '5px' }}
              />
            ))}
          </div>
        </div>
        <button type="submit" className="submit-button">Create Post</button>
      </form>
    </div>
  );
}

export default CreatePost;