import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Games.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function Games() {
  const [challenges, setChallenges] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedType, setSelectedType] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [selectedType, selectedDifficulty]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      console.log('Fetching game data...');

      // Fetch challenges
      let url = `${API_URL}/game/challenges`;
      const params = new URLSearchParams();
      if (selectedType !== 'all') params.append('game_type', selectedType);
      if (selectedDifficulty !== 'all') params.append('difficulty', selectedDifficulty);
      if (params.toString()) url += `?${params.toString()}`;

      console.log('Challenges URL:', url);

      const [challengesRes, statsRes] = await Promise.all([
        axios.get(url, { headers }),
        axios.get(`${API_URL}/game/my-stats`, { headers })
      ]);

      console.log('Challenges received:', challengesRes.data.challenges);
      console.log('Stats received:', statsRes.data);

      setChallenges(challengesRes.data.challenges);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching game data:', error);
      console.error('Error details:', error.response?.data);
      // Set empty data on error so page still renders
      setChallenges([]);
      setStats({
        user: { total_points: 0, level: 1, rank: 'Beginner', current_streak: 0 },
        completed_challenges: 0,
        total_challenges: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const getGameTypeIcon = (type) => {
    const icons = {
      sql_quest: '🏰',
      detective: '🔍',
      speed_challenge: '⚡',
      battle: '⚔️'
    };
    return icons[type] || '🎮';
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      easy: '#4ade80',
      medium: '#fbbf24',
      hard: '#f87171',
      expert: '#a855f7'
    };
    return colors[difficulty] || '#6b7280';
  };

  const getDifficultyLabel = (difficulty) => {
    return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="games-page">
      {/* Hero Section */}
      <div className="games-hero">
        <div className="hero-content">
          <h1 className="hero-title">🎮 SQL Game Arena</h1>
          <p className="hero-subtitle">Master SQL through exciting challenges and adventures!</p>
          
          {stats && (
            <div className="hero-stats">
              <div className="stat-card">
                <div className="stat-icon">🏆</div>
                <div className="stat-info">
                  <div className="stat-value">{stats.user.total_points}</div>
                  <div className="stat-label">Total Points</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⭐</div>
                <div className="stat-info">
                  <div className="stat-value">Level {stats.user.level}</div>
                  <div className="stat-label">{stats.user.rank}</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🔥</div>
                <div className="stat-info">
                  <div className="stat-value">{stats.user.current_streak}</div>
                  <div className="stat-label">Day Streak</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-info">
                  <div className="stat-value">{stats.completed_challenges}/{stats.total_challenges}</div>
                  <div className="stat-label">Completed</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Links */}
      <div className="quick-links">
        <Link to="/games/leaderboard" className="quick-link-card">
          <span className="quick-link-icon">🏅</span>
          <span className="quick-link-text">Leaderboard</span>
        </Link>
        <Link to="/games/achievements" className="quick-link-card">
          <span className="quick-link-icon">🎖️</span>
          <span className="quick-link-text">Achievements</span>
        </Link>
        <Link to="/games/daily" className="quick-link-card">
          <span className="quick-link-icon">📅</span>
          <span className="quick-link-text">Daily Challenge</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filter-group">
          <label>Game Type:</label>
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${selectedType === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedType('all')}
            >
              All
            </button>
            <button 
              className={`filter-btn ${selectedType === 'sql_quest' ? 'active' : ''}`}
              onClick={() => setSelectedType('sql_quest')}
            >
              🏰 Quest
            </button>
            <button 
              className={`filter-btn ${selectedType === 'detective' ? 'active' : ''}`}
              onClick={() => setSelectedType('detective')}
            >
              🔍 Detective
            </button>
            <button 
              className={`filter-btn ${selectedType === 'speed_challenge' ? 'active' : ''}`}
              onClick={() => setSelectedType('speed_challenge')}
            >
              ⚡ Speed
            </button>
            <button 
              className={`filter-btn ${selectedType === 'battle' ? 'active' : ''}`}
              onClick={() => setSelectedType('battle')}
            >
              ⚔️ Battle
            </button>
          </div>
        </div>

        <div className="filter-group">
          <label>Difficulty:</label>
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${selectedDifficulty === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedDifficulty('all')}
            >
              All
            </button>
            <button 
              className={`filter-btn ${selectedDifficulty === 'easy' ? 'active' : ''}`}
              onClick={() => setSelectedDifficulty('easy')}
            >
              Easy
            </button>
            <button 
              className={`filter-btn ${selectedDifficulty === 'medium' ? 'active' : ''}`}
              onClick={() => setSelectedDifficulty('medium')}
            >
              Medium
            </button>
            <button 
              className={`filter-btn ${selectedDifficulty === 'hard' ? 'active' : ''}`}
              onClick={() => setSelectedDifficulty('hard')}
            >
              Hard
            </button>
            <button 
              className={`filter-btn ${selectedDifficulty === 'expert' ? 'active' : ''}`}
              onClick={() => setSelectedDifficulty('expert')}
            >
              Expert
            </button>
          </div>
        </div>
      </div>

      {/* Challenges Grid */}
      <div className="challenges-grid">
        {challenges.map((challenge) => (
          <Link 
            key={challenge.id} 
            to={`/games/challenge/${challenge.id}`}
            className="challenge-card"
          >
            <div className="challenge-header">
              <span className="challenge-icon">{getGameTypeIcon(challenge.game_type)}</span>
              <span 
                className="challenge-difficulty"
                style={{ backgroundColor: getDifficultyColor(challenge.difficulty) }}
              >
                {getDifficultyLabel(challenge.difficulty)}
              </span>
            </div>
            
            <h3 className="challenge-title">{challenge.title}</h3>
            <p className="challenge-description">{challenge.description}</p>
            
            <div className="challenge-footer">
              <div className="challenge-points">
                <span className="points-icon">💎</span>
                <span className="points-value">{challenge.points} pts</span>
              </div>
              {challenge.time_limit && (
                <div className="challenge-time">
                  <span className="time-icon">⏱️</span>
                  <span className="time-value">{Math.floor(challenge.time_limit / 60)}m</span>
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {challenges.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🎮</div>
          <h3>No challenges found</h3>
          <p>Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
}

export default Games;
