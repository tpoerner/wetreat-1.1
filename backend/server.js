import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bodyParser from 'body-parser';
import fs from 'fs';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

let db;
(async () => {
  const dbPath = './patients.db';
  const dbExists = fs.existsSync(dbPath);
  db = await open({ filename: dbPath, driver: sqlite3.Database });
  await db.exec(`CREATE TABLE IF NOT EXISTS bundles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT,
    patientName TEXT,
    patientID TEXT,
    referringPhysician TEXT,
    otherData TEXT
  )`);
  if (!dbExists) {
    const now = new Date().toISOString();
    await db.run(
      `INSERT INTO bundles (timestamp, patientName, patientID, referringPhysician, otherData)
       VALUES (?, ?, ?, ?, ?)`,
      [now, 'John Doe', 'P001', 'Dr. Smith', JSON.stringify({ symptoms: 'Chest pain', medicalHistory: 'Hypertension' })]
    );
    await db.run(
      `INSERT INTO bundles (timestamp, patientName, patientID, referringPhysician, otherData)
       VALUES (?, ?, ?, ?, ?)`,
      [now, 'Maria Rossi', 'P002', 'Dr. Müller', JSON.stringify({ symptoms: 'Dyspnea', medicalHistory: 'Diabetes' })]
    );
  }
})();

app.post('/api/intake', async (req, res) => {
  try {
    const { patientName = '', patientID = '', referringPhysician = '', ...otherFields } = req.body;
    const timestamp = new Date().toISOString();
    await db.run(
      `INSERT INTO bundles (timestamp, patientName, patientID, referringPhysician, otherData)
       VALUES (?, ?, ?, ?, ?)`,
      [timestamp, patientName, patientID, referringPhysician, JSON.stringify(otherFields)]
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Insert error:', err);
    res.status(500).json({ success: false, error: 'Database insert failed' });
  }
});

app.get('/api/intake', async (req, res) => {
  try {
    const rows = await db.all(`SELECT id, timestamp, patientName, patientID, referringPhysician FROM bundles ORDER BY id DESC`);
    res.json(rows);
  } catch (err) {
    console.error('Fetch error:', err);
    res.status(500).json({ success: false });
  }
});

app.delete('/api/intake/:id', async (req, res) => {
  try {
    const result = await db.run(`DELETE FROM bundles WHERE id = ?`, [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ success: false });
  }
});

app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
