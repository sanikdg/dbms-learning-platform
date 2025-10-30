import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

export default function TeacherStudentList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name'); // name, progress, queries, date

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/teacher/students`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data.students || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnlinkStudent = async (studentId, studentName) => {
    if (!window.confirm(`Are you sure you want to unlink ${studentName}? This action cannot be undone.`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/teacher/students/${studentId}/unlink`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Student unlinked successfully');
      fetchStudents();
    } catch (error) {
      console.error('Error unlinking student:', error);
      alert('Failed to unlink student');
    }
  };

  const filteredStudents = students.filter(s =>
    s.student.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedStudents = [...filteredStudents].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.student.username.localeCompare(b.student.username);
      case 'progress':
        return b.progress_count - a.progress_count;
      case 'queries':
        return b.query_count - a.query_count;
      case 'date':
        return new Date(b.linked_at) - new Date(a.linked_at);
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading students...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                My Students 👥
              </h1>
              <p className="text-gray-600">View and manage all your linked students</p>
            </div>
            <Link
              to="/teacher/dashboard"
              className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              ← Back to Dashboard
            </Link>
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                />
              </div>
              <div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full md:w-48 px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                >
                  <option value="name">Sort by Name</option>
                  <option value="progress">Sort by Progress</option>
                  <option value="queries">Sort by Queries</option>
                  <option value="date">Sort by Link Date</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-indigo-100">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Total Students</div>
                <div className="text-3xl font-bold text-indigo-600">{students.length}</div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl">
                👥
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Total Progress</div>
                <div className="text-3xl font-bold text-emerald-600">
                  {students.reduce((sum, s) => sum + s.progress_count, 0)}
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-xl">
                📊
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Total Queries</div>
                <div className="text-3xl font-bold text-blue-600">
                  {students.reduce((sum, s) => sum + s.query_count, 0)}
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-xl">
                💻
              </div>
            </div>
          </div>
        </div>

        {/* Students List */}
        {sortedStudents.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 shadow-lg text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              {searchTerm ? 'No students found' : 'No students yet'}
            </h3>
            <p className="text-gray-600">
              {searchTerm ? 'Try adjusting your search terms' : 'Students will appear here once admin approves their requests'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedStudents.map((item) => (
              <div
                key={item.link_id}
                className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:border-indigo-300 transition-all"
              >
                <div className="flex items-start gap-6">
                  {/* Avatar */}
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                    {item.student.username.charAt(0).toUpperCase()}
                  </div>

                  {/* Student Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-gray-800">{item.student.username}</h3>
                        <p className="text-gray-600">{item.student.email}</p>
                      </div>
                      <div className="flex gap-2">
                        <Link
                          to={`/teacher/student/${item.student.id}`}
                          className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors text-sm font-medium"
                        >
                          View Details
                        </Link>
                        <button
                          onClick={() => handleUnlinkStudent(item.student.id, item.student.username)}
                          className="px-4 py-2 border border-rose-300 text-rose-600 rounded-lg hover:bg-rose-50 transition-colors text-sm font-medium"
                        >
                          Unlink
                        </button>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-500 mb-1">Progress Items</div>
                        <div className="text-lg font-bold text-gray-800">{item.progress_count}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-500 mb-1">Queries Run</div>
                        <div className="text-lg font-bold text-gray-800">{item.query_count}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-500 mb-1">Total Points</div>
                        <div className="text-lg font-bold text-gray-800">{item.student.total_points || 0}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-500 mb-1">Level</div>
                        <div className="text-lg font-bold text-gray-800">{item.student.level || 1}</div>
                      </div>
                    </div>

                    {/* Notes */}
                    {item.notes && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                        <div className="text-xs font-semibold text-blue-700 mb-1">Your Notes:</div>
                        <p className="text-sm text-blue-800">{item.notes}</p>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div>Linked: {new Date(item.linked_at).toLocaleDateString()}</div>
                      <div>Student ID: {item.student.id}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
