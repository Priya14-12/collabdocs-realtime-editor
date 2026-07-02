const Document = require('../models/Document');

// roomUsers: { roomId -> Map<socketId, username> }
const roomUsers = new Map();

// saveTimers: { roomId -> NodeJS.Timeout }
const saveTimers = new Map();

const debounceDelay = 500;

const saveToDatabase = async (roomId, content) => {
  try {
    await Document.findOneAndUpdate(
      { roomId },
      { content, updatedAt: new Date() },
      { upsert: true, new: true }
    );
  } catch (error) {
    console.error(`Failed to save document [${roomId}]:`, error.message);
  }
};

const scheduleSave = (roomId, content) => {
  if (saveTimers.has(roomId)) {
    clearTimeout(saveTimers.get(roomId));
  }
  const timer = setTimeout(() => {
    saveToDatabase(roomId, content);
    saveTimers.delete(roomId);
  }, debounceDelay);
  saveTimers.set(roomId, timer);
};

const getUsersInRoom = (roomId) => {
  if (!roomUsers.has(roomId)) return [];
  return Array.from(roomUsers.get(roomId).values());
};

const handleSocketEvents = (io, socket) => {
  // ── join-room ──────────────────────────────────────────────────────────────
  socket.on('join-room', async ({ roomId, username }) => {
    if (!roomId || !username) return;

    socket.join(roomId);
    socket.data.roomId = roomId;
    socket.data.username = username;

    if (!roomUsers.has(roomId)) {
      roomUsers.set(roomId, new Map());
    }
    roomUsers.get(roomId).set(socket.id, username);

    // Load or create document from MongoDB
    let document;
    try {
      document = await Document.findOne({ roomId });
      if (!document) {
        document = await Document.create({ roomId, content: '' });
      }
    } catch (error) {
      console.error('join-room DB error:', error.message);
      document = { content: '' };
    }

    // Send current document content only to the joining socket
    socket.emit('load-document', {
      content: document.content,
      roomId,
    });

    const users = getUsersInRoom(roomId);

    // Notify everyone in the room (including the joiner) of the updated user list
    io.to(roomId).emit('user-joined', {
      username,
      users,
      userCount: users.length,
    });

    console.log(`${username} joined room ${roomId} — ${users.length} user(s) online`);
  });

  // ── document-change ────────────────────────────────────────────────────────
  socket.on('document-change', ({ roomId, content }) => {
    if (!roomId) return;

    // Broadcast the change to everyone else in the room
    socket.to(roomId).emit('receive-change', { content });

    // Debounced save to MongoDB
    scheduleSave(roomId, content);
  });

  // ── typing-start ───────────────────────────────────────────────────────────
  socket.on('typing-start', ({ roomId, username }) => {
    if (!roomId || !username) return;
    socket.to(roomId).emit('typing-start', { username });
  });

  // ── typing-stop ────────────────────────────────────────────────────────────
  socket.on('typing-stop', ({ roomId, username }) => {
    if (!roomId || !username) return;
    socket.to(roomId).emit('typing-stop', { username });
  });

  // ── disconnect ─────────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    const { roomId, username } = socket.data;
    if (!roomId || !username) return;

    if (roomUsers.has(roomId)) {
      roomUsers.get(roomId).delete(socket.id);
      if (roomUsers.get(roomId).size === 0) {
        roomUsers.delete(roomId);
      }
    }

    const users = getUsersInRoom(roomId);

    io.to(roomId).emit('user-left', {
      username,
      users,
      userCount: users.length,
    });

    console.log(`${username} left room ${roomId} — ${users.length} user(s) online`);
  });
};

module.exports = { handleSocketEvents };
