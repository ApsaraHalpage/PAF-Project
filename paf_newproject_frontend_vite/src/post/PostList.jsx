import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../style/PostList.css';

/**
 * Component to display a list of skill-sharing posts.
 */
function PostList() {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');
  const [newComment, setNewComment] = useState({});
  const [editComment, setEditComment] = useState({});
  const [editPost, setEditPost] = useState(null);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user')); // Get logged-in user

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await axios.get('http://localhost:8090/api/posts');
        setPosts(response.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch posts');
      }
    };
    fetchPosts();
  }, []);

  const handleShare = (postId) => {
    const postUrl = `${window.location.origin}/posts/${postId}`;
    navigator.clipboard.writeText(postUrl);
    alert('Post URL copied to clipboard!');
  };

  const handleAddComment = async (postId) => {
    if (!user) {
      setError('Please log in to comment');
      return;
    }
    try {
      const response = await axios.post(
        `http://localhost:8090/api/posts/${postId}/comments`,
        { content: newComment[postId] || '' },
        { headers: { userId: user.email } }
      );
      setPosts(posts.map(post => (post.id === postId ? response.data : post)));
      setNewComment({ ...newComment, [postId]: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add comment');
    }
  };

  const handleEditComment = async (postId, commentId) => {
    if (!user) {
      setError('Please log in to edit comments');
      return;
    }
    try {
      const response = await axios.put(
        `http://localhost:8090/api/posts/${postId}/comments/${commentId}`,
        { content: editComment[commentId] || '' },
        { headers: { userId: user.email } }
      );
      setPosts(posts.map(post => (post.id === postId ? response.data : post)));
      setEditComment({ ...editComment, [commentId]: null });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to edit comment');
    }
  };

  const handleDeleteComment = async (postId, commentId) => {
    if (!user) {
      setError('Please log in to delete comments');
      return;
    }
    try {
      const response = await axios.delete(
        `http://localhost:8090/api/posts/${postId}/comments/${commentId}`,
        { headers: { userId: user.email } }
      );
      setPosts(posts.map(post => (post.id === postId ? response.data : post)));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete comment');
    }
  };

  const handleEditPost = async (postId) => {
    if (!user) {
      setError('Please log in to edit posts');
      return;
    }
    try {
      const response = await axios.put(
        `http://localhost:8090/api/posts/${postId}`,
        editPost,
        { headers: { userId: user.email, role: user.role } }
      );
      setPosts(posts.map(post => (post.id === postId ? response.data : post)));
      setEditPost(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to edit post');
    }
  };

  const handleDeletePost = async (postId) => {
    if (!user) {
      setError('Please log in to delete posts');
      return;
    }
    try {
      await axios.delete(`http://localhost:8090/api/posts/${postId}`, {
        headers: { userId: user.email, role: user.role },
      });
      setPosts(posts.filter(post => post.id !== postId));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete post');
    }
  };

  return (
    <div className="post-list-container">
      <h2>Skill-Sharing Posts</h2>
      {error && <p className="error-message">{error}</p>}
      {posts.map(post => (
        <div key={post.id} className="post-card">
          <div className="post-header">
            <p>Posted by: {post.userId}</p>
            <p>Created at: {post.createdAt}</p>
          </div>
          {editPost && editPost.id === post.id ? (
            <div className="edit-post-form">
              <textarea
                value={editPost.description || ''}
                onChange={e => setEditPost({ ...editPost, description: e.target.value })}
                placeholder="Edit description"
              />
              <div className="edit-post-actions">
                <button onClick={() => handleEditPost(post.id)}>Save</button>
                <button onClick={() => setEditPost(null)}>Cancel</button>
              </div>
            </div>
          ) : (
            <div className="post-content">
              <p>{post.description}</p>
              <div className="media-gallery">
                {post.mediaUrls?.map((url, index) => (
                  <img
                    key={index}
                    src={`http://localhost:8090${url}`} // Ensure URL matches backend casing
                    alt="Media"
                    className="media-item"
                    onError={(e) => console.error(`Failed to load image: http://localhost:8090${url}`)}
                  />
                ))}
              </div>
            </div>
          )}
          <div className="post-actions">
            <button onClick={() => handleShare(post.id)} className="share-button">Share</button>
            {(post.userId === user?.email || user?.role === 'admin') && (
              <>
                <button onClick={() => setEditPost(post)} className="edit-button">Edit</button>
                <button onClick={() => handleDeletePost(post.id)} className="delete-button">Delete</button>
              </>
            )}
          </div>
          <div className="comments-section">
            <h4>Comments</h4>
            {post.comments?.map(comment => (
              <div key={comment.id} className="comment">
                {editComment[comment.id] !== undefined ? (
                  <div className="edit-comment-form">
                    <textarea
                      value={editComment[comment.id] || ''}
                      onChange={e => setEditComment({ ...editComment, [comment.id]: e.target.value })}
                    />
                    <div className="edit-comment-actions">
                      <button onClick={() => handleEditComment(post.id, comment.id)}>Save</button>
                      <button onClick={() => setEditComment({ ...editComment, [comment.id]: undefined })}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="comment-content">
                    <p>
                      <strong>{comment.userId}</strong> <span>({comment.createdAt})</span>: {comment.content}
                    </p>
                    {comment.userId === user?.email && (
                      <div className="comment-actions">
                        <button onClick={() => setEditComment({ ...editComment, [comment.id]: comment.content })}>
                          Edit
                        </button>
                        <button onClick={() => handleDeleteComment(post.id, comment.id)}>Delete</button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
            <div className="add-comment">
              <textarea
                value={newComment[post.id] || ''}
                onChange={e => setNewComment({ ...newComment, [post.id]: e.target.value })}
                placeholder="Add a comment..."
              />
              <button onClick={() => handleAddComment(post.id)}>Comment</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default PostList;