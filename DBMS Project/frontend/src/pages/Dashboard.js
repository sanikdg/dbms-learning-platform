import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sun,
  Moon,
  BookOpen,
  Terminal,
  Target,
  Trophy,
  User,
} from 'lucide-react';
import { learningAPI, queryAPI } from '../services/api';
import './Dashboard.css';

// Single-file modern Dashboard with Tailwind + framer-motion + lucide-react
// Keeps all existing functionality (API calls, routing, etc.) but upgrades the UI

export default function Dashboard({ user }) {
  const [progress, setProgress] = useState(null);
  const [recentQueries, setRecentQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('theme') || 'light';
    } catch (e) {
      return 'light';
    }
  });

  useEffect(() => {
    // Apply theme class to <html>
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [progressRes, queriesRes] = await Promise.all([
        learningAPI.getProgress().catch((err) => {
          console.error('Error fetching progress:', err);
          return {
            data: {
              completed_exercises: 0,
              total_exercises: 0,
              total_score: 0,
              overall_progress: 0,
              module_progress: [],
            },
          };
        }),
        queryAPI.getHistory(1, 5).catch((err) => {
          console.error('Error fetching query history:', err);
          return { data: { history: [] } };
        }),
      ]);
      setProgress(progressRes.data);
      setRecentQueries(queriesRes.data.history || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-950 dark:via-indigo-950 dark:to-purple-950">
        <div className="relative">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="w-20 h-20 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-2xl flex items-center justify-center"
          >
            <Trophy className="text-white w-8 h-8" />
          </motion.div>
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-20 blur-xl"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-950 dark:via-indigo-950 dark:to-purple-950 text-gray-900 dark:text-gray-100 transition-all duration-500">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
          className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-br from-indigo-200/20 to-purple-200/20 dark:from-indigo-900/10 dark:to-purple-900/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ 
            scale: [1.2, 1, 1.2],
            rotate: [90, 0, 90],
          }}
          transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
          className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-tr from-pink-200/20 to-purple-200/20 dark:from-pink-900/10 dark:to-purple-900/10 rounded-full blur-3xl"
        />
      </div>

      {/* Top persistent bar */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/70 dark:bg-gray-900/70 border-b border-gray-200/50 dark:border-gray-700/50 shadow-lg shadow-indigo-500/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/" className="flex items-center gap-3 group">
                <motion.div 
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/50 group-hover:shadow-xl group-hover:shadow-indigo-500/60 transition-all"
                >
                  <Trophy className="text-white w-5 h-5" />
                </motion.div>
                <div className="hidden md:block">
                  <div className="font-bold text-lg bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent">DataLearner</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">Practice SQL • Build confidence</div>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="hidden sm:flex items-center gap-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-4 py-2 rounded-2xl border border-gray-200/50 dark:border-gray-700/50 shadow-md"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="text-sm font-semibold">{user?.username || 'Guest'}</div>
              </motion.div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Toggle theme"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                className="p-2.5 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 hover:shadow-lg transition-all"
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-yellow-500" />
                ) : (
                  <Moon className="w-5 h-5 text-indigo-600" />
                )}
              </motion.button>

              <Link to="/settings" className="hidden sm:inline-flex px-4 py-2 rounded-xl text-sm font-medium bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 hover:shadow-lg hover:border-indigo-300 dark:hover:border-indigo-700 transition-all">
                Settings
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent mb-2">
            Welcome back, {user?.username || 'Learner'} 👋
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-300">Continue your learning journey — your progress is saved automatically.</p>
        </motion.div>

        <section className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Stats / cards */}
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5, scale: 1.02 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              className="group relative rounded-3xl p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl shadow-xl hover:shadow-2xl border border-indigo-100 dark:border-indigo-900/50 overflow-hidden transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Exercises Completed</h3>
                  <div className="mt-3 text-3xl font-bold bg-gradient-to-br from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">{progress?.completed_exercises || 0}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">out of {progress?.total_exercises || 0}</div>
                </div>
                <motion.div 
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                  className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/50 group-hover:shadow-xl group-hover:shadow-indigo-500/60"
                >
                  <Trophy className="text-white w-7 h-7" />
                </motion.div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5, scale: 1.02 }}
              transition={{ delay: 0.2, duration: 0.3 }}
              className="group relative rounded-3xl p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl shadow-xl hover:shadow-2xl border border-pink-100 dark:border-pink-900/50 overflow-hidden transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 via-rose-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Total Score</h3>
                  <div className="mt-3 text-3xl font-bold bg-gradient-to-br from-pink-600 to-rose-600 dark:from-pink-400 dark:to-rose-400 bg-clip-text text-transparent">{progress?.total_score || 0}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">points earned</div>
                </div>
                <motion.div 
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                  className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 via-rose-500 to-red-500 flex items-center justify-center shadow-lg shadow-pink-500/50 group-hover:shadow-xl group-hover:shadow-pink-500/60"
                >
                  <Trophy className="text-white w-7 h-7" />
                </motion.div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5, scale: 1.02 }}
              transition={{ delay: 0.3, duration: 0.3 }}
              className="group relative rounded-3xl p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl shadow-xl hover:shadow-2xl border border-cyan-100 dark:border-cyan-900/50 overflow-hidden transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Overall Progress</h3>
                  <div className="mt-3 text-3xl font-bold bg-gradient-to-br from-cyan-600 to-blue-600 dark:from-cyan-400 dark:to-blue-400 bg-clip-text text-transparent">{Math.round(progress?.overall_progress || 0)}%</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">completion rate</div>
                </div>
                <motion.div 
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                  className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-cyan-500/50 group-hover:shadow-xl group-hover:shadow-cyan-500/60"
                >
                  <Trophy className="text-white w-7 h-7" />
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Right column - quick actions */}
          <motion.aside 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-3xl p-5 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 shadow-xl flex flex-col gap-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-base font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">Quick Actions</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Jump to tools</p>
              </div>
              <Link to="/learning" className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300">View all</Link>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <motion.div whileHover={{ x: 5 }} transition={{ duration: 0.2 }}>
                <Link to="/find-teacher" className="group flex items-center gap-3 p-4 rounded-2xl hover:shadow-lg transition-all bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 border border-emerald-100 dark:border-emerald-900/50 hover:border-emerald-300 dark:hover:border-emerald-700">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md group-hover:shadow-lg group-hover:shadow-emerald-500/50 transition-all">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">Find a Teacher</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Get personalized guidance</div>
                  </div>
                  <motion.div 
                    className="text-emerald-600 dark:text-emerald-400"
                    animate={{ x: [0, 3, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    →
                  </motion.div>
                </Link>
              </motion.div>

              <motion.div whileHover={{ x: 5 }} transition={{ duration: 0.2 }}>
                <Link to="/sql-editor" className="group flex items-center gap-3 p-4 rounded-2xl hover:shadow-lg transition-all bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/50 dark:to-purple-950/50 border border-indigo-100 dark:border-indigo-900/50 hover:border-indigo-300 dark:hover:border-indigo-700">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-md group-hover:shadow-lg group-hover:shadow-indigo-500/50 transition-all">
                    <Terminal className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">SQL Editor</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Write and execute queries</div>
                  </div>
                  <motion.div 
                    className="text-indigo-600 dark:text-indigo-400"
                    animate={{ x: [0, 3, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    →
                  </motion.div>
                </Link>
              </motion.div>

              <motion.div whileHover={{ x: 5 }} transition={{ duration: 0.2 }}>
                <Link to="/learning" className="group flex items-center gap-3 p-4 rounded-2xl hover:shadow-lg transition-all bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 border border-emerald-100 dark:border-emerald-900/50 hover:border-emerald-300 dark:hover:border-emerald-700">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md group-hover:shadow-lg group-hover:shadow-emerald-500/50 transition-all">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">Learning Modules</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Continue your lessons</div>
                  </div>
                  <motion.div 
                    className="text-emerald-600 dark:text-emerald-400"
                    animate={{ x: [0, 3, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }}
                  >
                    →
                  </motion.div>
                </Link>
              </motion.div>

              <motion.div whileHover={{ x: 5 }} transition={{ duration: 0.2 }}>
                <Link to="/projects" className="group flex items-center gap-3 p-4 rounded-2xl hover:shadow-lg transition-all bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/50 dark:to-amber-950/50 border border-orange-100 dark:border-orange-900/50 hover:border-orange-300 dark:hover:border-orange-700">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 shadow-md group-hover:shadow-lg group-hover:shadow-orange-500/50 transition-all">
                    <Target className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">Projects</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Build real-world databases</div>
                  </div>
                  <motion.div 
                    className="text-orange-600 dark:text-orange-400"
                    animate={{ x: [0, 3, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }}
                  >
                    →
                  </motion.div>
                </Link>
              </motion.div>
            </div>
          </motion.aside>
        </section>

        {/* Module Progress & Recent Queries */}
        <section className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.5 }} 
            className="rounded-3xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 shadow-xl p-6 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">Module Progress</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Track your learning journey</p>
              </div>
              <Link to="/learning" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors">View All →</Link>
            </div>

            {progress?.module_progress && progress.module_progress.length > 0 ? (
              <div className="flex flex-col gap-4">
                {progress.module_progress.slice(0, 6).map((module, index) => {
                  const pct = Math.round(module.progress_percentage || 0);
                  return (
                    <motion.div 
                      key={module.module_id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      className="group p-4 rounded-2xl bg-gradient-to-br from-gray-50 to-white dark:from-gray-900/50 dark:to-gray-800/50 border border-gray-200/50 dark:border-gray-700/50 hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-800 transition-all"
                    >
                      <div className="flex items-center gap-4 mb-3">
                        <motion.div 
                          whileHover={{ rotate: 360 }}
                          transition={{ duration: 0.5 }}
                          className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md group-hover:shadow-lg group-hover:shadow-indigo-500/50"
                        >
                          {module.module_title.charAt(0)}
                        </motion.div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-gray-900 dark:text-gray-100 truncate">{module.module_title}</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">{module.completed_lessons} / {module.total_lessons} lessons completed</div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold bg-gradient-to-br from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">{pct}%</div>
                        </div>
                      </div>

                      <div className="relative">
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden shadow-inner">
                          <motion.div
                            className="h-2.5 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-lg"
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 1, delay: 0.7 + index * 0.1, ease: "easeOut" }}
                          />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Start learning to track your progress.</p>
                <Link to="/learning" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-medium shadow-lg hover:shadow-xl transition-all">
                  <BookOpen className="w-4 h-4" />
                  Browse Modules
                </Link>
              </div>
            )}
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.6 }} 
            className="rounded-3xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 shadow-xl p-6 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">Recent Queries</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Your latest SQL executions</p>
              </div>
              <Link to="/sql-editor" className="text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors">SQL Editor →</Link>
            </div>

            {recentQueries && recentQueries.length > 0 ? (
              <div className="flex flex-col gap-4">
                {recentQueries.map((query, index) => (
                  <motion.div 
                    key={query.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                    className="group p-4 rounded-2xl bg-gradient-to-br from-gray-50 to-white dark:from-gray-900/50 dark:to-gray-800/50 border border-gray-200/50 dark:border-gray-700/50 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <motion.div 
                        whileHover={{ scale: 1.1, rotate: 360 }}
                        transition={{ duration: 0.3 }}
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold shadow-md ${
                          query.success 
                            ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white' 
                            : 'bg-gradient-to-br from-rose-500 to-red-600 text-white'
                        }`}
                      >
                        {query.success ? '✓' : '✗'}
                      </motion.div>
                      <div className="flex-1 flex items-center gap-2">
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-lg">{query.database_name}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">{query.execution_time}s</span>
                      </div>
                    </div>

                    <div className="relative">
                      <pre className="text-sm text-gray-800 dark:text-gray-100 whitespace-pre-wrap break-words font-mono bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-inner overflow-x-auto">{query.query}</pre>
                      <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 opacity-50" />
                    </div>

                    {!query.success && query.error_message && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-3 text-xs text-rose-700 dark:text-rose-300 bg-gradient-to-br from-rose-50 to-red-50 dark:from-rose-900/30 dark:to-red-900/30 p-3 rounded-xl border border-rose-200 dark:border-rose-800"
                      >
                        <span className="font-semibold">Error:</span> {query.error_message}
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30 flex items-center justify-center">
                  <Terminal className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">No queries executed yet.</p>
                <Link to="/sql-editor" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-medium shadow-lg hover:shadow-xl transition-all">
                  <Terminal className="w-4 h-4" />
                  Start Practicing
                </Link>
              </div>
            )}
          </motion.div>
        </section>

        {/* Enhanced footer note */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-12 mb-8 text-center"
        >
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 border border-indigo-100 dark:border-indigo-900/30 shadow-sm">
            <div className="w-2 h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 animate-pulse" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">Pro Tip:</span> Use the SQL Editor to test queries and they'll appear in Recent Queries
            </span>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
