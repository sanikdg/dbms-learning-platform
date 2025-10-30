import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

export default function TeacherModules() {
  const navigate = useNavigate();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    difficulty: 'beginner',
    is_published: false
  });

  useEffect(() => {
    fetchModules();
  }, []);

  const fetchModules = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/learning/modules`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setModules(response.data.modules || []);
    } catch (error) {
      console.error('Error fetching modules:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateModule = async () => {
    if (!createForm.title.trim()) {
      alert('Please enter a module title');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/learning/modules`,
        createForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Module created successfully!');
      setShowCreateModal(false);
      setCreateForm({ title: '', description: '', difficulty: 'beginner', is_published: false });
      fetchModules();
    } catch (error) {
      console.error('Error creating module:', error);
      alert('Failed to create module');
    }
  };

  const handleTogglePublish = async (moduleId, currentStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/learning/modules/${moduleId}`,
        { is_published: !currentStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(currentStatus ? 'Module unpublished' : 'Module published!');
      fetchModules();
    } catch (error) {
      console.error('Error toggling publish:', error);
      alert('Failed to update module');
    }
  };

  const handleDeleteModule = async (moduleId, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/learning/modules/${moduleId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Module deleted successfully');
      fetchModules();
    } catch (error) {
      console.error('Error deleting module:', error);
      alert('Failed to delete module');
    }
  };

  const getDifficultyBadge = (difficulty) => {
    const badges = {
      beginner: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: '🌱 Beginner' },
      intermediate: { bg: 'bg-blue-100', text: 'text-blue-700', label: '📚 Intermediate' },
      advanced: { bg: 'bg-purple-100', text: 'text-purple-700', label: '🚀 Advanced' }
    };
    const badge = badges[difficulty] || badges.beginner;
    return (
      <span className={`px-3 py-1 ${badge.bg} ${badge.text} rounded-lg text-sm font-medium`}>
        {badge.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading modules...</div>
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
                My Modules 📚
              </h1>
              <p className="text-gray-600">Create and manage learning modules for your students</p>
            </div>
            <div className="flex gap-3">
              <Link
                to="/teacher/dashboard"
                className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
              >
                ← Back
              </Link>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
              >
                + Create Module
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-indigo-100">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Total Modules</div>
                <div className="text-3xl font-bold text-indigo-600">{modules.length}</div>
              </div>
              <div className="text-3xl">📚</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Published</div>
                <div className="text-3xl font-bold text-emerald-600">
                  {modules.filter(m => m.is_published).length}
                </div>
              </div>
              <div className="text-3xl">✅</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Draft</div>
                <div className="text-3xl font-bold text-orange-600">
                  {modules.filter(m => !m.is_published).length}
                </div>
              </div>
              <div className="text-3xl">📝</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Total Lessons</div>
                <div className="text-3xl font-bold text-blue-600">
                  {modules.reduce((sum, m) => sum + (m.lesson_count || 0), 0)}
                </div>
              </div>
              <div className="text-3xl">📖</div>
            </div>
          </div>
        </div>

        {/* Modules List */}
        {modules.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 shadow-lg text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No modules yet</h3>
            <p className="text-gray-600 mb-6">Create your first module to get started!</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
            >
              + Create First Module
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module) => (
              <div
                key={module.id}
                className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:border-indigo-300 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  {getDifficultyBadge(module.difficulty)}
                  <div className="flex gap-2">
                    {module.is_published ? (
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-medium">
                        ✅ Published
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium">
                        📝 Draft
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-gray-800 mb-2">{module.title}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {module.description || 'No description'}
                </p>

                <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                  <div className="bg-gray-50 rounded-lg p-2">
                    <div className="text-gray-500 text-xs">Lessons</div>
                    <div className="font-bold text-gray-800">{module.lesson_count || 0}</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2">
                    <div className="text-gray-500 text-xs">Exercises</div>
                    <div className="font-bold text-gray-800">{module.exercise_count || 0}</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => navigate(`/teacher/modules/${module.id}/edit`)}
                    className="flex-1 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors text-sm font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleTogglePublish(module.id, module.is_published)}
                    className={`flex-1 px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                      module.is_published
                        ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                        : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                    }`}
                  >
                    {module.is_published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    onClick={() => handleDeleteModule(module.id, module.title)}
                    className="px-4 py-2 bg-rose-100 text-rose-700 rounded-lg hover:bg-rose-200 transition-colors text-sm font-medium"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Module Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Create New Module</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Module Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={createForm.title}
                    onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                    placeholder="e.g., Introduction to SQL Joins"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={createForm.description}
                    onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                    placeholder="Describe what students will learn..."
                    rows="4"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Difficulty Level
                  </label>
                  <select
                    value={createForm.difficulty}
                    onChange={(e) => setCreateForm({ ...createForm, difficulty: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                  >
                    <option value="beginner">🌱 Beginner</option>
                    <option value="intermediate">📚 Intermediate</option>
                    <option value="advanced">🚀 Advanced</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="publish_now"
                    checked={createForm.is_published}
                    onChange={(e) => setCreateForm({ ...createForm, is_published: e.target.checked })}
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-200"
                  />
                  <label htmlFor="publish_now" className="text-sm font-medium text-gray-700">
                    Publish immediately (students can see it)
                  </label>
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setCreateForm({ title: '', description: '', difficulty: 'beginner', is_published: false });
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateModule}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                >
                  Create Module
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
