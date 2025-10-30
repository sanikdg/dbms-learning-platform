import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

function TeacherDashboard() {
  const [profile, setProfile] = useState(null);
  const [students, setStudents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({
    department: '',
    specialization: '',
    max_students: 50,
    bio: '',
    is_accepting_students: true
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      console.log('=== TEACHER DASHBOARD DEBUG ===');
      console.log('Fetching teacher data...');

      const [profileRes, studentsRes, analyticsRes] = await Promise.all([
        axios.get(`${API_URL}/teacher/profile`, config),
        axios.get(`${API_URL}/teacher/students`, config),
        axios.get(`${API_URL}/teacher/analytics`, config)
      ]);

      console.log('Profile response:', profileRes.data);
      console.log('Students response:', studentsRes.data);
      console.log('Students array:', studentsRes.data.students);
      console.log('Number of students:', studentsRes.data.students?.length || 0);
      console.log('Analytics response:', analyticsRes.data);

      setProfile(profileRes.data);
      setStudents(studentsRes.data.students || []);
      setAnalytics(analyticsRes.data);
      
      // Set profile form with existing data
      if (profileRes.data.profile) {
        setProfileForm({
          department: profileRes.data.profile.department || '',
          specialization: profileRes.data.profile.specialization || '',
          max_students: profileRes.data.profile.max_students || 50,
          bio: profileRes.data.profile.bio || '',
          is_accepting_students: profileRes.data.profile.is_accepting_students ?? true
        });
      }
    } catch (error) {
      console.error('=== ERROR FETCHING DASHBOARD DATA ===');
      console.error('Error:', error);
      console.error('Response:', error.response?.data);
      console.error('Status:', error.response?.status);
      alert('Error loading dashboard: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/teacher/profile`,
        profileForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Profile updated successfully!');
      setShowProfileModal(false);
      fetchDashboardData();
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading dashboard...</div>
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
                Teacher Dashboard 👨‍🏫
              </h1>
              <p className="text-gray-600">Manage your students and track their progress</p>
            </div>
            <button
              onClick={() => setShowProfileModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-shadow"
            >
              Edit Profile
            </button>
          </div>

          {/* Profile Info */}
          {profile?.profile && (
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <div className="flex items-start gap-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-3xl font-bold">
                  {profile.user.username.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-800">{profile.user.username}</h2>
                  <p className="text-gray-600">{profile.user.email}</p>
                  {profile.profile.specialization && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-indigo-500">🎯</span>
                      <span className="text-gray-700">{profile.profile.specialization}</span>
                    </div>
                  )}
                  {profile.profile.department && (
                    <div className="flex items-center gap-2">
                      <span className="text-purple-500">🏢</span>
                      <span className="text-gray-700">{profile.profile.department}</span>
                    </div>
                  )}
                  {profile.profile.bio && (
                    <p className="mt-3 text-gray-600">{profile.profile.bio}</p>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">Student Capacity</div>
                  <div className="text-2xl font-bold text-indigo-600">
                    {students.length}/{profile.profile.max_students}
                  </div>
                  <div className="mt-2">
                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-sm font-medium ${
                      profile.profile.is_accepting_students
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {profile.profile.is_accepting_students ? '✅ Accepting Students' : '🚫 Not Accepting'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Analytics Stats */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-indigo-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-600 uppercase">Total Students</h3>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl">
                  👥
                </div>
              </div>
              <div className="text-3xl font-bold text-indigo-600">{analytics.total_students}</div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-600 uppercase">Progress Entries</h3>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-xl">
                  📊
                </div>
              </div>
              <div className="text-3xl font-bold text-emerald-600">{analytics.total_progress_entries}</div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-600 uppercase">Queries Submitted</h3>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-xl">
                  💻
                </div>
              </div>
              <div className="text-3xl font-bold text-blue-600">{analytics.total_queries_submitted}</div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-600 uppercase">Average Score</h3>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white text-xl">
                  ⭐
                </div>
              </div>
              <div className="text-3xl font-bold text-orange-600">{analytics.average_score}%</div>
            </div>
          </div>
        )}

        {/* My Students */}
        <div className="bg-white rounded-2xl p-6 shadow-lg mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">My Students ({students.length})</h2>
            <Link
              to="/teacher/students"
              className="text-indigo-600 hover:text-indigo-700 font-medium"
            >
              View All →
            </Link>
          </div>

          {students.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">👥</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">No students yet</h3>
              <p className="text-gray-600">Students will appear here once admin approves their requests</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {students.slice(0, 6).map((item) => (
                <Link
                  key={item.link_id}
                  to={`/teacher/student/${item.student.id}`}
                  className="border border-gray-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold">
                      {item.student.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-gray-800">{item.student.username}</div>
                      <div className="text-sm text-gray-500">{item.student.email}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <div className="text-gray-500">Progress</div>
                      <div className="font-semibold text-gray-800">{item.progress_count} items</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Queries</div>
                      <div className="font-semibold text-gray-800">{item.query_count}</div>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-gray-400">
                    Linked: {new Date(item.linked_at).toLocaleDateString()}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/teacher/students"
            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-2xl">
                👥
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-800">All Students</h3>
                <p className="text-sm text-gray-500">View detailed progress</p>
              </div>
            </div>
          </Link>

          <Link
            to="/teacher/modules"
            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-2xl">
                📚
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-800">My Modules</h3>
                <p className="text-sm text-gray-500">Create & manage content</p>
              </div>
            </div>
          </Link>

          <Link
            to="/sql-editor"
            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-2xl">
                💻
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-800">SQL Editor</h3>
                <p className="text-sm text-gray-500">Test queries</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Profile Edit Modal */}
        {showProfileModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Edit Teacher Profile</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Department
                  </label>
                  <input
                    type="text"
                    value={profileForm.department}
                    onChange={(e) => setProfileForm({...profileForm, department: e.target.value})}
                    placeholder="e.g., Computer Science"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Specialization
                  </label>
                  <input
                    type="text"
                    value={profileForm.specialization}
                    onChange={(e) => setProfileForm({...profileForm, specialization: e.target.value})}
                    placeholder="e.g., Database Management, SQL Expert"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Maximum Students
                  </label>
                  <input
                    type="number"
                    value={profileForm.max_students}
                    onChange={(e) => setProfileForm({...profileForm, max_students: parseInt(e.target.value)})}
                    min="1"
                    max="200"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Bio
                  </label>
                  <textarea
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({...profileForm, bio: e.target.value})}
                    placeholder="Tell students about your teaching experience and expertise..."
                    rows="4"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none resize-none"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="accepting"
                    checked={profileForm.is_accepting_students}
                    onChange={(e) => setProfileForm({...profileForm, is_accepting_students: e.target.checked})}
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-200"
                  />
                  <label htmlFor="accepting" className="text-sm font-medium text-gray-700">
                    Currently accepting new students
                  </label>
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateProfile}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TeacherDashboard;
