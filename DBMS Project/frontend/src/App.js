import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SQLEditor from './pages/SQLEditor';
import Learning from './pages/Learning';
import ModuleDetail from './pages/ModuleDetail';
import LessonDetail from './pages/LessonDetail';
import Projects from './pages/Projects';
import Games from './pages/Games';
import ChallengePlay from './pages/ChallengePlay';
import SchemaBuilder from './pages/SchemaBuilder';
import SQLPlayground from './pages/SQLPlayground';
import SchemaVisualizer from './components/SchemaVisualizer';
import InteractiveLesson from './components/InteractiveLesson';
import VisualQueryBuilder from './components/VisualQueryBuilder';
import ExternalResources from './pages/ExternalResources';
import IndexVisualizer from './components/IndexVisualizer';
import TeacherDashboard from './pages/TeacherDashboard';
import ModuleManagement from './pages/ModuleManagement';
import StudentProgress from './pages/StudentProgress';
import QueryExecutionTree from './pages/QueryExecutionTree';
import JoinVisualizer from './pages/JoinVisualizer';
import AdminDashboard from './pages/AdminDashboard';
import AdminUserManagement from './pages/AdminUserManagement';
import AdminLinkRequests from './pages/AdminLinkRequests';
import AdminAuditLogs from './pages/AdminAuditLogs';
import FindTeacher from './pages/FindTeacher';
import MyTeachers from './pages/MyTeachers';
import TeacherStudentList from './pages/TeacherStudentList';
import TeacherStudentDetail from './pages/TeacherStudentDetail';
import TeacherModules from './pages/TeacherModules';
import TeacherModuleEditor from './pages/TeacherModuleEditor';
import RoleDebugger from './components/RoleDebugger';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      const parsedUser = JSON.parse(savedUser);
      console.log('Loaded user from localStorage:', parsedUser);
      
      // If role is missing, fetch fresh user data from API
      if (!parsedUser.role) {
        console.log('Role missing, fetching fresh user data...');
        fetch('http://localhost:5000/api/auth/profile', {
          headers: { Authorization: `Bearer ${token}` }
        })
          .then(res => res.json())
          .then(data => {
            if (data.user) {
              console.log('Fresh user data:', data.user);
              localStorage.setItem('user', JSON.stringify(data.user));
              setUser(data.user);
            } else {
              setUser(parsedUser);
            }
            setLoading(false);
          })
          .catch(err => {
            console.error('Error fetching user profile:', err);
            setUser(parsedUser);
            setLoading(false);
          });
      } else {
        console.log('User role:', parsedUser.role);
        setUser(parsedUser);
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogin = (userData, token) => {
    console.log('=== LOGIN DEBUG ===');
    console.log('User data received:', userData);
    console.log('User role:', userData.role);
    console.log('Token:', token.substring(0, 20) + '...');
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    
    console.log('User saved to localStorage');
    console.log('Expected redirect:', 
      userData.role === 'admin' ? '/admin/dashboard' :
      userData.role === 'teacher' ? '/teacher/dashboard' :
      '/dashboard'
    );
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>;
  }

  return (
    <Router>
      <div className="App">
        <Navbar user={user} onLogout={handleLogout} />
        {user && <RoleDebugger />}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route 
            path="/login" 
            element={
              user ? (
                user.role === 'admin' ? <Navigate to="/admin/dashboard" /> :
                user.role === 'teacher' ? <Navigate to="/teacher/dashboard" /> : 
                <Navigate to="/dashboard" />
              ) : <Login onLogin={handleLogin} />
            } 
          />
          <Route 
            path="/register" 
            element={
              user ? (
                user.role === 'admin' ? <Navigate to="/admin/dashboard" /> :
                user.role === 'teacher' ? <Navigate to="/teacher/dashboard" /> : 
                <Navigate to="/dashboard" />
              ) : <Register onLogin={handleLogin} />
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              user ? (
                user.role === 'admin' ? <Navigate to="/admin/dashboard" /> :
                user.role === 'teacher' ? <Navigate to="/teacher/dashboard" /> : 
                <Dashboard user={user} />
              ) : <Navigate to="/login" />
            } 
          />
          <Route 
            path="/sql-editor" 
            element={user ? <SQLEditor /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/learning" 
            element={user ? <Learning /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/learning/module/:moduleId" 
            element={user ? <ModuleDetail /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/learning/lesson/:lessonId" 
            element={user ? <LessonDetail /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/projects" 
            element={user ? <Projects /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/games" 
            element={user ? <Games /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/games/challenge/:challengeId" 
            element={user ? <ChallengePlay /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/schema-builder" 
            element={user ? <SchemaBuilder /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/learning/playground" 
            element={user ? <SQLPlayground /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/learning/schema-viz" 
            element={user ? <SchemaVisualizer /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/learning/interactive" 
            element={user ? <InteractiveLesson /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/learning/query-builder" 
            element={user ? <VisualQueryBuilder /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/learning/resources" 
            element={user ? <ExternalResources /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/learning/index-visualizer" 
            element={user ? <IndexVisualizer /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/query-tree" 
            element={user ? <QueryExecutionTree /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/join-visualizer" 
            element={user ? <JoinVisualizer /> : <Navigate to="/login" />} 
          />

          {/* Student Routes */}
          <Route 
            path="/find-teacher" 
            element={user?.role === 'student' ? <FindTeacher /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/my-teachers" 
            element={user?.role === 'student' ? <MyTeachers /> : <Navigate to="/login" />} 
          />
          
          {/* Teacher Routes */}
          <Route 
            path="/teacher/dashboard" 
            element={user?.role === 'teacher' ? <TeacherDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/teacher/students" 
            element={user?.role === 'teacher' ? <TeacherStudentList /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/teacher/student/:studentId" 
            element={user?.role === 'teacher' ? <TeacherStudentDetail /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/teacher/modules" 
            element={user?.role === 'teacher' ? <TeacherModules /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/teacher/modules/:moduleId/edit" 
            element={user?.role === 'teacher' ? <TeacherModuleEditor /> : <Navigate to="/login" />} 
          />

          {/* Admin Routes */}
          <Route 
            path="/admin/dashboard" 
            element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/users" 
            element={user?.role === 'admin' ? <AdminUserManagement /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/link-requests" 
            element={user?.role === 'admin' ? <AdminLinkRequests /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/audit-logs" 
            element={user?.role === 'admin' ? <AdminAuditLogs /> : <Navigate to="/login" />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
