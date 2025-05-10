import { NavLink } from 'react-router-dom';
import { FaReadme, FaSignInAlt, FaUserPlus, FaUsers, FaWallet, FaHome } from 'react-icons/fa';
import '../style/Sidebar.css';
import { FaBarsProgress, FaPuzzlePiece, FaUpload } from 'react-icons/fa6';
import FeedbackManagement from './FeedbackManagement';

function Sidebar({ isSidebarOpen, setIsSidebarOpen }) {
  return (
    <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <h2>Menu</h2>
      </div>
      <nav className="sidebar-nav">
        <NavLink
          to="/"
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setIsSidebarOpen(false)}
        >
          <FaHome className="nav-icon" aria-hidden="true" /> 
          <span>Home</span>
        </NavLink>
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
          <FaReadme className="nav-icon" aria-hidden="true" /> 
          <span>Post</span>
        </NavLink>
        <NavLink
          to="/course-management"
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setIsSidebarOpen(false)}
        >
          <FaPuzzlePiece className="nav-icon" aria-hidden="true" /> 
          <span>Upload Courses</span>
        </NavLink>
        <NavLink
          to="/courses-wall"
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setIsSidebarOpen(false)}
        >
          <FaWallet className="nav-icon" aria-hidden="true" /> 
          <span>Courses</span>
        </NavLink>
        <NavLink
          to="/progress-tracking"
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setIsSidebarOpen(false)}
        >
          <FaBarsProgress className="nav-icon" aria-hidden="true" /> 
          <span>Track Progress</span>
        </NavLink>
        <NavLink
          to="/feedback-management"
          className={({ isActive }) => (isActive ? 'active' : '')}
          onClick={() => setIsSidebarOpen(false)}
        >
          <FaBarsProgress className="nav-icon" aria-hidden="true" /> 
          <span>Feedback Management</span>
        </NavLink>
      </nav>
    </div>
  );
}

export default Sidebar;