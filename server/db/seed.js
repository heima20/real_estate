const db = require('./database');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

async function seed() {
  console.log('Seeding database...');

  // Seed admin
  const adminHash = await bcrypt.hash('Admin@123', 10);
  db.run(
    `INSERT OR IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)`,
    ['SAIMO Admin', 'admin@saimo.estate', adminHash, 'admin']
  );

  // Seed governorates
  const govs = JSON.parse(fs.readFileSync(path.join(__dirname, '../../public/data/governorates.json'), 'utf8'));
  const govtStmt = db.prepare(`INSERT OR IGNORE INTO governorates (value, label) VALUES (?, ?)`);
  for (const g of govs) {
    govtStmt.run(g.value, g.label);
  }
  govtStmt.finalize();

  // Seed properties
  const props = JSON.parse(fs.readFileSync(path.join(__dirname, '../../public/data/properties.json'), 'utf8'));
  const propStmt = db.prepare(`
    INSERT OR IGNORE INTO properties 
    (id, title, type, governorate, areaName, price, currency, beds, baths, sqm, brief, cover, gallery, amenities, views, is_active, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of props) {
    propStmt.run(
      p.id, p.title, p.type, p.governorate, p.areaName || null, p.price, p.currency || 'EGP',
      p.beds, p.baths, p.sqm, p.brief || null, p.cover || null,
      JSON.stringify(p.gallery || []), JSON.stringify(p.amenities || []),
      p.views || Math.floor(Math.random() * 200) + 20,
      p.is_active !== undefined ? p.is_active : 1,
      p.is_featured !== undefined ? p.is_featured : 0
    );
  }
  propStmt.finalize();

  console.log('Seeding complete!');
  setTimeout(() => process.exit(0), 500);
}

seed();
