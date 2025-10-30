import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [limit, setLimit] = useState(50);

  useEffect(() => {
    fetchLogs();
  }, [filterSeverity, limit]);

  const fetchLogs = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = {
        limit,
        ...(filterSeverity !== 'all' && { severity: filterSeverity })
      };
      
      const response = await axios.get(`${API_URL}/admin/audit-logs`, {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setLogs(response.data.logs || []);
    } catch (error) {
      console.error('Error fetching logs:', error);
      alert('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityBadge = (severity) => {
    const badges = {
      info: { bg: 'bg-blue-100', text: 'text-blue-700', icon: 'ℹ️' },
      warning: { bg: 'bg-orange-100', text: 'text-orange-700', icon: '⚠️' },
      critical: { bg: 'bg-rose-100', text: 'text-rose-700', icon: '🚨' }
    };
    const badge = badges[severity] || badges.info;
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 ${badge.bg} ${badge.text} rounded-lg text-sm font-medium`}>
        {badge.icon} {severity}
      </span>
    );
  };

  const getActionIcon = (actionType) => {
    const icons = {
      'system_migration': '🔄',
      'link_request_created': '📝',
      'link_request_approved': '✅',
      'link_request_rejected': '❌',
      'link_request_cancelled': '🚫',
      'student_unlinked': '🔗',
      'user_role_changed': '👤',
      'user_status_changed': '🔄',
      'teacher_profile_updated': '✏️',
      'student_notes_updated': '📋'
    };
    return icons[actionType] || '📌';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading audit logs...</div>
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
                Audit Logs 📋
              </h1>
              <p className="text-gray-600">Track all system activities and changes</p>
            </div>
            <Link
              to="/admin/dashboard"
              className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              ← Back to Dashboard
            </Link>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex gap-2">
                <button
                  onClick={() => setFilterSeverity('all')}
                  className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                    filterSeverity === 'all'
                      ? 'bg-indigo-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilterSeverity('info')}
                  className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                    filterSeverity === 'info'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  ℹ️ Info
                </button>
                <button
                  onClick={() => setFilterSeverity('warning')}
                  className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                    filterSeverity === 'warning'
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  ⚠️ Warning
                </button>
                <button
                  onClick={() => setFilterSeverity('critical')}
                  className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                    filterSeverity === 'critical'
                      ? 'bg-rose-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  🚨 Critical
                </button>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <label className="text-sm font-medium text-gray-700">Show:</label>
                <select
                  value={limit}
                  onChange={(e) => setLimit(parseInt(e.target.value))}
                  className="px-4 py-2 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                >
                  <option value="25">25 logs</option>
                  <option value="50">50 logs</option>
                  <option value="100">100 logs</option>
                  <option value="200">200 logs</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Logs List */}
        {logs.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 shadow-lg text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No logs found</h3>
            <p className="text-gray-600">No audit logs match your current filters</p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map((item, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-4 shadow-md border border-gray-100 hover:border-indigo-300 transition-colors"
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="text-3xl flex-shrink-0">
                    {getActionIcon(item.log.action_type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-gray-800 mb-1">
                          {item.log.action_type.replace(/_/g, ' ').toUpperCase()}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-gray-600">
                          {item.performer && (
                            <span>
                              By: <strong>{item.performer.username}</strong>
                            </span>
                          )}
                          {item.target && (
                            <span>
                              Target: <strong>{item.target.username}</strong>
                            </span>
                          )}
                          <span>
                            {new Date(item.log.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      {getSeverityBadge(item.log.severity)}
                    </div>

                    {/* Details */}
                    {item.log.details && Object.keys(item.log.details).length > 0 && (
                      <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                        <div className="text-xs font-semibold text-gray-600 mb-1">Details:</div>
                        <div className="text-sm text-gray-700 font-mono">
                          {JSON.stringify(item.log.details, null, 2)}
                        </div>
                      </div>
                    )}

                    {/* IP Address */}
                    {item.log.ip_address && (
                      <div className="mt-2 text-xs text-gray-500">
                        IP: {item.log.ip_address}
                      </div>
                    )}
                  </div>

                  {/* Log ID */}
                  <div className="text-xs text-gray-400">
                    #{item.log.id}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-6">
          <h3 className="font-bold text-blue-900 mb-2">ℹ️ About Audit Logs:</h3>
          <ul className="list-disc list-inside space-y-1 text-sm text-blue-800">
            <li><strong>Info:</strong> Normal system operations and user actions</li>
            <li><strong>Warning:</strong> Important changes like role modifications or unlinking</li>
            <li><strong>Critical:</strong> Security-related events and system errors</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
