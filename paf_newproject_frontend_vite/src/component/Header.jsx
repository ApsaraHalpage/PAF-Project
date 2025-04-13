import { useState } from 'react'; // Add useState import
import { useNavigate } from 'react-router-dom';
import '../style/Header.css';
import logo from '../assets/logo.png'; // Import logo image

function Header({ toggleSidebar, isSidebarOpen }) {
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem('user') !== null;
  const [isLoggingOut, setIsLoggingOut] = useState(false); // State to trigger exit animation

  const handleLogout = () => {
    setIsLoggingOut(true); // Trigger the exit animation
    // Delay navigation to allow the animation to complete
    setTimeout(() => {
      localStorage.removeItem('user');
      navigate('/login');
    }, 500); // Match this duration with the CSS animation duration (0.5s)
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <button className="menu-toggle" onClick={toggleSidebar} aria-label="Toggle Sidebar">
          {isSidebarOpen ? '✕' : '☰'}
        </button>
        <img src={logo} alt="Online Learning Platform Logo" className="header-logo" />
        <h1>Online Learning Platform</h1>
      </div>
      {isLoggedIn && (
        <div className={`header-right ${isLoggingOut ? 'logging-out' : ''}`}>
          <button className="message-button" onClick={() => navigate('/message-admin')}>
            <span className="message-icon">✉️</span>
          </button>
          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </header>
  );
}

export default Header;