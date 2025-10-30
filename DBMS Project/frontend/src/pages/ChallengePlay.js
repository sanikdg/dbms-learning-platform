import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import axios from 'axios';
import './ChallengePlay.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function ChallengePlay() {
  const { challengeId } = useParams();
  const navigate = useNavigate();
  
  const [challenge, setChallenge] = useState(null);
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [hints, setHints] = useState([]);
  const [hintsUsed, setHintsUsed] = useState(0);

  useEffect(() => {
    fetchChallenge();
  }, [challengeId]);

  useEffect(() => {
    let interval;
    if (timerActive) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const fetchChallenge = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/game/challenges/${challengeId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setChallenge(response.data.challenge);
      setTimerActive(true);
    } catch (error) {
      console.error('Error fetching challenge:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!query.trim()) {
      alert('Please write a query first!');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/game/challenges/${challengeId}/submit`,
        {
          query: query,
          time_taken: timer
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setResult(response.data);
      setTimerActive(false);
    } catch (error) {
      console.error('Error submitting challenge:', error);
      setResult({
        correct: false,
        message: error.response?.data?.error || 'Submission failed'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGetHint = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/game/challenges/${challengeId}/hint`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setHints([...hints, response.data.hint]);
      setHintsUsed(response.data.hints_used);
    } catch (error) {
      alert(error.response?.data?.error || 'No more hints available');
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  if (!challenge) {
    return <div className="error-message">Challenge not found</div>;
  }

  return (
    <div className="challenge-play-page">
      {/* Header */}
      <div className="challenge-header-section">
        <button className="back-btn" onClick={() => navigate('/games')}>
          ← Back to Games
        </button>
        
        <div className="challenge-info">
          <h1 className="challenge-title">{challenge.title}</h1>
          <div className="challenge-meta">
            <span className="difficulty-badge" style={{ 
              backgroundColor: challenge.difficulty === 'easy' ? '#4ade80' : 
                             challenge.difficulty === 'medium' ? '#fbbf24' :
                             challenge.difficulty === 'hard' ? '#f87171' : '#a855f7'
            }}>
              {challenge.difficulty}
            </span>
            <span className="points-badge">💎 {challenge.points} points</span>
            {challenge.time_limit && (
              <span className="time-badge">
                ⏱️ Time Limit: {Math.floor(challenge.time_limit / 60)}m
              </span>
            )}
          </div>
        </div>

        <div className="timer-display">
          <div className="timer-label">Time Elapsed</div>
          <div className="timer-value">{formatTime(timer)}</div>
        </div>
      </div>

      {/* Story Section */}
      {challenge.story && (
        <div className="story-section">
          <div className="story-icon">📖</div>
          <div className="story-content">
            <h3>The Story</h3>
            <p>{challenge.story}</p>
          </div>
        </div>
      )}

      {/* Question Section */}
      <div className="question-section">
        <h3>🎯 Your Mission</h3>
        <p className="question-text">{challenge.question}</p>
        <div className="database-info">
          <span className="db-label">Database:</span>
          <span className="db-name">{challenge.database_name}</span>
        </div>
      </div>

      {/* Hints Section */}
      <div className="hints-section">
        <button className="hint-btn" onClick={handleGetHint}>
          💡 Get Hint ({hintsUsed}/{challenge.hints?.length || 0})
        </button>
        
        {hints.length > 0 && (
          <div className="hints-list">
            {hints.map((hint, index) => (
              <div key={index} className="hint-item">
                <span className="hint-number">Hint {index + 1}:</span>
                <span className="hint-text">{hint}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SQL Editor */}
      <div className="editor-section">
        <div className="editor-header">
          <h3>✍️ Write Your SQL Query</h3>
          <button 
            className="submit-btn"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : '🚀 Submit Solution'}
          </button>
        </div>
        
        <div className="editor-wrapper">
          <Editor
            height="300px"
            defaultLanguage="sql"
            value={query}
            onChange={(value) => setQuery(value || '')}
            theme="vs-dark"
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
            }}
          />
        </div>
      </div>

      {/* Result Section */}
      {result && (
        <div className={`result-section ${result.correct ? 'success' : 'error'}`}>
          <div className="result-icon">
            {result.correct ? '🎉' : '❌'}
          </div>
          <div className="result-content">
            <h3>{result.correct ? 'Congratulations!' : 'Not Quite Right'}</h3>
            <p className="result-message">{result.message}</p>
            
            {result.correct && (
              <div className="score-display">
                <div className="score-item">
                  <span className="score-label">Points Earned:</span>
                  <span className="score-value">{result.score}</span>
                </div>
                <div className="score-item">
                  <span className="score-label">Time Taken:</span>
                  <span className="score-value">{formatTime(timer)}</span>
                </div>
              </div>
            )}

            {result.correct ? (
              <div className="result-actions">
                <button className="btn btn-primary" onClick={() => navigate('/games')}>
                  🏆 Back to Challenges
                </button>
                <button className="btn btn-secondary" onClick={() => window.location.reload()}>
                  🔄 Try Again for Better Score
                </button>
              </div>
            ) : (
              <div className="result-actions">
                <button className="btn btn-primary" onClick={() => setResult(null)}>
                  🔄 Try Again
                </button>
                <button className="btn btn-secondary" onClick={handleGetHint}>
                  💡 Get a Hint
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ChallengePlay;
