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
        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      )}
    </header>
  );
}

export default Header;