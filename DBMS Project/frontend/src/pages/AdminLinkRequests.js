import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

export default function AdminLinkRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('pending');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    fetchRequests();
  }, [filterStatus]);

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/admin/link-requests?status=${filterStatus}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRequests(response.data.requests || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
      alert('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId) => {
    if (!window.confirm('Are you sure you want to approve this request?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/admin/link-requests/${requestId}/approve`,
        { admin_notes: 'Approved' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Request approved successfully!');
      fetchRequests();
    } catch (error) {
      console.error('Error approving request:', error);
      alert(error.response?.data?.error || 'Failed to approve request');
    }
  };

  const handleRejectClick = (request) => {
    setSelectedRequest(request);
    setRejectionReason('');
    setAdminNotes('');
    setShowRejectModal(true);
  };

  const handleRejectSubmit = async () => {
    if (!rejectionReason.trim()) {
      alert('Please enter a rejection reason');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/admin/link-requests/${selectedRequest.request.id}/reject`,
        { rejection_reason: rejectionReason, admin_notes: adminNotes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Request rejected successfully!');
      setShowRejectModal(false);
      fetchRequests();
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('Failed to reject request');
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
        <div className="text-xl">Loading requests...</div>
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
                Link Requests ✅
              </h1>
              <p className="text-gray-600">Review and manage teacher-student link requests</p>
            </div>
            <Link
              to="/admin/dashboard"
              className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              ← Back to Dashboard
            </Link>
          </div>

          {/* Status Filters */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilterStatus('pending')}
              className={`px-4 py-3 rounded-xl font-medium transition-colors ${
                filterStatus === 'pending'
                  ? 'bg-orange-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              ⏳ Pending
            </button>
            <button
              onClick={() => setFilterStatus('approved')}
              className={`px-4 py-3 rounded-xl font-medium transition-colors ${
                filterStatus === 'approved'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              ✅ Approved
            </button>
            <button
              onClick={() => setFilterStatus('rejected')}
              className={`px-4 py-3 rounded-xl font-medium transition-colors ${
                filterStatus === 'rejected'
                  ? 'bg-rose-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              ❌ Rejected
            </button>
            <button
              onClick={() => setFilterStatus('cancelled')}
              className={`px-4 py-3 rounded-xl font-medium transition-colors ${
                filterStatus === 'cancelled'
                  ? 'bg-gray-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              🚫 Cancelled
            </button>
          </div>
        </div>

        {/* Requests List */}
        {requests.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 shadow-lg text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No {filterStatus} requests</h3>
            <p className="text-gray-600">There are no {filterStatus} link requests at the moment</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((item) => (
              <div
                key={item.request.id}
                className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      {/* Student */}
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-bold">
                          {item.student?.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-gray-800">{item.student?.username}</div>
                          <div className="text-sm text-gray-500">{item.student?.email}</div>
                        </div>
                      </div>

                      <div className="text-2xl text-gray-400">→</div>

                      {/* Teacher */}
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold">
                          {item.teacher?.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-gray-800">{item.teacher?.username}</div>
                          <div className="text-sm text-gray-500">{item.teacher?.email}</div>
                        </div>
                      </div>
                    </div>

                    {/* Request Message */}
                    {item.request.request_message && (
                      <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="text-xs font-semibold text-blue-700 mb-1">Student's Message:</div>
                        <p className="text-sm text-blue-800">{item.request.request_message}</p>
                      </div>
                    )}

                    {/* Rejection Reason */}
                    {item.request.rejection_reason && (
                      <div className="mb-3 p-3 bg-rose-50 border border-rose-200 rounded-lg">
                        <div className="text-xs font-semibold text-rose-700 mb-1">Rejection Reason:</div>
                        <p className="text-sm text-rose-800">{item.request.rejection_reason}</p>
                      </div>
                    )}

                    {/* Admin Notes */}
                    {item.request.admin_notes && (
                      <div className="mb-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <div className="text-xs font-semibold text-gray-700 mb-1">Admin Notes:</div>
                        <p className="text-sm text-gray-800">{item.request.admin_notes}</p>
                      </div>
                    )}

                    {/* Metadata */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-gray-500">Requested</div>
                        <div className="font-semibold text-gray-800">
                          {new Date(item.request.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      {item.request.reviewed_at && (
                        <div>
                          <div className="text-gray-500">Reviewed</div>
                          <div className="font-semibold text-gray-800">
                            {new Date(item.request.reviewed_at).toLocaleDateString()}
                          </div>
                        </div>
                      )}
                      {item.reviewer && (
                        <div>
                          <div className="text-gray-500">Reviewed By</div>
                          <div className="font-semibold text-gray-800">{item.reviewer.username}</div>
                        </div>
                      )}
                      <div>
                        <div className="text-gray-500">Request ID</div>
                        <div className="font-semibold text-gray-800">#{item.request.id}</div>
                      </div>
                    </div>
                  </div>

                  <div className="ml-4 flex flex-col gap-2 items-end">
                    {getStatusBadge(item.request.status)}
                    
                    {item.request.status === 'pending' && (
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleApprove(item.request.id)}
                          className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors text-sm font-medium"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleRejectClick(item)}
                          className="px-4 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-colors text-sm font-medium"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reject Modal */}
        {showRejectModal && selectedRequest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                Reject Link Request
              </h2>

              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600">
                  <strong>{selectedRequest.student?.username}</strong> → <strong>{selectedRequest.teacher?.username}</strong>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Rejection Reason <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="e.g., Teacher has reached maximum capacity"
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Admin Notes (Optional)
                  </label>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Internal notes..."
                    rows="2"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => setShowRejectModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRejectSubmit}
                  className="flex-1 px-6 py-3 bg-rose-500 text-white rounded-xl font-medium hover:bg-rose-600 transition-colors"
                >
                  Reject Request
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
