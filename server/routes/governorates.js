const express = require('express');
const db = require('../db/database');
const router = express.Router();

router.get('/', (req, res) => {
  db.all(`SELECT value, label FROM governorates ORDER BY label`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

module.exports = router;
