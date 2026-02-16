const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= DATABASE =================
const db = new sqlite3.Database("./database.db", (err) => {
  if (err) console.error(err.message);
  else console.log("SQLite connected");
});

// ================= CREATE TABLES =================
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      role TEXT,
      description TEXT,
      photo TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS memes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      caption TEXT,
      author TEXT,
      image TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS confessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT,
      created DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// ================= ROOT =================
app.get("/", (req, res) => {
  res.send("ClassHub Backend Running");
});

// ================= STUDENTS =================
app.get("/students", (req, res) => {
  db.all("SELECT * FROM students ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

app.post("/students", (req, res) => {
  const { name, role, desc, photo } = req.body;

  db.run(
    `INSERT INTO students(name, role, description, photo) VALUES(?,?,?,?)`,
    [name, role, desc, photo],
    function (err) {
      if (err) return res.status(500).json(err);
      res.json({ success: true, id: this.lastID });
    }
  );
});

// ================= MEMES =================
app.get("/memes", (req, res) => {
  db.all("SELECT * FROM memes ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

app.post("/memes", (req, res) => {
  const { caption, author, image } = req.body;

  db.run(
    `INSERT INTO memes(caption, author, image) VALUES(?,?,?)`,
    [caption, author, image],
    function (err) {
      if (err) return res.status(500).json(err);
      res.json({ success: true });
    }
  );
});

// ================= CONFESSIONS =================
app.get("/confessions", (req, res) => {
  db.all("SELECT * FROM confessions ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

app.post("/confessions", (req, res) => {
  const { text } = req.body;

  db.run(`INSERT INTO confessions(text) VALUES(?)`, [text], function (err) {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});

// ================= PORT FOR RENDER =================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
