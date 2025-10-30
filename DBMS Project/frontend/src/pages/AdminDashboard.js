import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [statsRes, requestsRes, logsRes] = await Promise.all([
        axios.get(`${API_URL}/admin/dashboard`, config),
        axios.get(`${API_URL}/admin/link-requests?status=pending`, config),
        axios.get(`${API_URL}/admin/audit-logs?limit=10`, config)
      ]);

      setStats(statsRes.data);
      setPendingRequests(requestsRes.data.requests || []);
      setRecentLogs(logsRes.data.logs || []);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRequest = async (requestId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/admin/link-requests/${requestId}/approve`,
        { admin_notes: 'Approved from dashboard' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Request approved successfully!');
      fetchAdminData();
    } catch (error) {
      console.error('Error approving request:', error);
      alert('Failed to approve request');
    }
  };

  const handleRejectRequest = async (requestId) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/admin/link-requests/${requestId}/reject`,
        { rejection_reason: reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Request rejected successfully!');
      fetchAdminData();
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('Failed to reject request');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading admin dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            Admin Dashboard 👑
          </h1>
          <p className="text-gray-600">Manage users, approve requests, and monitor platform activity</p>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {/* Users Stats */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-indigo-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-600 uppercase">Total Users</h3>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl">
                  👥
                </div>
              </div>
              <div className="text-3xl font-bold text-indigo-600">{stats.users.total}</div>
              <div className="mt-2 text-sm text-gray-500">
                <div>Students: {stats.users.students}</div>
                <div>Teachers: {stats.users.teachers}</div>
                <div>Admins: {stats.users.admins}</div>
              </div>
            </div>

            {/* Links Stats */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-600 uppercase">Active Links</h3>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-xl">
                  🔗
                </div>
              </div>
              <div className="text-3xl font-bold text-emerald-600">{stats.links.active}</div>
              <div className="mt-2 text-sm text-gray-500">
                Total: {stats.links.total}
              </div>
            </div>

            {/* Pending Requests */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-600 uppercase">Pending Requests</h3>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white text-xl">
                  ⏳
                </div>
              </div>
              <div className="text-3xl font-bold text-orange-600">{stats.requests.pending}</div>
              <div className="mt-2 text-sm text-gray-500">
                <div>Approved: {stats.requests.approved}</div>
                <div>Rejected: {stats.requests.rejected}</div>
              </div>
            </div>

            {/* Content Stats */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-600 uppercase">Content</h3>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-xl">
                  📚
                </div>
              </div>
              <div className="text-3xl font-bold text-blue-600">{stats.content.modules}</div>
              <div className="mt-2 text-sm text-gray-500">
                <div>Lessons: {stats.content.lessons}</div>
                <div>Exercises: {stats.content.exercises}</div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link to="/admin/users" className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-2xl">
                👤
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-800">User Management</h3>
                <p className="text-sm text-gray-500">Manage all platform users</p>
              </div>
            </div>
          </Link>

          <Link to="/admin/link-requests" className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white text-2xl">
                ✅
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-800">Link Requests</h3>
                <p className="text-sm text-gray-500">Approve/reject requests</p>
              </div>
            </div>
          </Link>

          <Link to="/admin/audit-logs" className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-2xl">
                📋
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-800">Audit Logs</h3>
                <p className="text-sm text-gray-500">View system activity</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Pending Requests Section */}
        {pendingRequests.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-lg mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Pending Link Requests</h2>
            <div className="space-y-4">
              {pendingRequests.map((item) => (
                <div key={item.request.id} className="border border-gray-200 rounded-xl p-4 hover:border-indigo-300 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-gray-800">{item.student?.username}</span>
                        <span className="text-gray-400">→</span>
                        <span className="font-semibold text-indigo-600">{item.teacher?.username}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{item.request.request_message}</p>
                      <p className="text-xs text-gray-400">
                        Requested: {new Date(item.request.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleApproveRequest(item.request.id)}
                        className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors text-sm font-medium"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectRequest(item.request.id)}
                        className="px-4 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-colors text-sm font-medium"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Activity */}
        {recentLogs.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Activity</h2>
            <div className="space-y-3">
              {recentLogs.map((item, index) => (
                <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-800">{item.log.action_type}</span>
                      {item.performer && (
                        <span className="text-sm text-gray-500">by {item.performer.username}</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400">
                      {new Date(item.log.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    item.log.severity === 'critical' ? 'bg-rose-100 text-rose-700' :
                    item.log.severity === 'warning' ? 'bg-orange-100 text-orange-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {item.log.severity}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
