const express = require('express');
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const appEvents = require('../services/events');

const router = express.Router();
router.use(authenticateToken); // Every notes route requires a valid JWT.

// Get only the logged-in user's notes.
router.get('/', async (req, res) => {
  const notes = await getDB().collection('notes')
    .find({ ownerId: req.user.userId }).sort({ createdAt: -1 }).toArray();
  res.json(notes);
});

// Create a note.
router.post('/', async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ message: 'Title and content are required' });

  const note = {
    title,
    content,
    ownerId: req.user.userId,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  const result = await getDB().collection('notes').insertOne(note);
  appEvents.emit('noteCreated', note);
  res.status(201).json({ message: 'Note created', note: { ...note, _id: result.insertedId } });
});

// Update a note owned by the logged-in user.
router.put('/:id', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid note ID' });
  const { title, content } = req.body;
  const result = await getDB().collection('notes').findOneAndUpdate(
    { _id: new ObjectId(req.params.id), ownerId: req.user.userId },
    { $set: { title, content, updatedAt: new Date() } },
    { returnDocument: 'after' }
  );
  if (!result) return res.status(404).json({ message: 'Note not found' });
  res.json({ message: 'Note updated', note: result });
});

// Delete a note owned by the logged-in user.
router.delete('/:id', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid note ID' });
  const result = await getDB().collection('notes').deleteOne({
    _id: new ObjectId(req.params.id),
    ownerId: req.user.userId
  });
  if (result.deletedCount === 0) return res.status(404).json({ message: 'Note not found' });
  res.json({ message: 'Note deleted successfully' });
});

module.exports = router;
