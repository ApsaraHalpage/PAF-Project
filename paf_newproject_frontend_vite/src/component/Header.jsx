import { useNavigate } from 'react-router-dom';
import '../style/Header.css';

function Header({ toggleSidebar, isSidebarOpen }) {
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem('user') !== null;

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <button className="menu-toggle" onClick={toggleSidebar} aria-label="Toggle Sidebar">
          {isSidebarOpen ? '✕' : '☰'}
        </button>
        <img src="/logo.png" alt="Online Learning Platform Logo" className="header-logo" />
        <h1>Online Learning Platform</h1>
      </div>
      {isLoggedIn && (
        <div className="header-right">
          <button className="message-button" onClick={() => navigate('/message-admin')}>
            <span className="message-icon">✉️</span> Message Admin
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