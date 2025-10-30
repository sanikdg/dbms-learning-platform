import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './StudentProgress.css';

function StudentProgress() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      // TODO: Replace with actual API call
      // const response = await teacherAPI.getStudents();
      
      // Mock data
      setStudents([
        {
          id: 1,
          name: 'John Doe',
          email: 'john@example.com',
          completedModules: 8,
          totalModules: 12,
          avgScore: 85,
          timeSpent: '45 hours',
          lastActive: '2 hours ago',
          progress: 67,
        },
        {
          id: 2,
          name: 'Jane Smith',
          email: 'jane@example.com',
          completedModules: 10,
          totalModules: 12,
          avgScore: 92,
          timeSpent: '52 hours',
          lastActive: '1 day ago',
          progress: 83,
        },
        {
          id: 3,
          name: 'Mike Johnson',
          email: 'mike@example.com',
          completedModules: 5,
          totalModules: 12,
          avgScore: 78,
          timeSpent: '28 hours',
          lastActive: '5 hours ago',
          progress: 42,
        },
        {
          id: 4,
          name: 'Sarah Williams',
          email: 'sarah@example.com',
          completedModules: 12,
          totalModules: 12,
          avgScore: 95,
          timeSpent: '60 hours',
          lastActive: '3 hours ago',
          progress: 100,
        },
      ]);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getProgressColor = (progress) => {
    if (progress >= 80) return '#10b981';
    if (progress >= 50) return '#f59e0b';
    return '#ef4444';
  };

  if (loading) {
    return <div className="loading">Loading student data...</div>;
  }

  return (
    <div className="student-progress">
      <div className="progress-header">
        <h1>👥 Student Progress Tracking</h1>
        <p>Monitor individual and class performance</p>
      </div>

      {/* Search Bar */}
      <div className="search-section">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search students by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Class Overview Stats */}
      <div className="class-stats">
        <div className="class-stat-card">
          <h3>{students.length}</h3>
          <p>Total Students</p>
        </div>
        <div className="class-stat-card">
          <h3>{Math.round(students.reduce((acc, s) => acc + s.progress, 0) / students.length)}%</h3>
          <p>Average Progress</p>
        </div>
        <div className="class-stat-card">
          <h3>{Math.round(students.reduce((acc, s) => acc + s.avgScore, 0) / students.length)}%</h3>
          <p>Average Score</p>
        </div>
        <div className="class-stat-card">
          <h3>{students.filter(s => s.progress === 100).length}</h3>
          <p>Completed All</p>
        </div>
      </div>

      {/* Students List */}
      <div className="students-grid">
        {filteredStudents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <h3>No students found</h3>
            <p>Try adjusting your search criteria</p>
          </div>
        ) : (
          filteredStudents.map(student => (
            <div key={student.id} className="student-card">
              <div className="student-header">
                <div className="student-avatar">
                  {student.name.charAt(0)}
                </div>
                <div className="student-info">
                  <h3>{student.name}</h3>
                  <p>{student.email}</p>
                </div>
              </div>

              {/* Progress Circle */}
              <div className="progress-circle-container">
                <svg className="progress-circle" viewBox="0 0 100 100">
                  <circle
                    className="progress-bg"
                    cx="50"
                    cy="50"
                    r="45"
                  />
                  <circle
                    className="progress-fill"
                    cx="50"
                    cy="50"
                    r="45"
                    stroke={getProgressColor(student.progress)}
                    strokeDasharray={`${student.progress * 2.827} 282.7`}
                  />
                  <text x="50" y="50" className="progress-text">
                    {student.progress}%
                  </text>
                </svg>
                <p className="progress-label">Overall Progress</p>
              </div>

              {/* Stats Grid */}
              <div className="student-stats">
                <div className="student-stat">
                  <span className="stat-label">Modules</span>
                  <span className="stat-value">{student.completedModules}/{student.totalModules}</span>
                </div>
                <div className="student-stat">
                  <span className="stat-label">Avg Score</span>
                  <span className="stat-value">{student.avgScore}%</span>
                </div>
                <div className="student-stat">
                  <span className="stat-label">Time Spent</span>
                  <span className="stat-value">{student.timeSpent}</span>
                </div>
                <div className="student-stat">
                  <span className="stat-label">Last Active</span>
                  <span className="stat-value">{student.lastActive}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="student-actions">
                <Link 
                  to={`/teacher/students/${student.id}/details`}
                  className="btn btn-secondary btn-sm"
                >
                  View Details
                </Link>
                <Link 
                  to={`/teacher/feedback/send?student=${student.id}`}
                  className="btn btn-primary btn-sm"
                >
                  Send Feedback
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Performance Comparison Chart */}
      <div className="comparison-section">
        <h2>Module-wise Performance Comparison</h2>
        <div className="comparison-chart">
          <div className="chart-legend">
            {students.slice(0, 4).map((student, index) => (
              <div key={student.id} className="legend-item">
                <div className="legend-color" style={{ background: `hsl(${index * 90}, 70%, 50%)` }}></div>
                <span>{student.name}</span>
              </div>
            ))}
          </div>
          <div className="chart-bars-horizontal">
            {['SQL Basics', 'JOINs', 'Subqueries', 'Indexing', 'Normalization'].map((module, idx) => (
              <div key={idx} className="chart-row">
                <div className="chart-label">{module}</div>
                <div className="chart-bar-container">
                  {students.slice(0, 4).map((student, sIdx) => (
                    <div
                      key={student.id}
                      className="chart-bar-segment"
                      style={{
                        width: `${Math.random() * 30 + 60}%`,
                        background: `hsl(${sIdx * 90}, 70%, 50%)`,
                      }}
                    >
                      {Math.round(Math.random() * 30 + 60)}%
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentProgress;
