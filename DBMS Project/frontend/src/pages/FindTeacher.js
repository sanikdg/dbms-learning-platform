import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

export default function FindTeacher() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [requestMessage, setRequestMessage] = useState('');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/student/teachers`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeachers(response.data.teachers || []);
    } catch (error) {
      console.error('Error fetching teachers:', error);
      alert('Failed to load teachers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestTeacher = (teacher) => {
    setSelectedTeacher(teacher);
    setRequestMessage('');
    setShowModal(true);
  };

  const submitRequest = async () => {
    if (!requestMessage.trim()) {
      alert('Please enter a message explaining why you want this teacher');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/student/teachers/${selectedTeacher.teacher.id}/request`,
        { message: requestMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('Request sent successfully! Waiting for admin approval.');
      setShowModal(false);
      setSelectedTeacher(null);
      setRequestMessage('');
      fetchTeachers(); // Refresh to update status
    } catch (error) {
      console.error('Error sending request:', error);
      alert(error.response?.data?.error || 'Failed to send request. Please try again.');
    }
  };

  const filteredTeachers = teachers.filter(t => 
    t.teacher.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (t.profile?.specialization || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (t.profile?.department || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading teachers...</div>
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
                Find a Teacher 👨‍🏫
              </h1>
              <p className="text-gray-600">Browse available teachers and request to join their class</p>
            </div>
            <Link 
              to="/my-teachers"
              className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-shadow"
            >
              My Teachers
            </Link>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search by name, specialization, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-6 py-4 rounded-2xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-lg"
            />
            <span className="absolute right-6 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl">
              🔍
            </span>
          </div>
        </div>

        {/* Teachers Grid */}
        {filteredTeachers.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No teachers found</h3>
            <p className="text-gray-600">Try adjusting your search terms</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeachers.map((item) => (
              <div
                key={item.teacher.id}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border border-gray-100"
              >
                {/* Teacher Avatar */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                    {item.teacher.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800">{item.teacher.username}</h3>
                    <p className="text-sm text-gray-500">{item.teacher.email}</p>
                  </div>
                </div>

                {/* Teacher Info */}
                {item.profile && (
                  <div className="space-y-2 mb-4">
                    {item.profile.specialization && (
                      <div className="flex items-center gap-2">
                        <span className="text-indigo-500">🎯</span>
                        <span className="text-sm text-gray-700">{item.profile.specialization}</span>
                      </div>
                    )}
                    {item.profile.department && (
                      <div className="flex items-center gap-2">
                        <span className="text-purple-500">🏢</span>
                        <span className="text-sm text-gray-700">{item.profile.department}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-500">👥</span>
                      <span className="text-sm text-gray-700">
                        {item.current_students}/{item.profile.max_students} students
                      </span>
                    </div>
                  </div>
                )}

                {/* Bio */}
                {item.profile?.bio && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {item.profile.bio}
                  </p>
                )}

                {/* Status Badge */}
                <div className="mb-4">
                  {item.is_linked ? (
                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium">
                      ✅ Already Linked
                    </span>
                  ) : item.has_pending_request ? (
                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-lg text-sm font-medium">
                      ⏳ Request Pending
                    </span>
                  ) : item.profile?.is_accepting_students === false ? (
                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                      🚫 Not Accepting Students
                    </span>
                  ) : item.current_students >= item.profile?.max_students ? (
                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-rose-100 text-rose-700 rounded-lg text-sm font-medium">
                      🔒 Class Full
                    </span>
                  ) : (
                    <button
                      onClick={() => handleRequestTeacher(item)}
                      className="w-full px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                    >
                      Request to Join
                    </button>
                  )}
                </div>

                {/* Teacher ID (for reference) */}
                <div className="text-xs text-gray-400 text-center">
                  Teacher ID: {item.teacher.id}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Request Modal */}
        {showModal && selectedTeacher && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Request to Join {selectedTeacher.teacher.username}'s Class
              </h2>
              
              <div className="mb-6">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl font-bold">
                    {selectedTeacher.teacher.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-bold text-gray-800">{selectedTeacher.teacher.username}</div>
                    {selectedTeacher.profile?.specialization && (
                      <div className="text-sm text-gray-600">{selectedTeacher.profile.specialization}</div>
                    )}
                  </div>
                </div>

                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Why do you want to join this teacher's class?
                </label>
                <textarea
                  value={requestMessage}
                  onChange={(e) => setRequestMessage(e.target.value)}
                  placeholder="Example: I'm struggling with JOIN operations and would love your guidance on advanced SQL concepts..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none resize-none"
                  rows="6"
                />
                <p className="text-xs text-gray-500 mt-2">
                  This message will be sent to the admin for approval along with your request.
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setSelectedTeacher(null);
                    setRequestMessage('');
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={submitRequest}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                >
                  Send Request
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-6">
          <h3 className="font-bold text-blue-900 mb-2">ℹ️ How it works:</h3>
          <ol className="list-decimal list-inside space-y-2 text-blue-800 text-sm">
            <li>Browse available teachers and find one that matches your learning needs</li>
            <li>Click "Request to Join" and explain why you want this teacher</li>
            <li>Your request will be sent to the admin for approval</li>
            <li>Once approved, the teacher can view your progress and help you learn</li>
            <li>Check "My Teachers" to see your linked teachers and request status</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
