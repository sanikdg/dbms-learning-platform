import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🎓</span>
          <span className="brand-text">DBMS Learning</span>
        </Link>

        <div className="navbar-menu">
          {user ? (
            <>
              {user.role === 'teacher' ? (
                <>
                  <Link to="/teacher/dashboard" className="nav-link">🧑‍🏫 Dashboard</Link>
                  <Link to="/teacher/modules" className="nav-link">📚 My Modules</Link>
                  <Link to="/teacher/students" className="nav-link">👥 Students</Link>
                  <Link to="/sql-editor" className="nav-link">SQL Editor</Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard" className="nav-link">Dashboard</Link>
                  <Link to="/sql-editor" className="nav-link">SQL Editor</Link>
                  <Link to="/learning" className="nav-link">Learning</Link>
                  <Link to="/query-tree" className="nav-link">🌲 Query Tree</Link>
                  <Link to="/join-visualizer" className="nav-link">🔗 JOIN Viz</Link>
                  <Link to="/games" className="nav-link">🎮 Games</Link>
                  <Link to="/schema-builder" className="nav-link">🏗️ Schema Builder</Link>
                  <Link to="/projects" className="nav-link">Projects</Link>
                </>
              )}
              <div className="nav-user">
                <span className="user-name">{user.username}</span>
                <span className="user-role">{user.role === 'teacher' ? '🧑‍🏫' : '🎓'}</span>
                <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
