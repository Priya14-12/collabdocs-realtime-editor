import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { getSocket, disconnectSocket } from '../services/socketService';
import { fetchDocument } from '../services/documentService';
import UsersSidebar from '../components/UsersSidebar';
import Notification from '../components/Notification';
import ThemeToggle from '../components/ThemeToggle';
import './EditorPage.css';

const TYPING_TIMEOUT = 1500;

const EditorPage = () => {
  const { roomId }   = useParams();
  const location     = useLocation();
  const navigate     = useNavigate();

  const [username]          = useState(() => {
    const fromNav = location.state?.username;
    if (fromNav) {
      sessionStorage.setItem(`collab-username-${roomId}`, fromNav);
      return fromNav;
    }
    return sessionStorage.getItem(`collab-username-${roomId}`) || 'Anonymous';
  });

  const [content, setContent]           = useState('');
  const [users, setUsers]               = useState([]);
  const [typingUsers, setTypingUsers]   = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [connected, setConnected]       = useState(false);
  const [loading, setLoading]           = useState(true);
  const [wordCount, setWordCount]       = useState(0);
  const [charCount, setCharCount]       = useState(0);
  const [lastSaved, setLastSaved]       = useState(null);
  const [sidebarOpen, setSidebarOpen]   = useState(false);

  const socketRef       = useRef(null);
  const typingTimerRef  = useRef(null);
  const isTypingRef     = useRef(false);
  const notifCounterRef = useRef(0);
  const textareaRef     = useRef(null);

  // ── Notification helper ──────────────────────────────────────────────────
  const addNotification = useCallback((message, type) => {
    const id = ++notifCounterRef.current;
    setNotifications((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 3500);
  }, []);

  // ── Stats updater ────────────────────────────────────────────────────────
  const updateStats = useCallback((text) => {
    setCharCount(text.length);
    const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
    setWordCount(words);
  }, []);

  // ── Socket setup ─────────────────────────────────────────────────────────
  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join-room', { roomId, username });
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    // Load document content sent only to this socket on join
    socket.on('load-document', ({ content: savedContent }) => {
      setContent(savedContent);
      updateStats(savedContent);
      setLoading(false);
    });

    // Receive changes broadcast from other users
    socket.on('receive-change', ({ content: newContent }) => {
      setContent(newContent);
      updateStats(newContent);
      setLastSaved(new Date());
    });

    // User joined — update user list
    socket.on('user-joined', ({ username: joinedUser, users: updatedUsers }) => {
      setUsers(updatedUsers);
      if (joinedUser !== username) {
        addNotification(`${joinedUser} joined the room`, 'join');
      }
    });

    // User left — update user list
    socket.on('user-left', ({ username: leftUser, users: updatedUsers }) => {
      setUsers(updatedUsers);
      setTypingUsers((prev) => prev.filter((u) => u !== leftUser));
      addNotification(`${leftUser} left the room`, 'leave');
    });

    // Typing indicators
    socket.on('typing-start', ({ username: typingUser }) => {
      setTypingUsers((prev) =>
        prev.includes(typingUser) ? prev : [...prev, typingUser]
      );
    });

    socket.on('typing-stop', ({ username: stoppedUser }) => {
      setTypingUsers((prev) => prev.filter((u) => u !== stoppedUser));
    });

    // If socket already connected (reconnect scenario), emit join immediately
    if (socket.connected) {
      setConnected(true);
      socket.emit('join-room', { roomId, username });
    }

    return () => {
      // Stop typing before leaving
      if (isTypingRef.current) {
        socket.emit('typing-stop', { roomId, username });
      }
      socket.off('connect');
      socket.off('disconnect');
      socket.off('load-document');
      socket.off('receive-change');
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('typing-start');
      socket.off('typing-stop');
      disconnectSocket();
    };
  }, [roomId, username, addNotification, updateStats]);

  // ── Fallback REST load (if socket slow) ─────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (loading) {
        try {
          const doc = await fetchDocument(roomId);
          setContent(doc.content);
          updateStats(doc.content);
        } catch {
          // Socket will handle it
        } finally {
          setLoading(false);
        }
      }
    }, 4000);
    return () => clearTimeout(timer);
  }, [roomId, loading, updateStats]);

  // ── Handle text change ───────────────────────────────────────────────────
  const handleChange = useCallback((e) => {
    const newContent = e.target.value;
    setContent(newContent);
    updateStats(newContent);
    setLastSaved(new Date());

    const socket = socketRef.current;
    if (!socket) return;

    // Emit document change
    socket.emit('document-change', { roomId, content: newContent });

    // Typing indicator
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.emit('typing-start', { roomId, username });
    }

    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      isTypingRef.current = false;
      socket.emit('typing-stop', { roomId, username });
    }, TYPING_TIMEOUT);
  }, [roomId, username, updateStats]);

  // ── Handle leave room ────────────────────────────────────────────────────
  const handleLeave = () => {
    navigate('/');
  };

  // ── Format last saved ────────────────────────────────────────────────────
  const formatSaved = (date) => {
    if (!date) return null;
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 5)  return 'just now';
    if (diff < 60) return `${diff}s ago`;
    return `${Math.floor(diff / 60)}m ago`;
  };

  if (loading) {
    return (
      <div className="editor-loading">
        <div className="loading-spinner" />
        <p>Connecting to room <strong>{roomId}</strong>…</p>
      </div>
    );
  }

  return (
    <div className="editor-page">
      {/* Background orbs */}
      <div className="orb orb-editor-1" />
      <div className="orb orb-editor-2" />

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="editor-header glass-card">
        <div className="editor-header-left">
          <button className="btn btn-ghost btn-icon" onClick={handleLeave} title="Leave room">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5"  y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
          <div className="header-logo">
            <div className="logo-icon-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <span className="header-app-name">CollabDocs</span>
          </div>
        </div>

        <div className="editor-header-center">
          <div className="room-info">
            <span className="room-id-display">{roomId}</span>
            <span className={`conn-status ${connected ? 'connected' : 'disconnected'}`}>
              <span className="conn-dot" />
              {connected ? 'Live' : 'Reconnecting…'}
            </span>
          </div>
        </div>

        <div className="editor-header-right">
          <div className="user-chip">
            <div className="user-chip-avatar">{username.charAt(0).toUpperCase()}</div>
            <span className="user-chip-name">{username}</span>
          </div>
          <div className="online-count-chip">
            <span className="online-dot-sm" />
            {users.length}
          </div>
          <button
            className="btn btn-ghost btn-icon sidebar-toggle"
            onClick={() => setSidebarOpen((o) => !o)}
            title="Toggle users panel"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="6"  x2="21" y2="6"  />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div className="editor-body">
        {/* Textarea area */}
        <div className="editor-main">
          <div className="editor-toolbar glass-card">
            <div className="toolbar-stats">
              <span>{wordCount} {wordCount === 1 ? 'word' : 'words'}</span>
              <span className="stat-divider">·</span>
              <span>{charCount} {charCount === 1 ? 'char' : 'chars'}</span>
              {lastSaved && (
                <>
                  <span className="stat-divider">·</span>
                  <span className="save-status">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                      <polyline points="17 21 17 13 7 13 7 21" />
                      <polyline points="7 3 7 8 15 8" />
                    </svg>
                    Saved {formatSaved(lastSaved)}
                  </span>
                </>
              )}
            </div>
            <div className="toolbar-typing">
              {typingUsers.filter((u) => u !== username).length > 0 && (
                <span className="toolbar-typing-text">
                  <span className="typing-dots">
                    <span /><span /><span />
                  </span>
                  {typingUsers.filter((u) => u !== username).length === 1
                    ? `${typingUsers.filter((u) => u !== username)[0]} is typing`
                    : `${typingUsers.filter((u) => u !== username).length} people typing`}
                </span>
              )}
            </div>
          </div>

          <div className="textarea-wrapper glass-card">
            <textarea
              ref={textareaRef}
              className="collab-textarea"
              value={content}
              onChange={handleChange}
              placeholder="Start typing… your changes sync instantly with everyone in this room."
              spellCheck
              autoFocus
            />
          </div>
        </div>

        {/* Sidebar — always visible on desktop, toggled on mobile */}
        <div className={`sidebar-wrapper ${sidebarOpen ? 'sidebar-open' : ''}`}>
          <UsersSidebar
            users={users}
            typingUsers={typingUsers}
            roomId={roomId}
            currentUser={username}
          />
        </div>
      </div>

      {/* Notifications */}
      <Notification notifications={notifications} />
    </div>
  );
};

export default EditorPage;
