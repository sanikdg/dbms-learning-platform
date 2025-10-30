import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

export default function TeacherStudentDetail() {
  const { studentId } = useParams();
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [activeTab, setActiveTab] = useState('overview'); // overview, progress, queries

  useEffect(() => {
    fetchStudentDetails();
  }, [studentId]);

  const fetchStudentDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/teacher/students/${studentId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStudentData(response.data);
      setNotes(response.data.link.notes || '');
    } catch (error) {
      console.error('Error fetching student details:', error);
      alert('Failed to load student details');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/teacher/students/${studentId}/notes`,
        { notes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Notes saved successfully!');
      fetchStudentDetails();
    } catch (error) {
      console.error('Error saving notes:', error);
      alert('Failed to save notes');
    } finally {
      setSavingNotes(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading student details...</div>
      </div>
    );
  }

  if (!studentData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Student not found</h2>
          <Link to="/teacher/students" className="text-indigo-600 hover:text-indigo-700">
            ← Back to Students
          </Link>
        </div>
      </div>
    );
  }

  const { student, link, progress, recent_queries } = studentData;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/teacher/students"
            className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium mb-4"
          >
            ← Back to Students
          </Link>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-3xl font-bold">
                {student.username.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-800 mb-1">{student.username}</h1>
                <p className="text-gray-600 mb-3">{student.email}</p>
                <div className="flex flex-wrap gap-3">
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium">
                    Level {student.level}
                  </span>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium">
                    {student.total_points} Points
                  </span>
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-lg text-sm font-medium">
                    {student.rank || 'Beginner'}
                  </span>
                  {student.current_streak > 0 && (
                    <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-lg text-sm font-medium">
                      🔥 {student.current_streak} Day Streak
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Linked Since</div>
                <div className="text-lg font-bold text-gray-800">
                  {new Date(link.linked_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-indigo-100">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-600 uppercase">Progress Items</h3>
              <div className="text-2xl">📊</div>
            </div>
            <div className="text-3xl font-bold text-indigo-600">{progress.length}</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-600 uppercase">Queries Run</h3>
              <div className="text-2xl">💻</div>
            </div>
            <div className="text-3xl font-bold text-emerald-600">{recent_queries.length}</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-600 uppercase">Avg Score</h3>
              <div className="text-2xl">⭐</div>
            </div>
            <div className="text-3xl font-bold text-blue-600">
              {progress.length > 0
                ? Math.round(progress.reduce((sum, p) => sum + (p.score || 0), 0) / progress.length)
                : 0}%
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-600 uppercase">Completion</h3>
              <div className="text-2xl">✅</div>
            </div>
            <div className="text-3xl font-bold text-orange-600">
              {progress.filter(p => p.completed).length}/{progress.length}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex gap-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'overview'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('progress')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'progress'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Progress ({progress.length})
            </button>
            <button
              onClick={() => setActiveTab('queries')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'queries'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Recent Queries ({recent_queries.length})
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Teacher Notes */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Your Notes</h2>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this student's progress, strengths, areas for improvement..."
                rows="6"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none resize-none"
              />
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {savingNotes ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>

            {/* Recent Activity Summary */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Activity Summary</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Last Activity</span>
                  <span className="font-semibold text-gray-800">
                    {student.last_activity_date
                      ? new Date(student.last_activity_date).toLocaleDateString()
                      : 'No activity yet'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Longest Streak</span>
                  <span className="font-semibold text-gray-800">{student.longest_streak || 0} days</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Account Created</span>
                  <span className="font-semibold text-gray-800">
                    {new Date(student.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Learning Progress</h2>
            {progress.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📚</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No progress yet</h3>
                <p className="text-gray-600">Student hasn't started any modules</p>
              </div>
            ) : (
              <div className="space-y-3">
                {progress.map((item, index) => (
                  <div key={index} className="border border-gray-200 rounded-xl p-4 hover:border-indigo-300 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className={`text-2xl ${item.completed ? '✅' : '⏳'}`}>
                            {item.completed ? '✅' : '⏳'}
                          </span>
                          <div>
                            <div className="font-bold text-gray-800">
                              {item.lesson_title || item.exercise_title || 'Unknown Item'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {item.module_title || 'Module'}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-gray-600">
                            Score: <span className="font-semibold">{item.score || 0}%</span>
                          </span>
                          <span className="text-gray-600">
                            Attempts: <span className="font-semibold">{item.attempts || 0}</span>
                          </span>
                          <span className="text-gray-600">
                            {new Date(item.last_attempted).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-lg text-sm font-medium ${
                        item.completed
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-orange-100 text-orange-700'
                      }`}>
                        {item.completed ? 'Completed' : 'In Progress'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'queries' && (
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Recent SQL Queries</h2>
            {recent_queries.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">💻</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No queries yet</h3>
                <p className="text-gray-600">Student hasn't run any SQL queries</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recent_queries.map((query, index) => (
                  <div key={index} className="border border-gray-200 rounded-xl p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            query.success
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}>
                            {query.success ? '✅ Success' : '❌ Error'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(query.created_at).toLocaleString()}
                          </span>
                        </div>
                        <pre className="bg-gray-900 text-gray-100 p-3 rounded-lg overflow-x-auto text-sm">
                          {query.query}
                        </pre>
                      </div>
                    </div>
                    {query.error_message && (
                      <div className="mt-2 p-3 bg-rose-50 border border-rose-200 rounded-lg">
                        <div className="text-xs font-semibold text-rose-700 mb-1">Error:</div>
                        <div className="text-sm text-rose-600">{query.error_message}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
