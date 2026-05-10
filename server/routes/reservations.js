const express = require('express');
const db = require('../db/database');
const { authenticate, requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.post('/', authenticate, (req, res) => {
  const { property_id, card } = req.body;
  const card_last4 = card ? card.slice(-4) : null;

  db.run(
    `INSERT INTO reservations (property_id, user_id, card_last4) VALUES (?, ?, ?)`,
    [property_id, req.user.id, card_last4],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, id: this.lastID });
    }
  );
});

router.get('/', authenticate, (req, res) => {
  db.all(`
    SELECT r.*, p.title as property_title 
    FROM reservations r 
    JOIN properties p ON r.property_id = p.id 
    WHERE r.user_id = ? 
    ORDER BY r.reserved_at DESC
  `, [req.user.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.get('/all', authenticate, requireAdmin, (req, res) => {
  db.all(`
    SELECT r.*, p.title as property_title 
    FROM reservations r 
    JOIN properties p ON r.property_id = p.id 
    ORDER BY r.reserved_at DESC
  `, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.put('/:id', authenticate, requireAdmin, (req, res) => {
  const { status } = req.body;
  db.run(`UPDATE reservations SET status = ? WHERE id = ?`, [status, req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

module.exports = router;
