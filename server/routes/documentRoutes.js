const express = require('express');
const router = express.Router();
const { getDocument, saveDocument } = require('../controllers/documentController');

// GET /api/documents/:roomId  — fetch or create a document by room ID
router.get('/:roomId', getDocument);

// POST /api/documents/:roomId — save document content
router.post('/:roomId', saveDocument);

module.exports = router;
