import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './ModuleManagement.css';

function ModuleManagement() {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, public, private

  useEffect(() => {
    fetchModules();
  }, []);

  const fetchModules = async () => {
    try {
      // TODO: Replace with actual API call
      // const response = await teacherAPI.getMyModules();
      
      // Mock data
      setModules([
        {
          id: 1,
          title: 'SQL Fundamentals',
          description: 'Learn the basics of SQL queries',
          lessons: 12,
          students: 45,
          visibility: 'public',
          difficulty: 'beginner',
          created: '2024-01-15',
        },
        {
          id: 2,
          title: 'Advanced JOIN Operations',
          description: 'Master complex JOIN techniques',
          lessons: 8,
          students: 23,
          visibility: 'public',
          difficulty: 'advanced',
          created: '2024-02-01',
        },
        {
          id: 3,
          title: 'Database Normalization',
          description: 'Understanding normal forms',
          lessons: 6,
          students: 12,
          visibility: 'private',
          difficulty: 'intermediate',
          created: '2024-02-15',
        },
      ]);
    } catch (error) {
      console.error('Error fetching modules:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (moduleId) => {
    if (window.confirm('Are you sure you want to delete this module? This action cannot be undone.')) {
      try {
        // TODO: API call to delete module
        // await teacherAPI.deleteModule(moduleId);
        setModules(modules.filter(m => m.id !== moduleId));
        alert('Module deleted successfully');
      } catch (error) {
        console.error('Error deleting module:', error);
        alert('Failed to delete module');
      }
    }
  };

  const toggleVisibility = async (moduleId) => {
    try {
      // TODO: API call to toggle visibility
      setModules(modules.map(m => 
        m.id === moduleId 
          ? { ...m, visibility: m.visibility === 'public' ? 'private' : 'public' }
          : m
      ));
    } catch (error) {
      console.error('Error updating visibility:', error);
    }
  };

  const filteredModules = modules.filter(m => {
    if (filter === 'all') return true;
    return m.visibility === filter;
  });

  if (loading) {
    return <div className="loading">Loading modules...</div>;
  }

  return (
    <div className="module-management">
      <div className="management-header">
        <div>
          <h1>📚 Module Management</h1>
          <p>Create, edit, and manage your learning modules</p>
        </div>
        <Link to="/teacher/modules/create" className="btn btn-primary">
          ➕ Create New Module
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button 
          className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Modules ({modules.length})
        </button>
        <button 
          className={`filter-tab ${filter === 'public' ? 'active' : ''}`}
          onClick={() => setFilter('public')}
        >
          Public ({modules.filter(m => m.visibility === 'public').length})
        </button>
        <button 
          className={`filter-tab ${filter === 'private' ? 'active' : ''}`}
          onClick={() => setFilter('private')}
        >
          Private ({modules.filter(m => m.visibility === 'private').length})
        </button>
      </div>

      {/* Modules List */}
      <div className="modules-list">
        {filteredModules.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>No modules found</h3>
            <p>Create your first module to get started</p>
            <Link to="/teacher/modules/create" className="btn btn-primary">
              Create Module
            </Link>
          </div>
        ) : (
          filteredModules.map(module => (
            <div key={module.id} className="module-card">
              <div className="module-header">
                <div className="module-title-section">
                  <h3>{module.title}</h3>
                  <div className="module-badges">
                    <span className={`badge badge-${module.difficulty}`}>
                      {module.difficulty}
                    </span>
                    <span className={`badge badge-${module.visibility}`}>
                      {module.visibility === 'public' ? '🌐 Public' : '🔒 Private'}
                    </span>
                  </div>
                </div>
                <div className="module-actions">
                  <Link 
                    to={`/teacher/modules/${module.id}/edit`} 
                    className="action-btn edit"
                    title="Edit Module"
                  >
                    ✏️
                  </Link>
                  <button 
                    onClick={() => toggleVisibility(module.id)}
                    className="action-btn visibility"
                    title="Toggle Visibility"
                  >
                    {module.visibility === 'public' ? '🔒' : '🌐'}
                  </button>
                  <button 
                    onClick={() => handleDelete(module.id)}
                    className="action-btn delete"
                    title="Delete Module"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <p className="module-description">{module.description}</p>

              <div className="module-stats">
                <div className="stat">
                  <span className="stat-icon">📖</span>
                  <span className="stat-value">{module.lessons} Lessons</span>
                </div>
                <div className="stat">
                  <span className="stat-icon">👥</span>
                  <span className="stat-value">{module.students} Students</span>
                </div>
                <div className="stat">
                  <span className="stat-icon">📅</span>
                  <span className="stat-value">Created {new Date(module.created).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="module-footer">
                <Link 
                  to={`/teacher/modules/${module.id}/lessons`}
                  className="btn btn-secondary btn-sm"
                >
                  Manage Lessons
                </Link>
                <Link 
                  to={`/teacher/modules/${module.id}/students`}
                  className="btn btn-secondary btn-sm"
                >
                  View Students
                </Link>
                <Link 
                  to={`/teacher/modules/${module.id}/analytics`}
                  className="btn btn-secondary btn-sm"
                >
                  Analytics
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ModuleManagement;
