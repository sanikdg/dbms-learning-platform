import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

export default function MyTeachers() {
  const [linkedTeachers, setLinkedTeachers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('linked'); // 'linked' or 'requests'

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [teachersRes, requestsRes] = await Promise.all([
        axios.get(`${API_URL}/student/teachers/my`, config),
        axios.get(`${API_URL}/student/requests`, config)
      ]);

      setLinkedTeachers(teachersRes.data.teachers || []);
      setRequests(requestsRes.data.requests || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRequest = async (requestId) => {
    if (!window.confirm('Are you sure you want to cancel this request?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/student/requests/${requestId}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Request cancelled successfully');
      fetchData();
    } catch (error) {
      console.error('Error cancelling request:', error);
      alert('Failed to cancel request');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { bg: 'bg-orange-100', text: 'text-orange-700', icon: '⏳', label: 'Pending' },
      approved: { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: '✅', label: 'Approved' },
      rejected: { bg: 'bg-rose-100', text: 'text-rose-700', icon: '❌', label: 'Rejected' },
      cancelled: { bg: 'bg-gray-100', text: 'text-gray-700', icon: '🚫', label: 'Cancelled' }
    };
    const badge = badges[status] || badges.pending;
    return (
      <span className={`inline-flex items-center gap-2 px-3 py-1 ${badge.bg} ${badge.text} rounded-lg text-sm font-medium`}>
        {badge.icon} {badge.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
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
                My Teachers 📚
              </h1>
              <p className="text-gray-600">View your linked teachers and request status</p>
            </div>
            <Link 
              to="/find-teacher"
              className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-shadow"
            >
              Find Teacher
            </Link>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('linked')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'linked'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Linked Teachers ({linkedTeachers.length})
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'requests'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              My Requests ({requests.length})
            </button>
          </div>
        </div>

        {/* Linked Teachers Tab */}
        {activeTab === 'linked' && (
          <div>
            {linkedTeachers.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">👨‍🏫</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">No linked teachers yet</h3>
                <p className="text-gray-600 mb-6">Find a teacher and send a request to get started</p>
                <Link 
                  to="/find-teacher"
                  className="inline-block px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-shadow"
                >
                  Find a Teacher
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {linkedTeachers.map((item) => (
                  <div
                    key={item.link_id}
                    className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-200"
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-2xl font-bold">
                        {item.teacher.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800">{item.teacher.username}</h3>
                        <p className="text-sm text-gray-500">{item.teacher.email}</p>
                      </div>
                    </div>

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
                      </div>
                    )}

                    <div className="pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Linked since:</span>
                        <span className="font-medium text-gray-700">
                          {new Date(item.linked_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4">
                      <span className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium w-full justify-center">
                        ✅ Active
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div>
            {requests.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">No requests yet</h3>
                <p className="text-gray-600 mb-6">Send a request to a teacher to get started</p>
                <Link 
                  to="/find-teacher"
                  className="inline-block px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-shadow"
                >
                  Find a Teacher
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map((item) => (
                  <div
                    key={item.request.id}
                    className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-lg font-bold">
                          {item.teacher?.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-800">{item.teacher?.username}</h3>
                          <p className="text-sm text-gray-500">{item.teacher?.email}</p>
                        </div>
                      </div>
                      {getStatusBadge(item.request.status)}
                    </div>

                    <div className="mb-4">
                      <div className="text-sm font-semibold text-gray-700 mb-1">Your Message:</div>
                      <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                        {item.request.request_message || 'No message provided'}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      <div>
                        <span className="text-gray-500">Requested:</span>
                        <div className="font-medium text-gray-700">
                          {new Date(item.request.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      {item.request.reviewed_at && (
                        <div>
                          <span className="text-gray-500">Reviewed:</span>
                          <div className="font-medium text-gray-700">
                            {new Date(item.request.reviewed_at).toLocaleDateString()}
                          </div>
                        </div>
                      )}
                    </div>

                    {item.request.rejection_reason && (
                      <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg">
                        <div className="text-sm font-semibold text-rose-700 mb-1">Rejection Reason:</div>
                        <p className="text-sm text-rose-600">{item.request.rejection_reason}</p>
                      </div>
                    )}

                    {item.reviewer && (
                      <div className="text-xs text-gray-500">
                        Reviewed by: {item.reviewer.username}
                      </div>
                    )}

                    {item.request.status === 'pending' && (
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <button
                          onClick={() => handleCancelRequest(item.request.id)}
                          className="w-full px-4 py-2 border border-rose-300 text-rose-600 rounded-lg hover:bg-rose-50 transition-colors text-sm font-medium"
                        >
                          Cancel Request
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-6">
          <h3 className="font-bold text-blue-900 mb-2">💡 Request Status Guide:</h3>
          <div className="space-y-2 text-sm text-blue-800">
            <div className="flex items-center gap-2">
              <span>⏳ <strong>Pending:</strong></span>
              <span>Waiting for admin approval</span>
            </div>
            <div className="flex items-center gap-2">
              <span>✅ <strong>Approved:</strong></span>
              <span>Request approved! Teacher can now view your progress</span>
            </div>
            <div className="flex items-center gap-2">
              <span>❌ <strong>Rejected:</strong></span>
              <span>Request was not approved (see reason above)</span>
            </div>
            <div className="flex items-center gap-2">
              <span>🚫 <strong>Cancelled:</strong></span>
              <span>You cancelled this request</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
