const express = require('express');
const db = require('../db/database');
const { authenticate, requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, requireAdmin, (req, res) => {
  db.get(`SELECT COUNT(*) as count FROM properties`, [], (err, props) => {
    if (err) return res.status(500).json({ error: err.message });
    db.get(`SELECT COUNT(*) as count FROM reservations`, [], (err, reserv) => {
      if (err) return res.status(500).json({ error: err.message });
      db.get(`SELECT COUNT(*) as count FROM inquiries WHERE status = 'new'`, [], (err, inq) => {
        if (err) return res.status(500).json({ error: err.message });
        db.get(`SELECT COUNT(*) as count FROM users`, [], (err, users) => {
          if (err) return res.status(500).json({ error: err.message });
          db.get(`SELECT SUM(views) as total FROM properties`, [], (err, views) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({
              properties: props.count,
              reservations: reserv.count,
              new_inquiries: inq.count,
              users: users.count,
              total_views: views.total || 0
            });
          });
        });
      });
    });
  });
});

module.exports = router;
