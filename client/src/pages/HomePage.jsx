import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import './HomePage.css';

const generateRoomId = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    if (i === 4) result += '-';
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const HomePage = () => {
  const navigate = useNavigate();

  const [username, setUsername]     = useState('');
  const [joinRoomId, setJoinRoomId] = useState('');
  const [activeTab, setActiveTab]   = useState('create');
  const [error, setError]           = useState('');

  const validate = (roomId) => {
    if (!username.trim()) {
      setError('Please enter your name.');
      return false;
    }
    if (!roomId.trim()) {
      setError('Room code cannot be empty.');
      return false;
    }
    return true;
  };

  const handleCreate = () => {
    const roomId = generateRoomId();
    if (!validate(roomId)) return;
    navigate(`/editor/${roomId}`, { state: { username: username.trim() } });
  };

  const handleJoin = () => {
    const roomId = joinRoomId.trim().toUpperCase();
    if (!validate(roomId)) return;
    navigate(`/editor/${roomId}`, { state: { username: username.trim() } });
  };

  const clearError = () => setError('');

  return (
    <div className="home-page">
      {/* Background orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Header */}
      <header className="home-header">
        <div className="home-logo">
          <div className="logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <span className="logo-text">CollabDocs</span>
        </div>
        <ThemeToggle />
      </header>

      {/* Hero */}
      <main className="home-main">
        <div className="hero-text fade-in">
          <div className="hero-badge">
            <span className="live-dot" />
            Real-Time Collaboration
          </div>
          <h1 className="hero-title">
            Write Together,<br />
            <span className="hero-gradient">Instantly.</span>
          </h1>
          <p className="hero-subtitle">
            Create a room, share the code, and collaborate on documents
            with your team in real time — no account needed.
          </p>
        </div>

        {/* Card */}
        <div className="home-card glass-card fade-in">
          {/* Name input */}
          <div className="form-group">
            <label className="form-label" htmlFor="username">Your Name</label>
            <input
              id="username"
              className="input-field"
              type="text"
              placeholder="Enter your display name"
              value={username}
              onChange={(e) => { setUsername(e.target.value); clearError(); }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') activeTab === 'create' ? handleCreate() : handleJoin();
              }}
              maxLength={30}
              autoFocus
            />
          </div>

          {/* Tabs */}
          <div className="tabs">
            <button
              className={`tab-btn ${activeTab === 'create' ? 'active' : ''}`}
              onClick={() => { setActiveTab('create'); clearError(); }}
            >
              Create Room
            </button>
            <button
              className={`tab-btn ${activeTab === 'join' ? 'active' : ''}`}
              onClick={() => { setActiveTab('join'); clearError(); }}
            >
              Join Room
            </button>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {activeTab === 'create' ? (
              <div className="tab-panel fade-in">
                <p className="tab-description">
                  A unique room code will be generated for you to share with collaborators.
                </p>
                <button
                  className="btn btn-primary btn-full"
                  onClick={handleCreate}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5"  y1="12" x2="19" y2="12" />
                  </svg>
                  Create New Room
                </button>
              </div>
            ) : (
              <div className="tab-panel fade-in">
                <div className="form-group">
                  <label className="form-label" htmlFor="room-code">Room Code</label>
                  <input
                    id="room-code"
                    className="input-field input-mono"
                    type="text"
                    placeholder="e.g. ABCD-1234"
                    value={joinRoomId}
                    onChange={(e) => { setJoinRoomId(e.target.value.toUpperCase()); clearError(); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleJoin(); }}
                    maxLength={9}
                  />
                </div>
                <button
                  className="btn btn-primary btn-full"
                  onClick={handleJoin}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                    <polyline points="10 17 15 12 10 7" />
                    <line x1="15" y1="12" x2="3" y2="12" />
                  </svg>
                  Join Room
                </button>
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="error-msg fade-in">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}
        </div>

        {/* Feature pills */}
        <div className="features fade-in">
          {[
            { icon: '⚡', label: 'Instant sync' },
            { icon: '👥', label: 'Multi-user' },
            { icon: '💾', label: 'Auto-saved' },
            { icon: '🔒', label: 'No login' },
          ].map((f) => (
            <div key={f.label} className="feature-pill glass-card">
              <span>{f.icon}</span>
              <span>{f.label}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default HomePage;
