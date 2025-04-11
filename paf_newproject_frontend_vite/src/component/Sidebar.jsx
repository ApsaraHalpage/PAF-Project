import { NavLink } from 'react-router-dom';
import { FaSignInAlt, FaUserPlus, FaUsers } from 'react-icons/fa';
import '../style/Sidebar.css';
import { FaUpload } from 'react-icons/fa6';

function Sidebar({ isSidebarOpen, setIsSidebarOpen }) {
  return (
    <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <h2>Menu</h2>
      </div>
      <nav className="sidebar-nav">
        <NavLink
          to="/login"
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setIsSidebarOpen(false)}
        >
          <FaSignInAlt className="nav-icon" aria-hidden="true" /> 
          <span>Login</span>
        </NavLink>
        <NavLink
          to="/register"
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setIsSidebarOpen(false)}
        >
          <FaUserPlus className="nav-icon" aria-hidden="true" /> 
          <span>Register</span>
        </NavLink>
        <NavLink
          to="/users"
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setIsSidebarOpen(false)}
        >
          <FaUsers className="nav-icon" aria-hidden="true" /> 
          <span>Users</span>
        </NavLink>
        <NavLink
          to="/create-post"
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setIsSidebarOpen(false)}
        >
          <FaUpload className="nav-icon" aria-hidden="true" /> 
          <span>Create Post</span>
        </NavLink>
        <NavLink
          to="/posts"
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setIsSidebarOpen(false)}
        >
          <FaUpload className="nav-icon" aria-hidden="true" /> 
          <span>Post</span>
        </NavLink>
      </nav>
    </div>
  );
}

export default Sidebar;