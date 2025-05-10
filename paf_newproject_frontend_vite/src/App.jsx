import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './user/Login';
import Register from './user/Register';
import UserTable from './user/UserTable';
import UserEdit from './user/UserEdit';
import Header from './component/Header';
import Sidebar from './component/Sidebar';
import Footer from './component/Footer';
import CreatePost from './post/CreatePost';
import PostList from './post/PostList.jsx';
import MessageAdmin from './component/MessageAdmin.jsx';
import CourseManagement from './component/CourseManagement.jsx';
import CoursesWall from './component/CoursesWall.jsx';
import ProgressTracking from './component/ProgressTracking.jsx';
import Home from './component/Home.jsx'; // Import the new Home component
import './style/App.css';
import FeedbackManagement from './component/FeedbackManagement.jsx';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <Router>
      <div className="app">
        <Header toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />
        <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
        <main className={`app-main ${isSidebarOpen ? 'sidebar-open' : ''}`}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/users"
              element={
                localStorage.getItem('user') ? <UserTable /> : <Navigate to="/login" />
              }
            />
            <Route
              path="/edit/:id"
              element={
                localStorage.getItem('user') ? <UserEdit /> : <Navigate to="/login" />
              }
            />
            <Route
              path="/"
              element={<Home />} // Update the root route to point to the Home component
            />
            <Route path="/create-post" element={<CreatePost />} />
            <Route path="/posts" element={<PostList />} />
            <Route path="/message-admin" element={<MessageAdmin />} />
            <Route path="/course-management" element={<CourseManagement />} />
            <Route path="/courses-wall" element={<CoursesWall />} />
            <Route path="/progress-tracking" element={<ProgressTracking />} />
            <Route path="/feedback-management" element={<FeedbackManagement />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;