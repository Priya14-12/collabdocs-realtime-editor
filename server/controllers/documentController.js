const Document = require('../models/Document');

const getDocument = async (req, res) => {
  try {
    const { roomId } = req.params;

    if (!roomId || roomId.trim() === '') {
      return res.status(400).json({ error: 'Room ID is required' });
    }

    let document = await Document.findOne({ roomId: roomId.trim() });

    if (!document) {
      document = await Document.create({ roomId: roomId.trim(), content: '' });
    }

    return res.status(200).json({
      roomId: document.roomId,
      content: document.content,
      updatedAt: document.updatedAt,
    });
  } catch (error) {
    console.error('getDocument error:', error.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const saveDocument = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { content } = req.body;

    if (!roomId || roomId.trim() === '') {
      return res.status(400).json({ error: 'Room ID is required' });
    }

    if (content === undefined) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const document = await Document.findOneAndUpdate(
      { roomId: roomId.trim() },
      { content, updatedAt: new Date() },
      { new: true, upsert: true }
    );

    return res.status(200).json({
      roomId: document.roomId,
      content: document.content,
      updatedAt: document.updatedAt,
    });
  } catch (error) {
    console.error('saveDocument error:', error.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { getDocument, saveDocument };
