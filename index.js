const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Connect to SQLite database
const db = new sqlite3.Database('clipclock.db', (err) => {
  if (err) {
    console.error('Error connecting to database:', err.message);
  } else {
    console.log('Connected to database');
    
    // Create tables
    db.serialize(() => {
      // Create barbers table
      db.run(`CREATE TABLE IF NOT EXISTS barbers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        shop_name TEXT NOT NULL,
        location TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        open_hours TEXT NOT NULL,
        services TEXT NOT NULL,
        current_queue_length INTEGER DEFAULT 0
      )`, (err) => {
        if (err) {
          console.error('Error creating barbers table:', err.message);
        } else {
          console.log('Barbers table created successfully');
        }
      });

      // Create customers table
      db.run(`CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        barber_id INTEGER NOT NULL,
        service_type TEXT NOT NULL,
        position_in_queue INTEGER NOT NULL,
        status TEXT DEFAULT 'waiting',
        FOREIGN KEY (barber_id) REFERENCES barbers (id)
      )`, (err) => {
        if (err) {
          console.error('Error creating customers table:', err.message);
        } else {
          console.log('Customers table created successfully');
        }
      });
    });
  }
});

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to ClipClock API' });
});

// GET API to retrieve all barbers
app.get('/barbers', (req, res) => {
  const sql = 'SELECT * FROM barbers';
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ barbers: rows });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
