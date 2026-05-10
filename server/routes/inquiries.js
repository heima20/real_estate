const express = require('express');
const db = require('../db/database');
const { authenticate, requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.post('/', (req, res) => {
  const { name, email, message, property_id } = req.body;
  db.run(
    `INSERT INTO inquiries (name, email, message, property_id) VALUES (?, ?, ?, ?)`,
    [name, email, message, property_id || null],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, id: this.lastID });
    }
  );
});

router.get('/', authenticate, requireAdmin, (req, res) => {
  db.all(`SELECT * FROM inquiries ORDER BY created_at DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.put('/:id', authenticate, requireAdmin, (req, res) => {
  const { status } = req.body;
  db.run(`UPDATE inquiries SET status = ? WHERE id = ?`, [status, req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

module.exports = router;
