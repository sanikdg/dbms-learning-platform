import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { learningAPI } from '../services/api';
import './Learning.css';

function Learning() {
  const [modules, setModules] = useState([]);
  const [filteredModules, setFilteredModules] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedPath, setSelectedPath] = useState('all');
  const [userProgress, setUserProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showInteractiveDemo, setShowInteractiveDemo] = useState(false);

  useEffect(() => {
    fetchModules();
    fetchUserProgress();
  }, []);

  useEffect(() => {
    filterModules();
  }, [selectedLevel, modules]);

  const fetchModules = async () => {
    try {
      const response = await learningAPI.getModules();
      setModules(response.data.modules);
      setFilteredModules(response.data.modules);
    } catch (error) {
      console.error('Error fetching modules:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProgress = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const response = await learningAPI.getProgress();
        setUserProgress(response.data);
      }
    } catch (error) {
      console.error('Error fetching progress:', error);
    }
  };

  const filterModules = () => {
    let filtered = modules;
    
    if (selectedLevel !== 'all') {
      filtered = filtered.filter(m => m.level === selectedLevel);
    }
    
    if (selectedPath !== 'all') {
      filtered = filtered.filter(m => m.learning_path === selectedPath);
    }
    
    setFilteredModules(filtered);
  };

  const getLevelBadgeClass = (level) => {
    switch (level) {
      case 'beginner':
        return 'badge-beginner';
      case 'intermediate':
        return 'badge-intermediate';
      case 'advanced':
        return 'badge-advanced';
      default:
        return '';
    }
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="page-container">
      <div className="learning-hero">
        <div className="hero-content">
          <h1 className="hero-title">🚀 Interactive SQL Learning</h1>
          <p className="hero-subtitle">Master database management with hands-on practice and visual learning</p>
          
          {userProgress && (
            <div className="progress-overview">
              <div className="progress-card">
                <div className="progress-circle">
                  <svg viewBox="0 0 36 36" className="circular-chart">
                    <path className="circle-bg"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path className="circle"
                      strokeDasharray={`${userProgress.overall_progress}, 100`}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <text x="18" y="20.35" className="percentage">{Math.round(userProgress.overall_progress)}%</text>
                  </svg>
                </div>
                <div className="progress-stats">
                  <h3>Your Progress</h3>
                  <p>{userProgress.completed_exercises}/{userProgress.total_exercises} exercises completed</p>
                  <p>🏆 {userProgress.total_score} points earned</p>
                </div>
              </div>
            </div>
          )}
          
          <div className="hero-actions">
            <button 
              className="btn btn-primary btn-large"
              onClick={() => setShowInteractiveDemo(true)}
            >
              🎮 Try Interactive Demo
            </button>
            <Link to="/learning/playground" className="btn btn-secondary btn-large">
              💻 SQL Playground
            </Link>
            <Link to="/learning/query-builder" className="btn btn-secondary btn-large">
              🖱️ Visual Query Builder
            </Link>
          </div>
          
          <div className="quick-access-tools">
            <h3>🛠️ Learning Tools</h3>
            <div className="tools-grid">
              <Link to="/learning/resources" className="tool-card">
                <div className="tool-icon">📘</div>
                <h4>External Resources</h4>
                <p>Curated tutorials from top platforms</p>
              </Link>
              <Link to="/learning/index-visualizer" className="tool-card">
                <div className="tool-icon">⚡</div>
                <h4>Index Visualizer</h4>
                <p>See performance impact of indexes</p>
              </Link>
              <Link to="/learning/query-builder" className="tool-card">
                <div className="tool-icon">🧠</div>
                <h4>Advanced Visualizer</h4>
                <p>Analyze complex queries & CTEs</p>
              </Link>
              <Link to="/learning/schema-viz" className="tool-card">
                <div className="tool-icon">🗂️</div>
                <h4>Schema Visualizer</h4>
                <p>Interactive database diagrams</p>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="learning-navigation">
        <div className="nav-section">
          <h3>📚 Learning Paths</h3>
          <div className="path-filters">
            <button
              className={`path-btn ${selectedPath === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedPath('all')}
            >
              🌟 All Paths
            </button>
            <button
              className={`path-btn ${selectedPath === 'fundamentals' ? 'active' : ''}`}
              onClick={() => setSelectedPath('fundamentals')}
            >
              🔰 Fundamentals
            </button>
            <button
              className={`path-btn ${selectedPath === 'advanced' ? 'active' : ''}`}
              onClick={() => setSelectedPath('advanced')}
            >
              🚀 Advanced
            </button>
            <button
              className={`path-btn ${selectedPath === 'specialization' ? 'active' : ''}`}
              onClick={() => setSelectedPath('specialization')}
            >
              🎯 Specialization
            </button>
          </div>
        </div>
        
        <div className="nav-section">
          <h3>🎚️ Difficulty Level</h3>
          <div className="level-filters">
            <button
              className={`filter-btn ${selectedLevel === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedLevel('all')}
            >
              All Levels
            </button>
            <button
              className={`filter-btn ${selectedLevel === 'beginner' ? 'active' : ''}`}
              onClick={() => setSelectedLevel('beginner')}
            >
              🌱 Beginner
            </button>
            <button
              className={`filter-btn ${selectedLevel === 'intermediate' ? 'active' : ''}`}
              onClick={() => setSelectedLevel('intermediate')}
            >
              📈 Intermediate
            </button>
            <button
              className={`filter-btn ${selectedLevel === 'advanced' ? 'active' : ''}`}
              onClick={() => setSelectedLevel('advanced')}
            >
              🏆 Advanced
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Features Section */}
      <div className="interactive-features">
        <h2>🎯 Interactive Learning Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎮</div>
            <h3>Visual Query Builder</h3>
            <p>Build SQL queries with drag-and-drop interface</p>
            <Link to="/learning/query-builder" className="feature-link">Try Now →</Link>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Schema Visualizer</h3>
            <p>Explore database relationships interactively</p>
            <Link to="/learning/schema-viz" className="feature-link">Explore →</Link>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Live Code Editor</h3>
            <p>Write and execute SQL with instant feedback</p>
            <Link to="/learning/playground" className="feature-link">Code →</Link>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🏆</div>
            <h3>Skill Challenges</h3>
            <p>Test your knowledge with interactive quizzes</p>
            <Link to="/games" className="feature-link">Challenge →</Link>
          </div>
        </div>
      </div>

      {filteredModules.length > 0 ? (
        <div className="modules-section">
          <h2>📚 Learning Modules</h2>
          <div className="modules-grid">
            {filteredModules.map((module) => {
              const moduleProgress = userProgress?.module_progress?.find(p => p.module_id === module.id);
              return (
                <div key={module.id} className="module-card enhanced">
                  <div className="module-header">
                    <span className={`badge ${getLevelBadgeClass(module.level)}`}>
                      {module.level}
                    </span>
                    {moduleProgress && (
                      <div className="module-progress">
                        <div 
                          className="progress-bar"
                          style={{ width: `${moduleProgress.progress_percentage}%` }}
                        ></div>
                        <span className="progress-text">
                          {Math.round(moduleProgress.progress_percentage)}%
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="module-content">
                    <h3>{module.title}</h3>
                    <p>{module.description}</p>
                    
                    <div className="module-stats">
                      <span className="stat">
                        📚 {module.lessons_count} lessons
                      </span>
                      <span className="stat">
                        ⏱️ {module.estimated_time || 45} min
                      </span>
                      <span className="stat">
                        🎯 {module.exercises_count || 5} exercises
                      </span>
                    </div>
                  </div>
                  
                  <div className="module-actions">
                    <Link
                      to={`/learning/module/${module.id}`}
                      className="btn btn-primary"
                    >
                      {moduleProgress?.progress_percentage > 0 ? 'Continue' : 'Start Learning'}
                    </Link>
                    <Link
                      to={`/learning/module/${module.id}/preview`}
                      className="btn btn-secondary"
                    >
                      Preview
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">📚</div>
          <h3>No modules found</h3>
          <p>Try selecting a different level or learning path</p>
        </div>
      )}
      
      {/* Interactive Demo Modal */}
      {showInteractiveDemo && (
        <div className="modal-overlay" onClick={() => setShowInteractiveDemo(false)}>
          <div className="demo-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🎮 Interactive SQL Demo</h2>
              <button 
                className="close-btn"
                onClick={() => setShowInteractiveDemo(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-content">
              <div className="demo-section">
                <h3>Try this query:</h3>
                <div className="code-demo">
                  <code>SELECT name, age FROM students WHERE age &gt; 20;</code>
                </div>
                <div className="demo-result">
                  <h4>Results:</h4>
                  <table>
                    <thead>
                      <tr><th>Name</th><th>Age</th></tr>
                    </thead>
                    <tbody>
                      <tr><td>Alice Johnson</td><td>22</td></tr>
                      <tr><td>Bob Smith</td><td>21</td></tr>
                      <tr><td>Carol Davis</td><td>23</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="demo-actions">
                <Link 
                  to="/learning/playground" 
                  className="btn btn-primary"
                  onClick={() => setShowInteractiveDemo(false)}
                >
                  Try in Playground
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Learning;
