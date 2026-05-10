const express = require('express');
const db = require('../db/database');
const { authenticate, requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', (req, res) => {
  const { type, governorate, q, sort, page = 1, limit = 100 } = req.query;
  let sql = `SELECT * FROM properties WHERE is_active = 1`;
  const params = [];

  if (type) {
    sql += ` AND type = ?`;
    params.push(type);
  }
  if (governorate) {
    sql += ` AND governorate = ?`;
    params.push(governorate);
  }
  if (q) {
    sql += ` AND (title LIKE ? OR brief LIKE ? OR areaName LIKE ?)`;
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }

  const sortMap = {
    'price-asc': 'price ASC',
    'price-desc': 'price DESC',
    'views': 'views DESC',
    'newest': 'created_at DESC'
  };
  sql += ` ORDER BY ${sortMap[sort] || 'is_featured DESC, id DESC'}`;
  sql += ` LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    rows.forEach(r => {
      r.gallery = JSON.parse(r.gallery || '[]');
      r.amenities = JSON.parse(r.amenities || '[]');
    });
    res.json(rows);
  });
});

router.get('/stats', (req, res) => {
  db.all(`SELECT governorate, COUNT(*) as count FROM properties WHERE is_active = 1 GROUP BY governorate ORDER BY count DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.get('/:id', (req, res) => {
  db.get(`SELECT * FROM properties WHERE id = ?`, [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Not found' });
    row.gallery = JSON.parse(row.gallery || '[]');
    row.amenities = JSON.parse(row.amenities || '[]');
    res.json(row);
  });
});

router.post('/', authenticate, requireAdmin, (req, res) => {
  const p = req.body;
  db.run(`
    INSERT INTO properties (title, type, governorate, areaName, price, currency, beds, baths, sqm, brief, cover, gallery, amenities, is_active, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    p.title, p.type, p.governorate, p.areaName, p.price, p.currency || 'EGP',
    p.beds, p.baths, p.sqm, p.brief, p.cover,
    JSON.stringify(p.gallery || []), JSON.stringify(p.amenities || []),
    p.is_active !== undefined ? p.is_active : 1,
    p.is_featured !== undefined ? p.is_featured : 0
  ], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, id: this.lastID });
  });
});

router.put('/:id', authenticate, requireAdmin, (req, res) => {
  const p = req.body;
  db.run(`
    UPDATE properties SET title=?, type=?, governorate=?, areaName=?, price=?, currency=?, beds=?, baths=?, sqm=?, brief=?, cover=?, gallery=?, amenities=?, is_active=?, is_featured=?
    WHERE id=?
  `, [
    p.title, p.type, p.governorate, p.areaName, p.price, p.currency || 'EGP',
    p.beds, p.baths, p.sqm, p.brief, p.cover,
    JSON.stringify(p.gallery || []), JSON.stringify(p.amenities || []),
    p.is_active !== undefined ? p.is_active : 1,
    p.is_featured !== undefined ? p.is_featured : 0,
    req.params.id
  ], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

router.delete('/:id', authenticate, requireAdmin, (req, res) => {
  db.run(`DELETE FROM properties WHERE id = ?`, [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

module.exports = router;
