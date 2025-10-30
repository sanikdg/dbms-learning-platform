import React, { useEffect, useState } from 'react';

export default function RoleDebugger() {
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const token = localStorage.getItem('token');
    setUserInfo({ user, hasToken: !!token });
  }, []);

  const handleRefresh = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('No token found. Please login.');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
        alert('User data refreshed! Reloading page...');
        window.location.reload();
      } else {
        alert('Failed to refresh user data');
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleClearAndLogout = () => {
    localStorage.clear();
    alert('Storage cleared! Redirecting to login...');
    window.location.href = '/login';
  };

  if (!userInfo) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      background: 'white',
      border: '2px solid #6366f1',
      borderRadius: '12px',
      padding: '16px',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      maxWidth: '300px',
      zIndex: 9999,
      fontSize: '12px'
    }}>
      <div style={{ fontWeight: 'bold', marginBottom: '8px', color: '#6366f1' }}>
        🔍 Role Debugger
      </div>
      
      <div style={{ marginBottom: '8px' }}>
        <strong>Username:</strong> {userInfo.user.username || 'N/A'}
      </div>
      
      <div style={{ marginBottom: '8px' }}>
        <strong>Role:</strong>{' '}
        <span style={{
          padding: '2px 8px',
          borderRadius: '4px',
          background: userInfo.user.role ? '#10b981' : '#ef4444',
          color: 'white',
          fontWeight: 'bold'
        }}>
          {userInfo.user.role || 'MISSING'}
        </span>
      </div>
      
      <div style={{ marginBottom: '8px' }}>
        <strong>Token:</strong> {userInfo.hasToken ? '✅' : '❌'}
      </div>
      
      <div style={{ marginBottom: '12px', fontSize: '10px', color: '#666' }}>
        Expected: {
          userInfo.user.role === 'admin' ? '/admin/dashboard' :
          userInfo.user.role === 'teacher' ? '/teacher/dashboard' :
          userInfo.user.role === 'student' ? '/dashboard' :
          'Unknown'
        }
      </div>
      
      <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
        <button
          onClick={handleRefresh}
          style={{
            padding: '8px',
            background: '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 'bold'
          }}
        >
          🔄 Refresh User Data
        </button>
        
        <button
          onClick={handleClearAndLogout}
          style={{
            padding: '8px',
            background: '#ef4444',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 'bold'
          }}
        >
          🗑️ Clear & Logout
        </button>
      </div>
    </div>
  );
}
