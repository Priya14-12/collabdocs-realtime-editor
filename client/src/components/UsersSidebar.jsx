import React from 'react';
import './UsersSidebar.css';

const UsersSidebar = ({ users, typingUsers, roomId, currentUser }) => {
  const onlineCount = users.length;

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomId).catch(() => {});
  };

  return (
    <aside className="users-sidebar glass-card">
      {/* Room Info */}
      <div className="sidebar-section">
        <p className="sidebar-label">Room Code</p>
        <div className="room-code-box" onClick={copyRoomCode} title="Click to copy">
          <span className="room-code-text">{roomId}</span>
          <svg className="copy-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        </div>
      </div>

      <div className="sidebar-divider" />

      {/* Online Count */}
      <div className="sidebar-section">
        <div className="online-header">
          <p className="sidebar-label">Online</p>
          <span className="online-badge">{onlineCount}</span>
        </div>

        {/* Users List */}
        <ul className="users-list">
          {users.map((username, idx) => {
            const isYou = username === currentUser;
            const isTyping = typingUsers.includes(username);
            const initial = username.charAt(0).toUpperCase();
            const colorIndex = username
              .split('')
              .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % avatarColors.length;

            return (
              <li key={`${username}-${idx}`} className="user-item slide-in">
                <div
                  className="user-avatar"
                  style={{ background: avatarColors[colorIndex] }}
                >
                  {initial}
                  <span className="online-dot" />
                </div>
                <div className="user-info">
                  <span className="user-name">
                    {username}
                    {isYou && <span className="you-badge">you</span>}
                  </span>
                  {isTyping && (
                    <span className="typing-label">
                      <span className="typing-dots">
                        <span /><span /><span />
                      </span>
                      typing
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {users.length === 0 && (
          <p className="no-users">No users online</p>
        )}
      </div>

      {/* Global typing indicator */}
      {typingUsers.filter((u) => u !== currentUser).length > 0 && (
        <>
          <div className="sidebar-divider" />
          <div className="sidebar-section">
            <div className="global-typing">
              <span className="typing-dots">
                <span /><span /><span />
              </span>
              <span className="global-typing-text">
                {typingUsers.filter((u) => u !== currentUser).length === 1
                  ? `${typingUsers.filter((u) => u !== currentUser)[0]} is typing…`
                  : `${typingUsers.filter((u) => u !== currentUser).length} people are typing…`}
              </span>
            </div>
          </div>
        </>
      )}
    </aside>
  );
};

const avatarColors = [
  'linear-gradient(135deg, #6366f1, #8b5cf6)',
  'linear-gradient(135deg, #06b6d4, #3b82f6)',
  'linear-gradient(135deg, #10b981, #059669)',
  'linear-gradient(135deg, #f59e0b, #ef4444)',
  'linear-gradient(135deg, #ec4899, #8b5cf6)',
  'linear-gradient(135deg, #14b8a6, #6366f1)',
  'linear-gradient(135deg, #f97316, #ef4444)',
  'linear-gradient(135deg, #84cc16, #10b981)',
];

export default UsersSidebar;
