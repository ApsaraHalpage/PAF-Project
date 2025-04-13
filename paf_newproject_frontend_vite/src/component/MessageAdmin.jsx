import { useState, useEffect } from 'react';
import axios from 'axios';
import '../style/MessageAdmin.css';

/**
 * Component for students to message the admin.
 */
function MessageAdmin() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [editMessage, setEditMessage] = useState(null);
  const [error, setError] = useState('');

  const user = JSON.parse(localStorage.getItem('user')); // Get logged-in user

  useEffect(() => {
    const fetchMessages = async () => {
      if (!user) {
        setError('Please log in to view messages');
        return;
      }
      try {
        const response = await axios.get('http://localhost:8090/api/messages', {
          headers: { senderId: user.email },
        });
        setMessages(response.data);
      } catch (err) {
        setError('Failed to fetch messages');
      }
    };
    fetchMessages();
  }, [user]);

  const handleSendMessage = async () => {
    if (!user) {
      setError('Please log in to send a message');
      return;
    }
    if (!newMessage.trim()) {
      setError('Message cannot be empty');
      return;
    }
    try {
      const response = await axios.post(
        'http://localhost:8090/api/messages',
        { content: newMessage },
        { headers: { senderId: user.email } }
      );
      setMessages([...messages, response.data]);
      setNewMessage('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message');
    }
  };

  const handleEditMessage = async (messageId) => {
    if (!user) {
      setError('Please log in to edit messages');
      return;
    }
    try {
      const response = await axios.put(
        `http://localhost:8090/api/messages/${messageId}`,
        { content: editMessage.content },
        { headers: { senderId: user.email } }
      );
      setMessages(messages.map(msg => (msg.id === messageId ? response.data : msg)));
      setEditMessage(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to edit message');
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!user) {
      setError('Please log in to delete messages');
      return;
    }
    try {
      await axios.delete(`http://localhost:8090/api/messages/${messageId}`, {
        headers: { senderId: user.email },
      });
      setMessages(messages.filter(msg => msg.id !== messageId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete message');
    }
  };

  return (
    <div className="message-admin-container">
      <h2>Message Admin</h2>
      {error && <p className="error-message">{error}</p>}
      <div className="message-list-container">
        <div className="message-list">
          {messages.map(message => (
            <div key={message.id} className="message-item">
              {editMessage && editMessage.id === message.id ? (
                <div className="edit-message-form">
                  <textarea
                    value={editMessage.content}
                    onChange={(e) => setEditMessage({ ...editMessage, content: e.target.value })}
                  />
                  <div className="edit-message-actions">
                    <button onClick={() => handleEditMessage(message.id)}>Save</button>
                    <button onClick={() => setEditMessage(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="message-content">
                  <div className="message-bubble">
                    <p>{message.content}</p>
                    <span className="message-timestamp">{message.createdAt}</span>
                  </div>
                  <div className="message-actions">
                    <button onClick={() => setEditMessage(message)}>Edit</button>
                    <button onClick={() => handleDeleteMessage(message.id)}>Delete</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="message-form">
        <textarea
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message here..."
        />
        <button onClick={handleSendMessage}>Send</button>
      </div>
    </div>
  );
}

export default MessageAdmin;