import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

export default function TeacherModuleEditor() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const [module, setModule] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details'); // details, lessons, exercises
  
  // Module edit form
  const [moduleForm, setModuleForm] = useState({
    title: '',
    description: '',
    difficulty: 'beginner',
    is_published: false
  });

  // Lesson creation form
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [lessonForm, setLessonForm] = useState({
    title: '',
    content: '',
    order_index: 0
  });

  useEffect(() => {
    fetchModuleData();
  }, [moduleId]);

  const fetchModuleData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [moduleRes, lessonsRes] = await Promise.all([
        axios.get(`${API_URL}/learning/modules/${moduleId}`, config),
        axios.get(`${API_URL}/learning/modules/${moduleId}/lessons`, config)
      ]);

      setModule(moduleRes.data);
      setModuleForm({
        title: moduleRes.data.title,
        description: moduleRes.data.description || '',
        difficulty: moduleRes.data.difficulty,
        is_published: moduleRes.data.is_published
      });
      setLessons(lessonsRes.data.lessons || []);
    } catch (error) {
      console.error('Error fetching module:', error);
      alert('Failed to load module');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateModule = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/learning/modules/${moduleId}`,
        moduleForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Module updated successfully!');
      fetchModuleData();
    } catch (error) {
      console.error('Error updating module:', error);
      alert('Failed to update module');
    }
  };

  const handleCreateLesson = async () => {
    if (!lessonForm.title.trim()) {
      alert('Please enter a lesson title');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/learning/modules/${moduleId}/lessons`,
        { ...lessonForm, module_id: parseInt(moduleId) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Lesson created successfully!');
      setShowLessonModal(false);
      setLessonForm({ title: '', content: '', order_index: lessons.length });
      fetchModuleData();
    } catch (error) {
      console.error('Error creating lesson:', error);
      alert('Failed to create lesson');
    }
  };

  const handleDeleteLesson = async (lessonId, title) => {
    if (!window.confirm(`Delete lesson "${title}"?`)) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/learning/lessons/${lessonId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Lesson deleted');
      fetchModuleData();
    } catch (error) {
      console.error('Error deleting lesson:', error);
      alert('Failed to delete lesson');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading module...</div>
      </div>
    );
  }

  if (!module) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Module not found</h2>
          <Link to="/teacher/modules" className="text-indigo-600 hover:text-indigo-700">
            ← Back to Modules
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/teacher/modules"
            className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium mb-4"
          >
            ← Back to Modules
          </Link>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">{module.title}</h1>
                <p className="text-gray-600">{module.description || 'No description'}</p>
              </div>
              <div className="flex gap-2">
                <span className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  module.is_published
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {module.is_published ? '✅ Published' : '📝 Draft'}
                </span>
                <span className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  module.difficulty === 'beginner' ? 'bg-emerald-100 text-emerald-700' :
                  module.difficulty === 'intermediate' ? 'bg-blue-100 text-blue-700' :
                  'bg-purple-100 text-purple-700'
                }`}>
                  {module.difficulty}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex gap-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('details')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'details'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              📝 Module Details
            </button>
            <button
              onClick={() => setActiveTab('lessons')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'lessons'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              📖 Lessons ({lessons.length})
            </button>
            <button
              onClick={() => setActiveTab('progress')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'progress'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              📊 Student Progress
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'details' && (
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Module Settings</h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={moduleForm.title}
                  onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={moduleForm.description}
                  onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })}
                  rows="4"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Difficulty
                </label>
                <select
                  value={moduleForm.difficulty}
                  onChange={(e) => setModuleForm({ ...moduleForm, difficulty: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="is_published"
                  checked={moduleForm.is_published}
                  onChange={(e) => setModuleForm({ ...moduleForm, is_published: e.target.checked })}
                  className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-200"
                />
                <label htmlFor="is_published" className="text-sm font-medium text-gray-700">
                  Published (visible to students)
                </label>
              </div>

              <button
                onClick={handleUpdateModule}
                className="px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
              >
                Save Changes
              </button>
            </div>
          </div>
        )}

        {activeTab === 'lessons' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Lessons</h2>
              <button
                onClick={() => {
                  setLessonForm({ title: '', content: '', order_index: lessons.length });
                  setShowLessonModal(true);
                }}
                className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
              >
                + Add Lesson
              </button>
            </div>

            {lessons.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 shadow-lg text-center">
                <div className="text-6xl mb-4">📖</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">No lessons yet</h3>
                <p className="text-gray-600 mb-6">Add your first lesson to this module</p>
                <button
                  onClick={() => {
                    setLessonForm({ title: '', content: '', order_index: 0 });
                    setShowLessonModal(true);
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                >
                  + Add First Lesson
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {lessons.map((lesson, index) => (
                  <div
                    key={lesson.id}
                    className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-bold">
                            Lesson {index + 1}
                          </span>
                          <h3 className="text-xl font-bold text-gray-800">{lesson.title}</h3>
                        </div>
                        <p className="text-gray-600 text-sm line-clamp-2">
                          {lesson.content ? lesson.content.substring(0, 150) + '...' : 'No content'}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Link
                          to={`/teacher/lessons/${lesson.id}/edit`}
                          className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors text-sm font-medium"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDeleteLesson(lesson.id, lesson.title)}
                          className="px-4 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-colors text-sm font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Student Progress</h2>
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Progress tracking coming soon</h3>
              <p className="text-gray-600">View which students have completed this module</p>
            </div>
          </div>
        )}

        {/* Create Lesson Modal */}
        {showLessonModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Lesson</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Lesson Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={lessonForm.title}
                    onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                    placeholder="e.g., Understanding INNER JOIN"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Lesson Content
                  </label>
                  <textarea
                    value={lessonForm.content}
                    onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                    placeholder="Write the lesson content here..."
                    rows="10"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none resize-none font-mono text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => {
                    setShowLessonModal(false);
                    setLessonForm({ title: '', content: '', order_index: 0 });
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateLesson}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                >
                  Create Lesson
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
